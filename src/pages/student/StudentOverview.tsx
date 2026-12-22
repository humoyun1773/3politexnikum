import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Flame,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge, Card, PageHeader, SkeletonCard, StatCard } from '@/components/common/UI';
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
    void dashboardService.getDashboard().then((data) => {
      if (!mounted) return;
      setDashboard(data);
      const raw = data.profile || data.student;
      if (raw?.full_name) {
        setProfile((prev) => ({
          id: raw.id ?? prev?.id ?? 0,
          full_name: raw.full_name || prev?.full_name || '',
          student_id: raw.student_id ?? prev?.student_id ?? '',
          group: raw.group ?? prev?.group ?? '',
          direction: raw.direction ?? prev?.direction ?? '',
          course: raw.course ?? prev?.course ?? 1,
          avatar: raw.avatar ?? prev?.avatar ?? null,
        } satisfies StudentProfile));
      }
    }).catch((err) => {
      if (mounted) toast.error('Bosh sahifani yuklashda xatolik', getApiErrorMessage(err));
    }).finally(() => {
      if (mounted) setLoading(false);
    });
    return () => { mounted = false; };
  }, [setProfile, toast]);

  const stats = dashboard?.stats || {};
  const attendance = stats.attendance_percent ?? stats.attendance_percentage ?? dashboard?.attendance_summary?.percentage ?? 0;
  const average = (stats.average_grade ?? stats.avg_grade ?? stats.gpa ?? '—') as string | number;
  const subjects = (stats.subjects_count ?? stats.total_subjects ?? '—') as string | number;
  const assignments = (dashboard?.upcoming_assignments ?? (Array.isArray(dashboard?.assignments) ? dashboard.assignments : [])) as Assignment[];
  const grades = (dashboard?.recent_grades ?? (Array.isArray(dashboard?.grades) ? dashboard.grades : [])) as Grade[];
  const announcements = (dashboard?.recent_announcements ?? (Array.isArray(dashboard?.announcements) ? dashboard.announcements : [])) as Announcement[];
  const greeting = typeof dashboard?.greeting === 'string' ? dashboard.greeting : 'Bugungi rejangizni bir qadam oldinga olib boring.';

  return (
    <div className="space-y-5 animate-fade-up">
      <PageHeader
        title="Talaba markazi"
        subtitle={greeting}
        icon={<Sparkles className="h-5 w-5" />}
        actions={<Link to="/student/schedule" className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-bold text-white ring-1 ring-white/20 transition hover:bg-white/25"><CalendarDays className="h-4 w-4" /> Jadvalni ko'rish</Link>}
      />

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {loading ? <><SkeletonCard rows={2} /><SkeletonCard rows={2} /><SkeletonCard rows={2} /><SkeletonCard rows={2} /></> : <>
          <StatCard label="Davomat" value={`${attendance}%`} hint={`${dashboard?.attendance_summary?.present ?? 0} ta dars qatnashildi`} icon={<CheckCircle2 className="h-5 w-5" />} accent="sky" />
          <StatCard label="O'rtacha baho" value={average} hint="Joriy semestr natijasi" icon={<BarChart3 className="h-5 w-5" />} accent="indigo" />
          <StatCard label="Fanlar" value={subjects} hint="O'quv rejangizdagi fanlar" icon={<BookOpen className="h-5 w-5" />} accent="violet" />
          <StatCard label="Faol vazifalar" value={stats.pending_assignments ?? assignments.length} hint="Yakunlash kutilmoqda" icon={<Flame className="h-5 w-5" />} accent="amber" />
        </>}
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.25fr_.75fr]">
        <Card className="overflow-hidden p-0">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-white/[0.08]">
            <div><p className="text-[11px] font-bold tracking-[.18em] text-cyan-600 uppercase dark:text-cyan-300">Bugungi fokus</p><h2 className="mt-1 text-lg font-extrabold">Yaqin topshiriqlar</h2></div>
            <Link to="/student/assignments" className="text-xs font-bold text-cyan-700 hover:text-cyan-500 dark:text-cyan-300">Barchasi <ArrowUpRight className="ml-1 inline h-3.5 w-3.5" /></Link>
          </div>
          <div className="space-y-2.5 p-4">
            {!assignments.length ? <p className="py-10 text-center text-sm text-slate-500">Yaqin topshiriqlar yo'q.</p> : assignments.slice(0, 5).map((item) => {
              const done = normalizeBool(item.submitted);
              return <div key={item.id} className="group flex items-center gap-3 rounded-2xl border border-slate-100 p-3.5 transition hover:border-cyan-200 hover:bg-cyan-50/40 dark:border-white/[0.07] dark:hover:bg-cyan-500/[0.06]">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${done ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300' : 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300'}`}><ClipboardList className="h-4 w-4" /></div>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{safeText(item.title, 'Topshiriq')}</p><p className="mt-1 flex items-center gap-2 text-xs text-slate-500"><span>{safeText(item.subject, 'Fan')}</span><span>·</span><span>{formatDateUz(item.due_date)}</span></p></div>
                <Badge variant={done ? 'emerald' : 'amber'}>{done ? 'Tayyor' : `${item.days_left ?? 0} kun`}</Badge>
              </div>;
            })}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between"><div><p className="text-[11px] font-bold tracking-[.18em] text-cyan-600 uppercase dark:text-cyan-300">Natijalar</p><h2 className="mt-1 text-lg font-extrabold">So'nggi baholar</h2></div><Award className="h-5 w-5 text-amber-500" /></div>
          <div className="mt-5 space-y-2.5">{!grades.length ? <p className="py-8 text-center text-sm text-slate-500">Hozircha baholar mavjud emas.</p> : grades.slice(0, 5).map((grade) => <div key={grade.id} className="flex items-center justify-between rounded-2xl bg-slate-50 px-3.5 py-3 dark:bg-white/[0.04]"><div className="min-w-0"><p className="truncate text-sm font-bold">{safeText(grade.subject, 'Fan')}</p><p className="mt-1 text-[11px] text-slate-500">{grade.date ? formatDateUz(grade.date) : 'Yaqinda'}</p></div><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-100 font-extrabold text-cyan-800 dark:bg-cyan-500/15 dark:text-cyan-200">{grade.score}</span></div>)}</div>
          <Link to="/student/grades" className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-cyan-700 dark:text-cyan-300">Barcha baholar <ArrowUpRight className="h-3.5 w-3.5" /></Link>
        </Card>
      </section>

      {announcements.length > 0 && <Card><div className="mb-4 flex items-center justify-between"><div><p className="text-[11px] font-bold tracking-[.18em] text-cyan-600 uppercase dark:text-cyan-300">Yangiliklar</p><h2 className="mt-1 text-lg font-extrabold">So'nggi e'lonlar</h2></div><Link to="/student/announcements" className="text-xs font-bold text-cyan-700 dark:text-cyan-300">Barchasi</Link></div><div className="grid gap-3 md:grid-cols-3">{announcements.slice(0, 3).map((item) => <div key={item.id} className="rounded-2xl border border-slate-100 p-4 dark:border-white/[0.07]"><Badge variant="indigo">{safeText(item.group_name, 'Umumiy')}</Badge><p className="mt-3 line-clamp-2 text-sm font-bold">{safeText(item.title, "E'lon")}</p><p className="mt-2 text-xs text-slate-500">{safeText(item.author_name, 'Politexnikum')}</p></div>)}</div></Card>}
    </div>
  );
}
