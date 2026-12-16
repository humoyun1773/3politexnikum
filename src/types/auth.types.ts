export type UserRole = 'admin' | 'teacher' | 'student';

export interface UserInfo {
  id: number;
  username: string;
  role: UserRole | string | null;
  roles: string[];
  // Some API versions expose the Django-style flags instead of a reliable
  // `role` value. Keep them optional so role resolution can use either shape.
  is_staff?: boolean;
  is_superuser?: boolean;
  is_admin?: boolean;
  is_teacher?: boolean;
  is_student?: boolean;
  user_type?: string | null;
}

export interface LoginInput {
  login: string;
  password: string;
}

export interface LoginResponse {
  access: string;
  refresh: string;
  user: UserInfo;
}

export interface TokenRefreshInput {
  refresh: string;
}

export interface TokenRefreshResponse {
  access: string;
}

export type LanguageEnum = 'uz' | 'ru' | 'en';

export interface UserSettings {
  language?: LanguageEnum;
  dark_mode?: boolean;
  notifications_enabled?: boolean;
  email_notifications?: boolean;
  deadline_reminders?: boolean;
  grade_notifications?: boolean;
}

export type PatchedUserSettings = Partial<UserSettings>;

export interface ChangePasswordInput {
  old_password: string;
  new_password: string;
}
