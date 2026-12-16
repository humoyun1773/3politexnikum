import { apiClient, cachedGet, invalidateApiCache } from './api';
import { AdminGroupRecord, AdminUserRecord } from '@/types';

type RawRecord = Record<string, unknown>;

function mapAdminUser(raw: RawRecord): AdminUserRecord {
  const first = typeof raw.first_name === 'string' ? raw.first_name : '';
  const last = typeof raw.last_name === 'string' ? raw.last_name : '';
  const combinedName = `${first} ${last}`.trim();
  const roleRaw = String(raw.role ?? raw.user_type ?? 'student').toLowerCase();
  const role: AdminUserRecord['role'] =
    roleRaw === 'admin' || roleRaw === 'superuser'
      ? 'admin'
      : roleRaw === 'teacher' || roleRaw === 'instructor'
        ? 'teacher'
        : 'student';

  return {
    id: Number(raw.id ?? 0),
    fullName: String(raw.fullName ?? raw.full_name ?? (combinedName || raw.username || 'Foydalanuvchi')),
    username: String(raw.username ?? ''),
    role,
    groupOrDept: String(
      raw.groupOrDept ?? raw.group_name ?? raw.group ?? raw.department ?? raw.direction ?? '—'
    ),
    status:
      raw.status === 'inactive' || raw.is_active === false ? 'inactive' : 'active',
    lastLogin: String(raw.lastLogin ?? raw.last_login ?? '—'),
    avatar: (raw.avatar as string | null | undefined) ?? null,
  };
}

function mapAdminGroup(raw: RawRecord): AdminGroupRecord {
  return {
    id: Number(raw.id ?? 0),
    name: String(raw.name ?? raw.title ?? 'Guruh'),
    direction: String(raw.direction ?? raw.specialty ?? "Yo'nalish ko'rsatilmagan"),
    course: Number(raw.course ?? 1),
    studentsCount: Number(raw.studentsCount ?? raw.students_count ?? 0),
    curator: String(raw.curator ?? raw.curator_name ?? '—'),
    avgGrade: Number(raw.avgGrade ?? raw.avg_grade ?? raw.average_grade ?? 0),
    attendancePercent: Number(
      raw.attendancePercent ?? raw.attendance_percent ?? raw.attendance ?? 0
    ),
  };
}

export const adminService = {
  async getUsers(params?: { search?: string; role?: string; page?: number }): Promise<AdminUserRecord[]> {
    const data = await cachedGet<RawRecord[] | { results?: RawRecord[] }>(
      '/api/admin/users/',
      { params },
      60_000
    );
    const list = Array.isArray(data) ? data : data.results ?? [];
    return list.map(mapAdminUser);
  },

  async getUser(id: number | string): Promise<AdminUserRecord> {
    const data = await cachedGet<RawRecord>(`/api/admin/users/${id}/`, undefined, 60_000);
    return mapAdminUser(data);
  },

  async updateUser(id: number | string, payload: Partial<AdminUserRecord>): Promise<AdminUserRecord> {
    const { data } = await apiClient.patch<RawRecord>(`/api/admin/users/${id}/`, payload);
    invalidateApiCache('/api/admin/users/');
    return mapAdminUser(data);
  },

  async deleteUser(id: number | string): Promise<void> {
    await apiClient.delete(`/api/admin/users/${id}/`);
    invalidateApiCache('/api/admin/users/');
  },

  async getGroups(params?: { search?: string; page?: number }): Promise<AdminGroupRecord[]> {
    const data = await cachedGet<RawRecord[] | { results?: RawRecord[] }>(
      '/api/admin/groups/',
      { params },
      60_000
    );
    const list = Array.isArray(data) ? data : data.results ?? [];
    return list.map(mapAdminGroup);
  },
};
