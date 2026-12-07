import { apiClient } from './api';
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
    const { data } = await apiClient.get<
      Announcement[] | { results?: Announcement[] }
    >('/api/announcements/');
    return unwrapList(data);
  },

  async getChatMessages(): Promise<ChatMessage[]> {
    const { data } = await apiClient.get<
      ChatMessage[] | { results?: ChatMessage[] }
    >('/api/chat/');
    return unwrapList(data);
  },

  async sendChatMessage(text: string): Promise<ChatMessage> {
    const { data } = await apiClient.post<ChatMessage>('/api/chat/', { text });
    return data;
  },

  async getNotifications(): Promise<Notification[]> {
    const { data } = await apiClient.get<
      Notification[] | { results?: Notification[] }
    >('/api/notifications/');
    return unwrapList(data);
  },

  async getNotification(id: number | string): Promise<Notification> {
    const { data } = await apiClient.get<Notification>(
      `/api/notifications/${id}/`
    );
    return data;
  },

  async patchNotification(
    id: number | string,
    payload: PatchedNotification
  ): Promise<Notification> {
    const { data } = await apiClient.patch<Notification>(
      `/api/notifications/${id}/`,
      payload
    );
    return data;
  },

  async deleteNotification(id: number | string): Promise<void> {
    await apiClient.delete(`/api/notifications/${id}/`);
  },

  async clearReadNotifications(): Promise<void> {
    await apiClient.delete('/api/notifications/clear-read/');
  },

  async markAllNotificationsRead(): Promise<void> {
    await apiClient.post('/api/notifications/read-all/');
  },

  async getUnreadCount(): Promise<number> {
    const { data } = await apiClient.get<UnreadCountResponse>(
      '/api/notifications/unread-count/'
    );
    return Number(data?.unread_count ?? data?.count ?? 0);
  },
};
