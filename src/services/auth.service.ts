import { apiClient } from './api';
import {
  LoginInput,
  LoginResponse,
  TokenRefreshResponse,
  UserInfo,
} from '@/types';

export const authService = {
  async login(payload: LoginInput): Promise<LoginResponse> {
    const { data } = await apiClient.post<LoginResponse>(
      '/api/auth/login/',
      payload
    );
    return data;
  },

  async me(): Promise<UserInfo> {
    const { data } = await apiClient.get<UserInfo>('/api/auth/me/');
    return data;
  },

  async refresh(refreshToken: string): Promise<TokenRefreshResponse> {
    const { data } = await apiClient.post<TokenRefreshResponse>(
      '/api/auth/refresh/',
      { refresh: refreshToken }
    );
    return data;
  },
};
