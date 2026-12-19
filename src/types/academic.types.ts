export interface StudentProfile {
  id: number;
  username?: string;
  full_name: string;
  student_id: string;
  group: string;
  direction: string;
  course: number;
  avatar: string | null;
}

export interface PatchedProfileUpdate {
  username?: string;
  first_name?: string;
  last_name?: string;
  avatar?: File | string | null;
}

export type WeekdayEnum = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface Lesson {
  id: number;
  subject: string;
  teacher: string;
  weekday: WeekdayEnum | number;
  weekday_name: string;
  start_time: string;
  end_time: string;
  room?: string;
  date?: string;
}

export interface Grade {
  id: number;
  subject: string;
  score: number;
  date?: string;
}

export type AttendanceStatus = 'present' | 'absent' | 'late';

export interface Attendance {
  id: number;
  subject: string;
  date: string;
  status: AttendanceStatus;
  status_display: string;
}

export interface AttendanceSummary {
  percentage?: number;
  attendance_percent?: number;
  total?: number;
  present?: number;
  absent?: number;
  late?: number;
  [key: string]: unknown;
}

export interface AttendanceBySubjectItem {
  subject: string;
  subject_id?: number;
  total: number;
  present: number;
  absent: number;
  late: number;
  percentage: number;
}

export type AssignmentKind = 'control' | 'practice' | 'test' | 'bsb';

export interface Assignment {
  id: number;
  title: string;
  subject: string;
  kind: AssignmentKind;
  kind_display: string;
  due_date: string;
  days_left: string | number;
  submitted: string | boolean;
  description?: string;
}

export interface Submission {
  id: number;
  assignment: number;
  file?: string | null;
  comment?: string;
  submitted_at: string;
  is_late: boolean;
  score: number | null;
  teacher_comment: string;
}

export interface SubmissionInput {
  file?: File | null;
  comment?: string;
}

export interface RatingEntry {
  rank: number;
  id?: number;
  full_name: string;
  group?: string;
  average_score?: number;
  avg_score?: number;
  score?: number;
  avatar?: string | null;
  is_me?: boolean;
}

export interface RatingResponse {
  my_rank?: number | RatingEntry | null;
  my_score?: number | null;
  top?: RatingEntry[];
  results?: RatingEntry[];
  [key: string]: unknown;
}

export interface Goal {
  id: number;
  title: string;
  is_done?: boolean;
  created_at: string;
}

export interface GoalInput {
  title: string;
  is_done?: boolean;
}

export interface DashboardStats {
  attendance_percent?: number;
  average_grade?: number;
  subjects_count?: number;
  pending_assignments?: number;
  [key: string]: unknown;
}

export interface DashboardGreeting {
  full_name?: string;
  quote?: string;
}

export interface StudentDashboardResponse {
  greeting?: string | DashboardGreeting;
  profile?: Partial<StudentProfile>;
  student?: Partial<StudentProfile>;
  stats?: DashboardStats;
  attendance_summary?: AttendanceSummary;
  recent_grades?: Grade[];
  upcoming_assignments?: Assignment[];
  recent_announcements?: import('./communication.types').Announcement[];
  [key: string]: unknown;
}
