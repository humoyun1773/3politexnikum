import axios, { AxiosError, AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL } from '@/utils/media';
import { tokenStorage } from '@/utils/storage';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    Accept: 'application/json',
  },
});

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

interface CacheEntry<T = unknown> {
  data: T;
  expiresAt: number;
}

interface ErrorCacheEntry {
  error: unknown;
  expiresAt: number;
}

const responseCache = new Map<string, CacheEntry>();
const errorCache = new Map<string, ErrorCacheEntry>();
const inFlightRequests = new Map<string, Promise<unknown>>();
const ERROR_CACHE_TTL_MS = 5_000;

function buildCacheKey(url: string, config?: AxiosRequestConfig): string {
  if (!config?.params) return url;
  const entries = Object.entries(config.params as Record<string, unknown>)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .sort(([a], [b]) => a.localeCompare(b));
  if (entries.length === 0) return url;
  return `${url}?${JSON.stringify(entries)}`;
}

export async function cachedGet<T>(
  url: string,
  config?: AxiosRequestConfig,
  ttlMs = 60_000
): Promise<T> {
  const key = buildCacheKey(url, config);
  const now = Date.now();
  const cached = responseCache.get(key);
  if (cached && cached.expiresAt > now) {
    return cached.data as T;
  }

  const failed = errorCache.get(key);
  if (failed && failed.expiresAt > now) {
    return Promise.reject(failed.error);
  }
  if (failed) errorCache.delete(key);

  const existing = inFlightRequests.get(key);
  if (existing) {
    return existing as Promise<T>;
  }

  const promise = apiClient
    .get<T>(url, config)
    .then(({ data }) => {
      responseCache.set(key, { data, expiresAt: Date.now() + ttlMs });
      errorCache.delete(key);
      return data;
    })
    .catch((error: unknown) => {
      errorCache.set(key, { error, expiresAt: Date.now() + ERROR_CACHE_TTL_MS });
      throw error;
    })
    .finally(() => {
      inFlightRequests.delete(key);
    });

  inFlightRequests.set(key, promise);
  return promise;
}

export function invalidateApiCache(prefix?: string): void {
  if (!prefix) {
    responseCache.clear();
    return;
  }
  for (const key of responseCache.keys()) {
    if (key.startsWith(prefix)) {
      responseCache.delete(key);
    }
  }
  for (const key of errorCache.keys()) {
    if (key.startsWith(prefix)) {
      errorCache.delete(key);
    }
  }
}

export function clearApiCache(): void {
  responseCache.clear();
  errorCache.clear();
  inFlightRequests.clear();
}

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

function processQueue(error: unknown, token: string | null) {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else if (token) {
      prom.resolve(token);
    }
  });
  failedQueue = [];
}

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = tokenStorage.getAccessToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/api/auth/login/') &&
      !originalRequest.url?.includes('/api/auth/refresh/')
    ) {
      const refreshToken = tokenStorage.getRefreshToken();
      if (!refreshToken) {
        clearApiCache();
        tokenStorage.clear();
        window.dispatchEvent(new CustomEvent('auth:expired'));
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((newToken) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
            }
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const res = await axios.post<{ access: string }>(
          `${API_BASE_URL}/api/auth/refresh/`,
          { refresh: refreshToken },
          { headers: { 'Content-Type': 'application/json' } }
        );
        const newAccess = res.data.access;
        tokenStorage.setTokens(newAccess);
        processQueue(null, newAccess);
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newAccess}`;
        }
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        clearApiCache();
        tokenStorage.clear();
        window.dispatchEvent(new CustomEvent('auth:expired'));
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export function getApiErrorMessage(
  error: unknown,
  fallback = "Server bilan bog'lanishda xatolik yuz berdi."
): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as Record<string, unknown> | undefined;
    if (data) {
      if (typeof data.detail === 'string') return data.detail;
      if (typeof data.message === 'string') return data.message;
      if (typeof data.error === 'string') return data.error;
      if (Array.isArray(data.non_field_errors) && data.non_field_errors.length > 0) {
        return String(data.non_field_errors[0]);
      }
      for (const value of Object.values(data)) {
        if (Array.isArray(value) && value.length > 0) {
          return String(value[0]);
        }
        if (typeof value === 'string') return value;
      }
    }
    if (error.response?.status === 429) {
      return "Juda ko'p urinish. Biroz kutib qayta urinib ko'ring.";
    }
    if (error.response?.status === 403) {
      return "Bu bo'limga kirish uchun sizda ruxsat yo'q.";
    }
    if (error.response?.status === 404) {
      return "So'ralgan ma'lumot topilmadi.";
    }
    if (error.message === 'Network Error') {
      return "Tarmoq xatoligi. Internet yoki API server holatini tekshiring.";
    }
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
