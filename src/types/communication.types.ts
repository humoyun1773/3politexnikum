export interface Announcement {
  id: number;
  title: string;
  text?: string;
  group?: number | null;
  group_name: string;
  author_name: string;
  created_at: string;
}

export interface Book {
  id: number;
  title: string;
  author?: string;
  file: string;
}

export interface ChatMessage {
  id: number;
  sender_name: string;
  is_mine: string | boolean;
  text: string;
  created_at: string;
}

export interface ChatMessageInput {
  text: string;
}

export type NotificationCategory =
  | 'info'
  | 'grade'
  | 'assignment'
  | 'attendance'
  | 'system';

export interface Notification {
  id: number;
  category: NotificationCategory;
  category_display: string;
  title: string;
  text: string;
  is_read?: boolean;
  created_at: string;
}

export interface PatchedNotification {
  is_read?: boolean;
}

export interface UnreadCountResponse {
  unread_count?: number;
  count?: number;
}

export interface SearchResponse {
  subjects?: Array<{ id?: number; name?: string; title?: string; teacher?: string }>;
  assignments?: import('./academic.types').Assignment[];
  books?: Book[];
  [key: string]: unknown;
}
