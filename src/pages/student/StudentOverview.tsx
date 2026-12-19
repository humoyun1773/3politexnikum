import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  LayoutDashboard,
  Megaphone,
  Sparkles,
  Target,
  TrendingUp,
  User,
  UserCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Badge,
  Card,
  PageHeader,
  SkeletonCard,
  StatCard,
} from '@/components/common/UI';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { dashboardService, getApiErrorMessage } from '@/services';
import { Announcement, Assignment, Grade, StudentDashboardResponse, StudentProfile } from '@/types';
import { formatDateUz, normalizeBool, safeText } from '@/utils/format';

export function StudentOverview() {
  const { setProfile } = useAuth();
  const toast = useToast();

  const [dashboard, setDashboard] = useState<StudentDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const dash = await dashboardService.getDashboard();
        if (!mounted) return;
        setDashboard(dash);
        const rawProfile = dash.profile || dash.student;
        if (rawProfile && rawProfile.full_name) {
          setProfile((prev) => ({
            id: rawProfile.id ?? prev?.id ?? 0,
            full_name: rawProfile.full_name || prev?.full_name || '',
            student_id: rawProfile.student_id ?? prev?.student_id ?? '',
            group: rawProfile.group ?? prev?.group ?? '',
            direction: rawProfile.direction ?? prev?.direction ?? '',
            course: rawProfile.course ?? prev?.course ?? 1,
            avatar: rawProfile.avatar ?? prev?.avatar ?? null,
          } satisfies StudentProfile));
        }
      } catch (err) {
        if (mounted) {
          toast.error('Bosh sahifani yuklashda xatolik', getApiErrorMessage(err));
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [setProfile, toast]);

  const stats = dashboard?.stats || {};
  const attSummary = dashboard?.attendance_summary;
  const attendancePct =
    stats.attendance_percent ??
    (stats.attendance_percentage as number | undefined) ??
    attSummary?.percentage ??
    attSummary?.attendance_percent ??
    0;
  const avgGrade =
    stats.average_grade ??
    (stats.avg_grade as number | string | undefined) ??
    (stats.gpa as number | string | undefined) ??
    '—';
  const subjectsCount =
    stats.subjects_count ??
    (stats.total_subjects as number | undefined) ??
    '—';
  const upcomingAssignments: Assignment[] =
    dashboard?.upcoming_assignments ??
    (Array.isArray(dashboard?.assignments) ? (dashboard.assignments as Assignment[]) : []);
  const recentGrades: Grade[] =
    dashboard?.recent_grades ??
    (Array.isArray(dashboard?.grades) ? (dashboard.grades as Grade[]) : []);
  const recentAnnouncements: Announcement[] =
    dashboard?.recent_announcements ??
    (Array.isArray(dashboard?.announcements)
      ? (dashboard.announcements as Announcement[])
      : []);
  const greeting =
    typeof dashboard?.greeting === 'string'
      ? dashboard.greeting
      : dashboard?.greeting?.quote
        ? `${dashboard.greeting.full_name ? `${dashboard.greeting.full_name}, ` : ''}${dashboard.greeting.quote}`
        : safeText(dashboard?.greeting, '') || undefined;

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        title="Bosh sahifa"
        subtitle={
          greeting ||
          "O'quv ko'rsatkichlaringiz, topshiriqlar va so'nggi baholar sharhi"
        }
        icon={<LayoutDashboard className="h-5 w-5" />}
        actions={
          <Link
            to="/student/schedule"
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50/70 hover:text-indigo-600 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:bg-indigo-500/[0.10]"
          >
            <CalendarDays className="h-4 w-4 text-indigo-500" />
            Dars jadvali
          </Link>
        }
      />

      {/* KPI Grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SkeletonCard rows={2} />
          <SkeletonCard rows={2} />
          <SkeletonCard rows={2} />
          <SkeletonCard rows={2} />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Umumiy davomat"
            value={`${attendancePct}%`}
            hint={`${attSummary?.present ?? 0} kelgan • ${attSummary?.absent ?? 0} qoldirilgan`}
            icon={<CheckCircle2 className="h-5 w-5" />}
            accent="emerald"
          />
          <StatCard
            label="O'rtacha baho"
            value={avgGrade}
            hint="Joriy semestr ko'rsatkichi"
            icon={<TrendingUp className="h-5 w-5" />}
            accent="indigo"
          />
          <StatCard
            label="Fanlar soni"
            value={subjectsCount}
            hint="Guruh o'quv rejasida"
            icon={<BookOpen className="h-5 w-5" />}
            accent="sky"
          />
          <StatCard
            label="Faol topshiriqlar"
            value={stats.pending_assignments ?? upcomingAssignments.length ?? 0}
            hint="Topshirish kutilmoqda"
            icon={<ClipboardList className="h-5 w-5" />}
            accent="amber"
          />
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
            <Sparkles className="h-4 w-4 text-indigo-500" />
            Kunlik sharh
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Yaqinlashayotgan topshiriqlar, so'nggi baholar va tezkor bo'limlar
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/student/attendance"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-emerald-300 hover:text-emerald-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
          >
            <UserCheck className="h-3.5 w-3.5 text-emerald-500" /> Davomat
          </Link>
          <Link
            to="/student/rating"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-300 hover:text-amber-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
          >
            <Award className="h-3.5 w-3.5 text-amber-500" /> Reyting
          </Link>
          <Link
            to="/student/goals"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:text-indigo-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
          >
            <Target className="h-3.5 w-3.5 text-indigo-500" /> Maqsadlar
          </Link>
          <Link
            to="/student/library"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-sky-300 hover:text-sky-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
          >
            <BookOpen className="h-3.5 w-3.5 text-sky-500" /> Kutubxona
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upcoming assignments */}
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-display text-base font-bold">
              <ClipboardList className="h-4 w-4 text-amber-500" />
              Yaqin topshiriqlar
            </h3>
            <Link
              to="/student/assignments"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Barchasi <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {!upcomingAssignments.length ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Yaqinlashayotgan topshiriqlar yo'q.
            </p>
          ) : (
            <div className="space-y-3">
              {upcomingAssignments.slice(0, 4).map((a) => {
                const done = normalizeBool(a.submitted);
                return (
                  <div
                    key={a.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 dark:border-slate-800"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {safeText(a.title, 'Topshiriq')}
                      </p>
                      <p className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <BookOpen className="h-3 w-3 text-indigo-400" />
                          {safeText(a.subject)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-slate-400" />
                          {formatDateUz(a.due_date)}
                        </span>
                      </p>
                    </div>
                    <Badge variant={done ? 'emerald' : 'amber'}>
                      {done ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" /> Topshirilgan
                        </>
                      ) : (
                        <>
                          <Clock className="h-3 w-3" /> {a.days_left ?? 0} kun
                        </>
                      )}
                    </Badge>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Recent grades */}
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-display text-base font-bold">
              <BarChart3 className="h-4 w-4 text-emerald-500" />
              So'nggi baholar
            </h3>
            <Link
              to="/student/grades"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Baholar <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {!recentGrades.length ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Hozircha baholar mavjud emas.
            </p>
          ) : (
            <div className="space-y-2.5">
              {recentGrades.slice(0, 5).map((g) => (
                <div
                  key={g.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-2.5 dark:border-slate-800"
                >
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 truncate text-sm font-medium text-slate-800 dark:text-slate-200">
                      <BookOpen className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
                      <span className="truncate">{safeText(g.subject, 'Fan')}</span>
                    </p>
                    {g.date && (
                      <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-400">
                        <Calendar className="h-3 w-3" />
                        {formatDateUz(g.date)}
                      </p>
                    )}
                  </div>
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-xl text-sm font-bold ${
                      g.score >= 5
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                        : g.score === 4
                          ? 'bg-sky-50 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300'
                          : 'bg-amber-50 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
                    }`}
                  >
                    {g.score}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Announcements strip */}
      {Boolean(recentAnnouncements.length) && (
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-display text-base font-bold">
              <Megaphone className="h-4 w-4 text-indigo-500" />
              So'nggi e'lonlar
            </h3>
            <Link
              to="/student/announcements"
              className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Barcha e'lonlar
            </Link>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {recentAnnouncements.slice(0, 3).map((ann) => (
              <div
                key={ann.id}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="indigo">{safeText(ann.group_name, 'Umumiy')}</Badge>
                  <Award className="h-3.5 w-3.5 text-slate-300" />
                </div>
                <p className="mt-2 line-clamp-2 text-sm font-semibold text-slate-900 dark:text-white">
                  {safeText(ann.title, "E'lon")}
                </p>
                <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                  <User className="h-3 w-3" />
                  {safeText(ann.author_name)}
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
