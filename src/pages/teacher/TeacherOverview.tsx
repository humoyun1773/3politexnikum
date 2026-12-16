import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, CheckSquare, ClipboardList, GraduationCap, Megaphone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge, Card, EmptyState, PageHeader, SkeletonCard, StatCard } from '@/components/common/UI';
import { communicationService, libraryService, teacherService } from '@/services';
import { Announcement, Book, TeacherClassSummary } from '@/types';
import { formatDateUz } from '@/utils/format';

export function TeacherOverview() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [lessons, setLessons] = useState<TeacherClassSummary[]>([]);
  const [studentsCount, setStudentsCount] = useState<number | null>(null);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    Promise.allSettled([
      communicationService.getAnnouncements(),
      libraryService.getBooks(),
      communicationService.getUnreadCount(),
      teacherService.getClasses(),
      teacherService.getStudents(),
    ]).then(([announcementsRes, booksRes, unreadRes, lessonsRes, studentsRes]) => {
      if (!mounted) return;
      if (announcementsRes.status === 'fulfilled') setAnnouncements(announcementsRes.value);
      if (booksRes.status === 'fulfilled') setBooks(booksRes.value);
      if (unreadRes.status === 'fulfilled') setUnread(unreadRes.value);
      if (lessonsRes.status === 'fulfilled') setLessons(lessonsRes.value);
      if (studentsRes.status === 'fulfilled') setStudentsCount(studentsRes.value.length);
    }).finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader title="Bosh sahifa" subtitle="API orqali yuklangan darslar, eâ€™lonlar va kutubxona resurslari" actions={<Link to="/teacher/attendance" className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/20 transition-colors hover:bg-indigo-700"><CheckSquare className="h-4 w-4" />Davomat belgilash</Link>} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="API darslar" value={loading ? 'â€¦' : lessons.length} hint="Haftalik jadval" icon={<GraduationCap className="h-5 w-5" />} accent="indigo" />
        <StatCard label="Talabalar" value={studentsCount ?? '—'} hint="Biriktirilgan guruhlar" icon={<GraduationCap className="h-5 w-5" />} accent="indigo" />
        <StatCard label="Kutubxona resurslari" value={books.length} hint="API dan yuklangan" icon={<BookOpen className="h-5 w-5" />} accent="indigo" />
        <StatCard label="Yangi xabarnomalar" value={unread} hint="Oâ€˜qilmagan" icon={<ClipboardList className="h-5 w-5" />} accent="sky" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between"><h3 className="font-display text-base font-bold">Darslar</h3><Link to="/teacher/classes" className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline">Barchasi <ArrowRight className="h-3.5 w-3.5" /></Link></div>
          {loading ? <SkeletonCard rows={3} /> : lessons.length === 0 ? <EmptyState title="Darslar topilmadi" description="Backend jadval maâ€™lumotlarini qaytarmadi." /> : <div className="space-y-3">{lessons.slice(0, 4).map((lesson) => <div key={lesson.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40"><div className="flex items-center justify-between gap-2"><p className="font-semibold text-slate-900 dark:text-white">{lesson.subject}</p><Badge variant="indigo">API</Badge></div><p className="mt-1 text-xs text-slate-500">{lesson.groupName} · {lesson.weekdayName} · {lesson.timeRange}</p></div>)}</div>}
        </Card>
        <Card>
          <div className="mb-4 flex items-center justify-between"><h3 className="flex items-center gap-2 font-display text-base font-bold"><Megaphone className="h-4 w-4 text-indigo-500" />Eâ€™lonlar</h3><Link to="/teacher/announcements" className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline">Koâ€˜proq <ArrowRight className="h-3.5 w-3.5" /></Link></div>
          {announcements.length === 0 ? <p className="py-8 text-center text-sm text-slate-500">APIâ€™dan eâ€™lon kelmadi.</p> : <div className="space-y-3">{announcements.slice(0, 4).map((ann) => <div key={ann.id} className="rounded-xl border border-slate-100 p-3.5 dark:border-slate-800"><div className="flex items-center justify-between gap-2"><Badge variant="sky">{ann.group_name || 'Umumiy'}</Badge><span className="text-[11px] text-slate-400">{formatDateUz(ann.created_at)}</span></div><p className="mt-2 font-semibold text-slate-900 dark:text-white">{ann.title}</p></div>)}</div>}
        </Card>
      </div>
    </div>
  );
}
