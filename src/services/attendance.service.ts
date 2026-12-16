import { cachedGet } from './api';
import {
  Attendance,
  AttendanceBySubjectItem,
  AttendanceSummary,
} from '@/types';

function unwrapList<T>(data: T[] | { results?: T[] }): T[] {
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.results) ? data.results : [];
}

export const attendanceService = {
  async getAttendance(): Promise<Attendance[]> {
    const data = await cachedGet<Attendance[] | { results?: Attendance[] }>(
      '/api/attendance/',
      undefined,
      60_000
    );
    return unwrapList(data);
  },

  async getSummary(): Promise<AttendanceSummary> {
    return cachedGet<AttendanceSummary>(
      '/api/attendance/summary/',
      undefined,
      60_000
    );
  },

  async getBySubject(): Promise<AttendanceBySubjectItem[]> {
    const data = await cachedGet<
      AttendanceBySubjectItem[] | { subjects?: AttendanceBySubjectItem[]; results?: AttendanceBySubjectItem[] }
    >('/api/attendance/by-subject/', undefined, 60_000);
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.subjects)) return data.subjects;
    if (Array.isArray(data?.results)) return data.results;
    return [];
  },

  async getCalendar(): Promise<Attendance[] | Record<string, Attendance[]>> {
    return cachedGet<Attendance[] | Record<string, Attendance[]>>(
      '/api/attendance/calendar/',
      undefined,
      60_000
    );
  },
};
