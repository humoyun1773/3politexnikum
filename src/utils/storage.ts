const ACCESS_TOKEN_KEY = 'politex_access_token';
const REFRESH_TOKEN_KEY = 'politex_refresh_token';
const ACTIVE_PORTAL_KEY = 'politex_active_portal';

export const tokenStorage = {
  getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  },
  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  },
  setTokens(access: string, refresh?: string): void {
    localStorage.setItem(ACCESS_TOKEN_KEY, access);
    if (refresh) {
      localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
    }
  },
  clear(): void {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(ACTIVE_PORTAL_KEY);
  },
  getActivePortal(): string | null {
    return localStorage.getItem(ACTIVE_PORTAL_KEY);
  },
  setActivePortal(portal: string): void {
    localStorage.setItem(ACTIVE_PORTAL_KEY, portal);
  },
};
