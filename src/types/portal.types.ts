export interface TeacherClassSummary {
  id: number;
  groupName: string;
  subject: string;
  room: string;
  studentsCount: number;
  weekdayName: string;
  timeRange: string;
  attendanceRate: number;
}

export interface TeacherSubmissionReview {
  id: number;
  studentName: string;
  groupName: string;
  assignmentTitle: string;
  subject: string;
  submittedAt: string;
  status: 'pending' | 'graded' | 'late';
  score: number | null;
  fileUrl?: string | null;
  comment?: string;
}

export interface AdminUserRecord {
  id: number;
  fullName: string;
  username: string;
  role: 'admin' | 'teacher' | 'student';
  groupOrDept: string;
  status: 'active' | 'inactive';
  lastLogin: string;
  avatar?: string | null;
}

export interface AdminGroupRecord {
  id: number;
  name: string;
  direction: string;
  course: number;
  studentsCount: number;
  curator: string;
  avgGrade: number;
  attendancePercent: number;
}
