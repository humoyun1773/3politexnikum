import { apiClient, cachedGet, invalidateApiCache } from './api';
import axios from 'axios';
import { Assignment, Attendance, AttendanceStatus, TeacherClassSummary, TeacherSubmissionReview } from '@/types';

type RawRecord = Record<string, unknown>;

function unwrapList<T>(data: T[] | { results?: T[] }): T[] {
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.results) ? data.results : [];
}

function mapTeacherClass(raw: RawRecord): TeacherClassSummary {
  const start = typeof raw.start_time === 'string' ? raw.start_time.slice(0, 5) : '';
  const end = typeof raw.end_time === 'string' ? raw.end_time.slice(0, 5) : '';
  const range =
    (raw.timeRange as string) ||
    (raw.time_range as string) ||
    (start && end ? `${start} – ${end}` : start || '—');

  return {
    id: Number(raw.id ?? 0),
    groupName: String(raw.groupName ?? raw.group_name ?? raw.group ?? 'Guruh'),
    subject: String(raw.subject ?? raw.subject_name ?? 'Fan'),
    room: String(raw.room ?? ''),
    studentsCount: Number(raw.studentsCount ?? raw.students_count ?? 0),
    weekdayName: String(raw.weekdayName ?? raw.weekday_name ?? ''),
    timeRange: range,
    attendanceRate: Number(raw.attendanceRate ?? raw.attendance_rate ?? 0),
  };
}

function mapSubmissionReview(raw: RawRecord): TeacherSubmissionReview {
  return {
    id: Number(raw.id ?? 0),
    studentName: String(raw.studentName ?? raw.student_name ?? 'Talaba'),
    groupName: String(raw.groupName ?? raw.group_name ?? ''),
    assignmentTitle: String(raw.assignmentTitle ?? raw.assignment_title ?? 'Topshiriq'),
    subject: String(raw.subject ?? ''),
    submittedAt: String(raw.submittedAt ?? raw.submitted_at ?? ''),
    status: (raw.status as TeacherSubmissionReview['status']) ?? (raw.score != null ? 'graded' : raw.is_late ? 'late' : 'pending'),
    score: raw.score != null ? Number(raw.score) : null,
    fileUrl: (raw.fileUrl ?? raw.file ?? null) as string | null,
    comment: (raw.comment ?? '') as string,
  };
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
    let data: RawRecord[] | { results?: RawRecord[] };
    try {
      data = await cachedGet<RawRecord[] | { results?: RawRecord[] }>(
        '/api/teacher/classes/',
        undefined,
        60_000
      );
    } catch (error) {
      if (!axios.isAxiosError(error) || error.response?.status !== 404) throw error;
      data = await cachedGet<RawRecord[] | { results?: RawRecord[] }>(
        '/api/classes/',
        { params: { teacher: 'me' } },
        60_000
      );
    }
    return unwrapList(data).map(mapTeacherClass);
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
    let data: Assignment[] | { results?: Assignment[] };
    try {
      // The generic assignments endpoint is student-scoped on the backend.
      // Teachers must use their dedicated endpoint to avoid a 403 response.
      data = await cachedGet<Assignment[] | { results?: Assignment[] }>(
        '/api/teacher/assignments/',
        undefined,
        60_000
      );
    } catch (error) {
      // Keep compatibility with older backend deployments that expose the
      // teacher filter through the generic endpoint instead.
      if (!axios.isAxiosError(error) || error.response?.status !== 404) throw error;
      data = await cachedGet<Assignment[] | { results?: Assignment[] }>(
        '/api/assignments/',
        { params: { teacher: 'me' } },
        60_000
      );
    }
    return unwrapList(data);
  },

  async getAttendance(params?: { date?: string; group?: number | string; lesson?: number | string }): Promise<Attendance[]> {
    let data: Attendance[] | { results?: Attendance[] };
    try {
      data = await cachedGet<Attendance[] | { results?: Attendance[] }>(
        '/api/teacher/attendance/',
        { params },
        60_000
      );
    } catch (error) {
      if (!axios.isAxiosError(error) || error.response?.status !== 404) throw error;
      data = await cachedGet<Attendance[] | { results?: Attendance[] }>(
        '/api/attendance/',
        { params },
        60_000
      );
    }
    return unwrapList(data);
  },

  async saveAttendance(payload: TeacherAttendanceInput | TeacherAttendanceInput[]): Promise<Attendance | Attendance[]> {
    const { data } = await apiClient.post<Attendance | Attendance[]>('/api/teacher/attendance/', payload);
    invalidateApiCache('/api/teacher/attendance/');
    return data;
  },

  async getSubmissions(assignmentId: number | string): Promise<TeacherSubmissionReview[]> {
    const data = await cachedGet<RawRecord[] | { results?: RawRecord[] }>(
      `/api/teacher/assignments/${assignmentId}/submissions/`,
      undefined,
      30_000
    );
    return unwrapList(data).map(mapSubmissionReview);
  },

  async gradeSubmission(submissionId: number | string, payload: GradeSubmissionInput): Promise<TeacherSubmissionReview> {
    const { data } = await apiClient.patch<RawRecord>(`/api/submissions/${submissionId}/grade/`, payload);
    invalidateApiCache('/api/teacher/assignments/');
    return mapSubmissionReview(data);
  },
};
