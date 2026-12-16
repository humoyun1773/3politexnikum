import { apiClient, cachedGet, invalidateApiCache } from './api';
import { AdminGroupRecord, AdminUserRecord } from '@/types';

export const adminService = {
  async getUsers(params?: { search?: string; role?: string; page?: number }): Promise<AdminUserRecord[]> {
    const data = await cachedGet<AdminUserRecord[] | { results?: AdminUserRecord[] }>(
      '/api/admin/users/',
      { params },
      60_000
    );
    return Array.isArray(data) ? data : data.results ?? [];
  },

  async getUser(id: number | string): Promise<AdminUserRecord> {
    return cachedGet<AdminUserRecord>(`/api/admin/users/${id}/`, undefined, 60_000);
  },

  async updateUser(id: number | string, payload: Partial<AdminUserRecord>): Promise<AdminUserRecord> {
    const { data } = await apiClient.patch<AdminUserRecord>(`/api/admin/users/${id}/`, payload);
    invalidateApiCache('/api/admin/users/');
    return data;
  },

  async deleteUser(id: number | string): Promise<void> {
    await apiClient.delete(`/api/admin/users/${id}/`);
    invalidateApiCache('/api/admin/users/');
  },

  async getGroups(params?: { search?: string; page?: number }): Promise<AdminGroupRecord[]> {
    const data = await cachedGet<AdminGroupRecord[] | { results?: AdminGroupRecord[] }>(
      '/api/admin/groups/',
      { params },
      60_000
    );
    return Array.isArray(data) ? data : data.results ?? [];
  },
};
