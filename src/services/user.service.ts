import { apiClient, cachedGet, invalidateApiCache } from './api';
import {
  ChangePasswordInput,
  PatchedProfileUpdate,
  PatchedUserSettings,
  StudentProfile,
  UserSettings,
} from '@/types';
import { getMediaPath } from '@/utils/media';

function mapProfile(raw: StudentProfile & Record<string, unknown>): StudentProfile {
  return {
    ...raw,
    avatar: getMediaPath(raw.avatar ?? raw.avatar_url ?? raw.avatarUrl),
  };
}

export const userService = {
  async getProfile(): Promise<StudentProfile> {
    const data = await cachedGet<StudentProfile & Record<string, unknown>>('/api/me/', undefined, 5 * 60_000);
    return mapProfile(data);
  },

  async updateProfile(payload: PatchedProfileUpdate): Promise<StudentProfile> {
    if (payload.avatar instanceof File) {
      const formData = new FormData();
      if (payload.first_name !== undefined) {
        formData.append('first_name', payload.first_name);
      }
      if (payload.last_name !== undefined) {
        formData.append('last_name', payload.last_name);
      }
      formData.append('avatar', payload.avatar);
      const { data } = await apiClient.patch<StudentProfile>(
        '/api/me/',
        formData
      );
      invalidateApiCache('/api/me/');
      invalidateApiCache('/api/dashboard/');
      return mapProfile(data as StudentProfile & Record<string, unknown>);
    }

    const body: Record<string, unknown> = {};
    if (payload.first_name !== undefined) body.first_name = payload.first_name;
    if (payload.last_name !== undefined) body.last_name = payload.last_name;
    if (payload.avatar !== undefined) body.avatar = payload.avatar;

    const { data } = await apiClient.patch<StudentProfile>('/api/me/', body);
    invalidateApiCache('/api/me/');
    invalidateApiCache('/api/dashboard/');
    return mapProfile(data as StudentProfile & Record<string, unknown>);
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
