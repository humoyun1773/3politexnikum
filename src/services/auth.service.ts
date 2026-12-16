import { apiClient, cachedGet, clearApiCache } from './api';
import {
  LoginInput,
  LoginResponse,
  TokenRefreshResponse,
  UserInfo,
} from '@/types';

export const authService = {
  async login(payload: LoginInput): Promise<LoginResponse> {
    clearApiCache();
    const { data } = await apiClient.post<LoginResponse>(
      '/api/auth/login/',
      payload
    );
    return data;
  },

  async me(): Promise<UserInfo> {
    return cachedGet<UserInfo>('/api/auth/me/', undefined, 5 * 60_000);
  },

  async refresh(refreshToken: string): Promise<TokenRefreshResponse> {
    const { data } = await apiClient.post<TokenRefreshResponse>(
      '/api/auth/refresh/',
      { refresh: refreshToken }
    );
    return data;
  },
};
