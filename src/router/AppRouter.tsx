import React from 'react';
import { Loader2 } from 'lucide-react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/context/AuthContext';
import { AdminAcademic } from '@/pages/admin/AdminAcademic';
import { AdminApiHealth } from '@/pages/admin/AdminApiHealth';
import { AdminOverview } from '@/pages/admin/AdminOverview';
import { AdminUsers } from '@/pages/admin/AdminUsers';
import { LoginPage } from '@/pages/auth/LoginPage';
import { NotFoundPage, UnauthorizedPage } from '@/pages/auth/NotFoundPage';
import { AnnouncementsPage } from '@/pages/shared/AnnouncementsPage';
import { LibraryPage } from '@/pages/shared/LibraryPage';
import { NotificationsPage } from '@/pages/shared/NotificationsPage';
import { ProfileSettingsPage } from '@/pages/shared/ProfileSettingsPage';
import { StudentAssignments } from '@/pages/student/StudentAssignments';
import { StudentAttendance } from '@/pages/student/StudentAttendance';
import { StudentChat } from '@/pages/student/StudentChat';
import { StudentGoals } from '@/pages/student/StudentGoals';
import { StudentGrades } from '@/pages/student/StudentGrades';
import { StudentOverview } from '@/pages/student/StudentOverview';
import { StudentRating } from '@/pages/student/StudentRating';
import { StudentSchedule } from '@/pages/student/StudentSchedule';
import { TeacherAttendance } from '@/pages/teacher/TeacherAttendance';
import { TeacherClasses } from '@/pages/teacher/TeacherClasses';
import { TeacherGrading } from '@/pages/teacher/TeacherGrading';
import { TeacherOverview } from '@/pages/teacher/TeacherOverview';
import { UserRole } from '@/types';

function FullScreenLoader() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 dark:bg-slate-950">
      <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
        Tizim yuklanmoqda...
      </p>
    </div>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <FullScreenLoader />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function RoleGuard({
  allowedRole,
  children,
}: {
  allowedRole: UserRole;
  children: React.ReactNode;
}) {
  const { availablePortals, isLoading } = useAuth();
  if (isLoading) return <FullScreenLoader />;
  if (!availablePortals.includes(allowedRole)) {
    return <Navigate to="/unauthorized" replace />;
  }
  return <>{children}</>;
}

function PublicOnlyRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, activePortal } = useAuth();
  if (isLoading) return <FullScreenLoader />;
  if (isAuthenticated) return <Navigate to={`/${activePortal}`} replace />;
  return <>{children}</>;
}

function RootRedirect() {
  const { isAuthenticated, isLoading, activePortal } = useAuth();
  if (isLoading) return <FullScreenLoader />;
  return <Navigate to={isAuthenticated ? `/${activePortal}` : '/login'} replace />;
}

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <LoginPage />
          </PublicOnlyRoute>
        }
      />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      {/* 1. Student Dashboard */}
      <Route
        path="/student"
        element={
          <ProtectedRoute>
            <RoleGuard allowedRole="student">
              <DashboardLayout portal="student" />
            </RoleGuard>
          </ProtectedRoute>
        }
      >
        <Route index element={<StudentOverview />} />
        <Route path="schedule" element={<StudentSchedule />} />
        <Route path="grades" element={<StudentGrades />} />
        <Route path="attendance" element={<StudentAttendance />} />
        <Route path="assignments" element={<StudentAssignments />} />
        <Route path="rating" element={<StudentRating />} />
        <Route path="goals" element={<StudentGoals />} />
        <Route path="chat" element={<StudentChat />} />
        <Route path="library" element={<LibraryPage />} />
        <Route path="announcements" element={<AnnouncementsPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="profile" element={<ProfileSettingsPage showStudentProfile />} />
      </Route>

      {/* 2. Teacher Dashboard */}
      <Route
        path="/teacher"
        element={
          <ProtectedRoute>
            <RoleGuard allowedRole="teacher">
              <DashboardLayout portal="teacher" />
            </RoleGuard>
          </ProtectedRoute>
        }
      >
        <Route index element={<TeacherOverview />} />
        <Route path="classes" element={<TeacherClasses />} />
        <Route path="attendance" element={<TeacherAttendance />} />
        <Route path="grading" element={<TeacherGrading />} />
        <Route path="library" element={<LibraryPage />} />
        <Route path="announcements" element={<AnnouncementsPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="settings" element={<ProfileSettingsPage showStudentProfile={false} />} />
      </Route>

      {/* 3. Admin Dashboard */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <RoleGuard allowedRole="admin">
              <DashboardLayout portal="admin" />
            </RoleGuard>
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminOverview />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="academic" element={<AdminAcademic />} />
        <Route path="announcements" element={<AnnouncementsPage />} />
        <Route path="library" element={<LibraryPage />} />
        <Route path="api-health" element={<AdminApiHealth />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="settings" element={<ProfileSettingsPage showStudentProfile={false} />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
