import { apiClient } from './api';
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
    const { data } = await apiClient.get<TeacherClassSummary[] | { results?: TeacherClassSummary[] }>('/api/teacher/classes/');
    return unwrapList(data);
  },

  async getStudents(): Promise<TeacherStudent[]> {
    const { data } = await apiClient.get<TeacherStudent[] | { results?: TeacherStudent[] }>('/api/teacher/students/');
    return unwrapList(data);
  },

  async getAssignments(): Promise<Assignment[]> {
    const { data } = await apiClient.get<Assignment[] | { results?: Assignment[] }>('/api/teacher/assignments/');
    return unwrapList(data);
  },

  async getAttendance(params?: { date?: string; group?: number | string; lesson?: number | string }): Promise<Attendance[]> {
    const { data } = await apiClient.get<Attendance[] | { results?: Attendance[] }>('/api/teacher/attendance/', { params });
    return unwrapList(data);
  },

  async saveAttendance(payload: TeacherAttendanceInput | TeacherAttendanceInput[]): Promise<Attendance | Attendance[]> {
    const { data } = await apiClient.post<Attendance | Attendance[]>('/api/teacher/attendance/', payload);
    return data;
  },

  async getSubmissions(assignmentId: number | string): Promise<TeacherSubmissionReview[]> {
    const { data } = await apiClient.get<TeacherSubmissionReview[] | { results?: TeacherSubmissionReview[] }>(`/api/teacher/assignments/${assignmentId}/submissions/`);
    return unwrapList(data);
  },

  async gradeSubmission(submissionId: number | string, payload: GradeSubmissionInput): Promise<TeacherSubmissionReview> {
    const { data } = await apiClient.patch<TeacherSubmissionReview>(`/api/submissions/${submissionId}/grade/`, payload);
    return data;
  },
};
