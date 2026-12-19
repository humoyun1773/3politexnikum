import axios from 'axios';
import { apiClient, cachedGet, invalidateApiCache } from './api';
import {
  ChangePasswordInput,
  PatchedProfileUpdate,
  PatchedUserSettings,
  StudentProfile,
  UserRole,
  UserSettings,
} from '@/types';
import { getMediaPath } from '@/utils/media';

function mapProfile(raw: Partial<StudentProfile> & Record<string, unknown>): StudentProfile {
  const first = typeof raw.first_name === 'string' ? raw.first_name : '';
  const last = typeof raw.last_name === 'string' ? raw.last_name : '';
  const combined = `${first} ${last}`.trim();
  return {
    id: Number(raw.id ?? 0),
    username: typeof raw.username === 'string' ? raw.username : undefined,
    full_name: String(raw.full_name ?? raw.fullName ?? (combined || raw.username || '')),
    student_id: String(raw.student_id ?? ''),
    group: String(raw.group ?? raw.group_name ?? ''),
    direction: String(raw.direction ?? ''),
    course: Number(raw.course ?? 1),
    avatar: getMediaPath(raw.avatar ?? raw.avatar_url ?? raw.avatarUrl),
  };
}

export const userService = {
  async getProfile(): Promise<StudentProfile> {
    const data = await cachedGet<StudentProfile & Record<string, unknown>>(
      '/api/me/',
      undefined,
      5 * 60_000
    );
    return mapProfile(data);
  },

  async updateProfile(
    payload: PatchedProfileUpdate,
    options?: { role?: UserRole; userId?: number }
  ): Promise<StudentProfile> {
    const buildPayload = (): FormData | Record<string, unknown> => {
      if (payload.avatar instanceof File) {
        const formData = new FormData();
        if (payload.username !== undefined && payload.username !== '') {
          formData.append('username', payload.username);
        }
        if (payload.first_name !== undefined) {
          formData.append('first_name', payload.first_name);
        }
        if (payload.last_name !== undefined) {
          formData.append('last_name', payload.last_name);
        }
        formData.append('avatar', payload.avatar);
        return formData;
      }

      const body: Record<string, unknown> = {};
      if (payload.username !== undefined && payload.username !== '') {
        body.username = payload.username;
      }
      if (payload.first_name !== undefined) body.first_name = payload.first_name;
      if (payload.last_name !== undefined) body.last_name = payload.last_name;
      if (payload.avatar !== undefined) body.avatar = payload.avatar;
      return body;
    };

    const reqBody = buildPayload();

    try {
      const { data } = await apiClient.patch<StudentProfile & Record<string, unknown>>(
        '/api/me/',
        reqBody
      );
      invalidateApiCache('/api/me/');
      invalidateApiCache('/api/auth/me/');
      invalidateApiCache('/api/dashboard/');
      return mapProfile(data);
    } catch (err) {
      const status = axios.isAxiosError(err) ? err.response?.status : undefined;
      if (
        (status === 403 || status === 404 || status === 405) &&
        options?.role === 'admin' &&
        options.userId
      ) {
        const { data } = await apiClient.patch<StudentProfile & Record<string, unknown>>(
          `/api/admin/users/${options.userId}/`,
          buildPayload()
        );
        invalidateApiCache('/api/admin/users/');
        invalidateApiCache('/api/auth/me/');
        return mapProfile(data);
      }
      throw err;
    }
  },

  async getSettings(): Promise<UserSettings> {
    return cachedGet<UserSettings>('/api/settings/', undefined, 5 * 60_000);
  },

  async updateSettings(payload: PatchedUserSettings): Promise<UserSettings> {
    const { data } = await apiClient.patch<UserSettings>(
      '/api/settings/',
      payload
    );
    invalidateApiCache('/api/settings/');
    return data;
  },

  async changePassword(payload: ChangePasswordInput): Promise<void> {
    await apiClient.post('/api/settings/change-password/', payload);
  },
};
