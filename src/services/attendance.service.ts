import { apiClient } from './api';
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
    const { data } = await apiClient.get<Attendance[] | { results?: Attendance[] }>(
      '/api/attendance/'
    );
    return unwrapList(data);
  },

  async getSummary(): Promise<AttendanceSummary> {
    const { data } = await apiClient.get<AttendanceSummary>(
      '/api/attendance/summary/'
    );
    return data;
  },

  async getBySubject(): Promise<AttendanceBySubjectItem[]> {
    const { data } = await apiClient.get<
      AttendanceBySubjectItem[] | { subjects?: AttendanceBySubjectItem[]; results?: AttendanceBySubjectItem[] }
    >('/api/attendance/by-subject/');
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.subjects)) return data.subjects;
    if (Array.isArray(data?.results)) return data.results;
    return [];
  },

  async getCalendar(): Promise<Attendance[] | Record<string, Attendance[]>> {
    const { data } = await apiClient.get<
      Attendance[] | Record<string, Attendance[]>
    >('/api/attendance/calendar/');
    return data;
  },
};
