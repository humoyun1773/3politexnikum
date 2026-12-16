import { apiClient } from './api';
import { AdminGroupRecord, AdminUserRecord } from '@/types';

export const adminService = {
  async getUsers(params?: { search?: string; role?: string; page?: number }): Promise<AdminUserRecord[]> {
    const { data } = await apiClient.get<AdminUserRecord[] | { results?: AdminUserRecord[] }>('/api/admin/users/', { params });
    return Array.isArray(data) ? data : data.results ?? [];
  },

  async getUser(id: number | string): Promise<AdminUserRecord> {
    const { data } = await apiClient.get<AdminUserRecord>(`/api/admin/users/${id}/`);
    return data;
  },

  async updateUser(id: number | string, payload: Partial<AdminUserRecord>): Promise<AdminUserRecord> {
    const { data } = await apiClient.patch<AdminUserRecord>(`/api/admin/users/${id}/`, payload);
    return data;
  },

  async deleteUser(id: number | string): Promise<void> {
    await apiClient.delete(`/api/admin/users/${id}/`);
  },

  async getGroups(params?: { search?: string; page?: number }): Promise<AdminGroupRecord[]> {
    const { data } = await apiClient.get<AdminGroupRecord[] | { results?: AdminGroupRecord[] }>('/api/admin/groups/', { params });
    return Array.isArray(data) ? data : data.results ?? [];
  },
};
