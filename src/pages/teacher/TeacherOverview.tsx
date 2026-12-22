import { useEffect, useState } from 'react';
import { ArrowUpRight, BookOpen, CalendarDays, CheckSquare, Clock3, GraduationCap, MapPin, Megaphone, Users, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge, Card, PageHeader, SkeletonCard, StatCard } from '@/components/common/UI';
import { useToast } from '@/context/ToastContext';
import { getApiErrorMessage, teacherService } from '@/services';
import { TeacherClassSummary } from '@/types';

export function TeacherOverview() {
  const [lessons, setLessons] = useState<TeacherClassSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    let mounted = true;
    void teacherService.getClasses().then((data) => { if (mounted) setLessons(data); }).catch((err) => { if (mounted) toast.error('Darslarni yuklashda xatolik', getApiErrorMessage(err)); }).finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [toast]);

  const students = lessons.reduce((sum, lesson) => sum + (lesson.studentsCount || 0), 0);
  const groups = new Set(lessons.map((lesson) => lesson.groupName).filter(Boolean)).size;
  const rooms = new Set(lessons.map((lesson) => lesson.room).filter(Boolean)).size;

  return <div className="space-y-5 animate-fade-up">
    <PageHeader title="O'qituvchi markazi" subtitle="Darslar, guruhlar va kundalik nazorat bir joyda" icon={<Zap className="h-5 w-5" />} actions={<Link to="/teacher/attendance" className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-bold text-white ring-1 ring-white/20 hover:bg-white/25"><CheckSquare className="h-4 w-4" /> Davomatni ochish</Link>} />
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{loading ? <><SkeletonCard rows={2} /><SkeletonCard rows={2} /><SkeletonCard rows={2} /><SkeletonCard rows={2} /></> : <>
      <StatCard label="Haftalik darslar" value={lessons.length} hint="Jadvaldagi mashg'ulotlar" icon={<CalendarDays className="h-5 w-5" />} accent="indigo" />
      <StatCard label="Guruhlar" value={groups} hint="Biriktirilgan guruhlar" icon={<GraduationCap className="h-5 w-5" />} accent="sky" />
      <StatCard label="Talabalar" value={students || '—'} hint="Jami qamrov" icon={<Users className="h-5 w-5" />} accent="violet" />
      <StatCard label="Auditoriyalar" value={rooms || '—'} hint="Faol xonalar" icon={<MapPin className="h-5 w-5" />} accent="amber" />
    </>}</div>
    <div className="grid gap-5 xl:grid-cols-[1.25fr_.75fr]">
      <Card className="overflow-hidden p-0"><div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-white/[0.08]"><div><p className="text-[11px] font-bold tracking-[.18em] text-cyan-600 uppercase dark:text-cyan-300">Jadval</p><h2 className="mt-1 text-lg font-extrabold">Bugungi va yaqin darslar</h2></div><Link to="/teacher/classes" className="text-xs font-bold text-cyan-700 dark:text-cyan-300">Barchasi <ArrowUpRight className="ml-1 inline h-3.5 w-3.5" /></Link></div><div className="space-y-2.5 p-4">{loading ? <SkeletonCard rows={3} /> : !lessons.length ? <p className="py-10 text-center text-sm text-slate-500">Darslar topilmadi.</p> : lessons.slice(0, 6).map((lesson) => <div key={lesson.id} className="group flex items-center gap-3 rounded-2xl border border-slate-100 p-3.5 hover:border-cyan-200 hover:bg-cyan-50/40 dark:border-white/[0.07] dark:hover:bg-cyan-500/[0.06]"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300"><BookOpen className="h-4 w-4" /></div><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{lesson.subject}</p><p className="mt-1 flex items-center gap-2 text-xs text-slate-500"><Clock3 className="h-3.5 w-3.5 text-cyan-600" />{lesson.weekdayName} · {lesson.timeRange}{lesson.room ? ` · ${lesson.room}` : ''}</p></div><Badge variant="indigo">{lesson.groupName}</Badge></div>)}</div></Card>
      <Card><p className="text-[11px] font-bold tracking-[.18em] text-cyan-600 uppercase dark:text-cyan-300">Tezkor boshqaruv</p><h2 className="mt-1 text-lg font-extrabold">Bugungi ishlar</h2><div className="mt-5 grid gap-2.5">{[
        ['/teacher/attendance', 'Davomat nazorati', 'Qatnashuvni belgilang', <CheckSquare className="h-5 w-5" />],
        ['/teacher/grading', 'Baholash markazi', 'Topshiriqlarni tekshiring', <GraduationCap className="h-5 w-5" />],
        ['/teacher/announcements', "E'lonlar", 'Guruhlar bilan ulashing', <Megaphone className="h-5 w-5" />],
        ['/teacher/library', 'Kutubxona', 'Materiallarni toping', <BookOpen className="h-5 w-5" />],
      ].map(([to, title, desc, icon]) => <Link key={String(to)} to={String(to)} className="group flex items-center gap-3 rounded-2xl border border-slate-100 p-3.5 transition hover:border-cyan-200 hover:bg-cyan-50/50 dark:border-white/[0.07] dark:hover:bg-cyan-500/[0.06]"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300">{icon}</span><span className="min-w-0 flex-1"><b className="block text-sm">{title}</b><small className="text-xs text-slate-500">{desc}</small></span><ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-cyan-600" /></Link>)}</div></Card>
    </div>
  </div>;
}
