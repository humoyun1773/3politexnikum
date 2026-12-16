import { apiClient, cachedGet, invalidateApiCache } from './api';
import {
  Announcement,
  ChatMessage,
  Notification,
  PatchedNotification,
  UnreadCountResponse,
} from '@/types';

function unwrapList<T>(data: T[] | { results?: T[] }): T[] {
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.results) ? data.results : [];
}

export const communicationService = {
  async getAnnouncements(): Promise<Announcement[]> {
    const data = await cachedGet<
      Announcement[] | { results?: Announcement[] }
    >('/api/announcements/', undefined, 60_000);
    return unwrapList(data);
  },

  async getChatMessages(forceRefresh = false): Promise<ChatMessage[]> {
    if (forceRefresh) invalidateApiCache('/api/chat/');
    const data = await cachedGet<
      ChatMessage[] | { results?: ChatMessage[] }
    >('/api/chat/', undefined, 15_000);
    return unwrapList(data);
  },

  async sendChatMessage(text: string): Promise<ChatMessage> {
    const { data } = await apiClient.post<ChatMessage>('/api/chat/', { text });
    invalidateApiCache('/api/chat/');
    return data;
  },

  async getNotifications(): Promise<Notification[]> {
    const data = await cachedGet<
      Notification[] | { results?: Notification[] }
    >('/api/notifications/', undefined, 30_000);
    return unwrapList(data);
  },

  async getNotification(id: number | string): Promise<Notification> {
    return cachedGet<Notification>(`/api/notifications/${id}/`, undefined, 30_000);
  },

  async patchNotification(
    id: number | string,
    payload: PatchedNotification
  ): Promise<Notification> {
    const { data } = await apiClient.patch<Notification>(
      `/api/notifications/${id}/`,
      payload
    );
    invalidateApiCache('/api/notifications/');
    return data;
  },

  async deleteNotification(id: number | string): Promise<void> {
    await apiClient.delete(`/api/notifications/${id}/`);
    invalidateApiCache('/api/notifications/');
  },

  async clearReadNotifications(): Promise<void> {
    await apiClient.delete('/api/notifications/clear-read/');
    invalidateApiCache('/api/notifications/');
  },

  async markAllNotificationsRead(): Promise<void> {
    await apiClient.post('/api/notifications/read-all/');
    invalidateApiCache('/api/notifications/');
  },

  async getUnreadCount(): Promise<number> {
    const data = await cachedGet<UnreadCountResponse>(
      '/api/notifications/unread-count/',
      undefined,
      60_000
    );
    return Number(data?.unread_count ?? data?.count ?? 0);
  },
};
