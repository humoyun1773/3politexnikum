const ACCESS_TOKEN_KEY = 'politex_access_token';
const REFRESH_TOKEN_KEY = 'politex_refresh_token';
const ACTIVE_PORTAL_KEY = 'politex_active_portal';

// Keep authentication scoped to the current browser session. A new tab or a
// fresh deployment therefore starts at login, while refresh keeps the session.
const authStorage = sessionStorage;

export const tokenStorage = {
  getAccessToken(): string | null {
    return authStorage.getItem(ACCESS_TOKEN_KEY);
  },
  getRefreshToken(): string | null {
    return authStorage.getItem(REFRESH_TOKEN_KEY);
  },
  setTokens(access: string, refresh?: string): void {
    authStorage.setItem(ACCESS_TOKEN_KEY, access);
    if (refresh) {
      authStorage.setItem(REFRESH_TOKEN_KEY, refresh);
    }
  },
  clear(): void {
    authStorage.removeItem(ACCESS_TOKEN_KEY);
    authStorage.removeItem(REFRESH_TOKEN_KEY);
    authStorage.removeItem(ACTIVE_PORTAL_KEY);
    // Clean up keys written by the old localStorage-based implementation.
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(ACTIVE_PORTAL_KEY);
  },
  getActivePortal(): string | null {
    return authStorage.getItem(ACTIVE_PORTAL_KEY);
  },
  setActivePortal(portal: string): void {
    authStorage.setItem(ACTIVE_PORTAL_KEY, portal);
  },
};
