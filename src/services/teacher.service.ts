import { apiClient, cachedGet, invalidateApiCache } from './api';
import { Assignment, Attendance, AttendanceStatus, TeacherClassSummary, TeacherSubmissionReview } from '@/types';

function unwrapList<T>(data: T[] | { results?: T[] }): T[] {
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.results) ? data.results : [];
}

export interface TeacherStudent {
  id: number;
  full_name: string;
  username?: string;
  group?: string;
  avatar?: string | null;
}

export interface TeacherAttendanceInput {
  student: number;
  date: string;
  status: AttendanceStatus;
  subject?: number;
  lesson?: number;
}

export interface GradeSubmissionInput {
  score: number;
  teacher_comment?: string;
}

export const teacherService = {
  async getClasses(): Promise<TeacherClassSummary[]> {
    const data = await cachedGet<TeacherClassSummary[] | { results?: TeacherClassSummary[] }>(
      '/api/teacher/classes/',
      undefined,
      60_000
    );
    return unwrapList(data);
  },

  async getStudents(): Promise<TeacherStudent[]> {
    const data = await cachedGet<TeacherStudent[] | { results?: TeacherStudent[] }>(
      '/api/teacher/students/',
      undefined,
      60_000
    );
    return unwrapList(data);
  },

  async getAssignments(): Promise<Assignment[]> {
    const data = await cachedGet<Assignment[] | { results?: Assignment[] }>(
      '/api/teacher/assignments/',
      undefined,
      60_000
    );
    return unwrapList(data);
  },

  async getAttendance(params?: { date?: string; group?: number | string; lesson?: number | string }): Promise<Attendance[]> {
    const data = await cachedGet<Attendance[] | { results?: Attendance[] }>(
      '/api/teacher/attendance/',
      { params },
      60_000
    );
    return unwrapList(data);
  },

  async saveAttendance(payload: TeacherAttendanceInput | TeacherAttendanceInput[]): Promise<Attendance | Attendance[]> {
    const { data } = await apiClient.post<Attendance | Attendance[]>('/api/teacher/attendance/', payload);
    invalidateApiCache('/api/teacher/attendance/');
    return data;
  },

  async getSubmissions(assignmentId: number | string): Promise<TeacherSubmissionReview[]> {
    const data = await cachedGet<TeacherSubmissionReview[] | { results?: TeacherSubmissionReview[] }>(
      `/api/teacher/assignments/${assignmentId}/submissions/`,
      undefined,
      30_000
    );
    return unwrapList(data);
  },

  async gradeSubmission(submissionId: number | string, payload: GradeSubmissionInput): Promise<TeacherSubmissionReview> {
    const { data } = await apiClient.patch<TeacherSubmissionReview>(`/api/submissions/${submissionId}/grade/`, payload);
    invalidateApiCache('/api/teacher/assignments/');
    return data;
  },
};
