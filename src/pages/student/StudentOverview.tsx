import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  Megaphone,
  TrendingUp,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Avatar,
  Badge,
  Card,
  PageHeader,
  SkeletonCard,
  StatCard,
} from '@/components/common/UI';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import {
  attendanceService,
  dashboardService,
  getApiErrorMessage,
  scheduleService,
} from '@/services';
import {
  AttendanceSummary,
  Lesson,
  StudentDashboardResponse,
} from '@/types';
import { formatDateUz, formatTimeShort, normalizeBool } from '@/utils/format';

export function StudentOverview() {
  const { profile, user } = useAuth();
  const toast = useToast();

  const [dashboard, setDashboard] = useState<StudentDashboardResponse | null>(null);
  const [nextLesson, setNextLesson] = useState<Lesson | null>(null);
  const [todayLessons, setTodayLessons] = useState<Lesson[]>([]);
  const [attSummary, setAttSummary] = useState<AttendanceSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const [dashRes, nextRes, todayRes, attRes] = await Promise.allSettled([
          dashboardService.getDashboard(),
          scheduleService.getNextLesson(),
          scheduleService.getTodaySchedule(),
          attendanceService.getSummary(),
        ]);

        if (!mounted) return;
        if (dashRes.status === 'fulfilled') setDashboard(dashRes.value);
        if (nextRes.status === 'fulfilled') setNextLesson(nextRes.value);
        if (todayRes.status === 'fulfilled') setTodayLessons(todayRes.value);
        if (attRes.status === 'fulfilled') setAttSummary(attRes.value);
      } catch (err) {
        toast.error('Bosh sahifani yuklashda xatolik', getApiErrorMessage(err));
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [toast]);

  const studentInfo = dashboard?.profile || dashboard?.student || profile;
  const stats = dashboard?.stats || {};
  const attendancePct =
    stats.attendance_percent ??
    attSummary?.percentage ??
    attSummary?.attendance_percent ??
    0;

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-sky-600 to-emerald-500 p-6 text-white shadow-lg sm:p-8">
        <div className="pointer-events-none absolute -top-16 -right-16 h-64 w-64 rounded-full bg-white/15 blur-2xl" />
        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <Avatar
              src={studentInfo?.avatar}
              name={studentInfo?.full_name || user?.username}
              size="xl"
            />
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-0.5 text-xs font-semibold backdrop-blur-xs">
                {studentInfo?.group || 'Talaba'} • {studentInfo?.course || 1}-kurs
              </span>
              <h1 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
                {dashboard?.greeting ||
                  `Salom, ${studentInfo?.full_name || user?.username || 'Talaba'}!`}
              </h1>
              <p className="mt-1 text-sm text-white/85">
                {studentInfo?.direction || '3-Politexnikum Talaba kabineti'}
              </p>
            </div>
          </div>

          {nextLesson && (
            <div className="rounded-2xl border border-white/25 bg-white/15 p-4 backdrop-blur-md md:min-w-64">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-white/80 uppercase">
                <CalendarClock className="h-3.5 w-3.5" /> Keyingi dars
              </p>
              <p className="mt-1 font-display text-base font-bold">
                {nextLesson.subject}
              </p>
              <p className="mt-0.5 text-xs text-white/85">
                {nextLesson.weekday_name} • {formatTimeShort(nextLesson.start_time)}–
                {formatTimeShort(nextLesson.end_time)}
                {nextLesson.room ? ` • ${nextLesson.room}-xona` : ''}
              </p>
            </div>
          )}
        </div>
      </div>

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
            value={stats.average_grade ?? '—'}
            hint="Joriy semestr ko'rsatkichi"
            icon={<TrendingUp className="h-5 w-5" />}
            accent="indigo"
          />
          <StatCard
            label="Fanlar soni"
            value={stats.subjects_count ?? '—'}
            hint="Guruh o'quv rejasida"
            icon={<BookOpen className="h-5 w-5" />}
            accent="sky"
          />
          <StatCard
            label="Faol topshiriqlar"
            value={stats.pending_assignments ?? dashboard?.upcoming_assignments?.length ?? 0}
            hint="Topshirish kutilmoqda"
            icon={<ClipboardList className="h-5 w-5" />}
            accent="amber"
          />
        </div>
      )}

      <PageHeader
        title="Kunlik sharh"
        subtitle="Bugungi darslar, yaqinlashayotgan topshiriqlar va so'nggi baholar"
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Today's schedule */}
        <Card className="lg:col-span-1">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-base font-bold">Bugungi darslar</h3>
            <Link
              to="/student/schedule"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Jadval <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {todayLessons.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Bugun uchun darslar topilmadi.
            </p>
          ) : (
            <div className="space-y-3">
              {todayLessons.map((lesson) => (
                <div
                  key={lesson.id}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      {lesson.subject}
                    </span>
                    {lesson.room && <Badge variant="sky">{lesson.room}</Badge>}
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <Clock className="h-3.5 w-3.5" />
                    {formatTimeShort(lesson.start_time)} – {formatTimeShort(lesson.end_time)} •{' '}
                    {lesson.teacher}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Upcoming assignments */}
        <Card className="lg:col-span-1">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-base font-bold">Yaqin topshiriqlar</h3>
            <Link
              to="/student/assignments"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Barchasi <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {!dashboard?.upcoming_assignments?.length ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Yaqinlashayotgan topshiriqlar yo'q.
            </p>
          ) : (
            <div className="space-y-3">
              {dashboard.upcoming_assignments.slice(0, 4).map((a) => {
                const done = normalizeBool(a.submitted);
                return (
                  <div
                    key={a.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 dark:border-slate-800"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {a.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        {a.subject} • {formatDateUz(a.due_date)}
                      </p>
                    </div>
                    <Badge variant={done ? 'emerald' : 'amber'}>
                      {done ? 'Topshirilgan' : `${a.days_left} kun`}
                    </Badge>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Recent grades & announcements */}
        <Card className="lg:col-span-1">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-base font-bold">So'nggi baholar</h3>
            <Link
              to="/student/grades"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Baholar <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {!dashboard?.recent_grades?.length ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Hozircha baholar mavjud emas.
            </p>
          ) : (
            <div className="space-y-2.5">
              {dashboard.recent_grades.slice(0, 5).map((g) => (
                <div
                  key={g.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-2.5 dark:border-slate-800"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-200">
                      {g.subject}
                    </p>
                    {g.date && (
                      <p className="text-[11px] text-slate-400">{formatDateUz(g.date)}</p>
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
      {Boolean(dashboard?.recent_announcements?.length) && (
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
            {dashboard?.recent_announcements?.slice(0, 3).map((ann) => (
              <div
                key={ann.id}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="indigo">{ann.group_name || 'Umumiy'}</Badge>
                  <Award className="h-3.5 w-3.5 text-slate-300" />
                </div>
                <p className="mt-2 line-clamp-2 text-sm font-semibold text-slate-900 dark:text-white">
                  {ann.title}
                </p>
                <p className="mt-1 text-xs text-slate-500">{ann.author_name}</p>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
