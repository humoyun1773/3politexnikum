import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckSquare,
  ClipboardList,
  GraduationCap,
  Megaphone,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge, Card, PageHeader, StatCard } from '@/components/common/UI';
import { useAuth } from '@/context/AuthContext';
import { communicationService, libraryService } from '@/services';
import { Announcement, Book, TeacherClassSummary } from '@/types';
import { formatDateUz } from '@/utils/format';

const TEACHER_CLASSES: TeacherClassSummary[] = [
  {
    id: 1,
    groupName: 'AT-21',
    subject: 'Web dasturlash asoslari',
    room: '304-xona',
    studentsCount: 28,
    weekdayName: 'Dushanba',
    timeRange: '08:30 – 09:50',
    attendanceRate: 94,
  },
  {
    id: 2,
    groupName: 'DI-19',
    subject: "Ma'lumotlar bazasi",
    room: '212-xona',
    studentsCount: 24,
    weekdayName: 'Dushanba',
    timeRange: '10:00 – 11:20',
    attendanceRate: 91,
  },
  {
    id: 3,
    groupName: 'AT-22',
    subject: 'React & TypeScript',
    room: '308-xona',
    studentsCount: 26,
    weekdayName: 'Seshanba',
    timeRange: '11:30 – 12:50',
    attendanceRate: 96,
  },
];

export function TeacherOverview() {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      const [annRes, bookRes, unreadRes] = await Promise.allSettled([
        communicationService.getAnnouncements(),
        libraryService.getBooks(),
        communicationService.getUnreadCount(),
      ]);
      if (!mounted) return;
      if (annRes.status === 'fulfilled') setAnnouncements(annRes.value);
      if (bookRes.status === 'fulfilled') setBooks(bookRes.value);
      if (unreadRes.status === 'fulfilled') setUnread(unreadRes.value);
    };
    void load();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600 p-6 text-white shadow-lg sm:p-8">
        <div className="pointer-events-none absolute -top-16 -right-16 h-64 w-64 rounded-full bg-white/15 blur-2xl" />
        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-0.5 text-xs font-semibold backdrop-blur-xs">
              O'qituvchi kabineti
            </span>
            <h1 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
              Xush kelibsiz, {user?.username || "O'qituvchi"}!
            </h1>
            <p className="mt-1 text-sm text-white/85">
              Dars jadvali, guruhlar davomati, topshiriqlarni baholash va kutubxona resurslari
            </p>
          </div>
          <Link
            to="/teacher/attendance"
            className="inline-flex items-center gap-2 self-start rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-emerald-700 shadow-md transition-transform hover:scale-[1.02]"
          >
            <CheckSquare className="h-4 w-4" />
            Davomat belgilash
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Biriktirilgan guruhlar"
          value={TEACHER_CLASSES.length}
          hint="Joriy semestr"
          icon={<Users className="h-5 w-5" />}
          accent="emerald"
        />
        <StatCard
          label="Jami talabalar"
          value={TEACHER_CLASSES.reduce((s, c) => s + c.studentsCount, 0)}
          hint="Faol o'quvchilar"
          icon={<GraduationCap className="h-5 w-5" />}
          accent="sky"
        />
        <StatCard
          label="Kutubxona resurslari"
          value={books.length}
          hint="API dan yuklangan"
          icon={<BookOpen className="h-5 w-5" />}
          accent="indigo"
        />
        <StatCard
          label="Yangi xabarnomalar"
          value={unread}
          hint="O'qilmagan"
          icon={<ClipboardList className="h-5 w-5" />}
          accent="amber"
        />
      </div>

      <PageHeader
        title="Bugungi darslar va faoliyat"
        subtitle="Tezkor boshqaruv va so'nggi e'lonlar"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-base font-bold">Guruhlar va darslar</h3>
            <Link
              to="/teacher/classes"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:underline"
            >
              Barchasi <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {TEACHER_CLASSES.map((cls) => (
              <div
                key={cls.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {cls.subject}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {cls.groupName} • {cls.weekdayName}, {cls.timeRange} • {cls.room}
                  </p>
                </div>
                <Badge variant="emerald">{cls.attendanceRate}% davomat</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-display text-base font-bold">
              <Megaphone className="h-4 w-4 text-emerald-500" />
              Muassasa e'lonlari (API)
            </h3>
            <Link
              to="/teacher/announcements"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:underline"
            >
              Ko'proq <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {announcements.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Hozircha e'lonlar mavjud emas.
            </p>
          ) : (
            <div className="space-y-3">
              {announcements.slice(0, 4).map((ann) => (
                <div
                  key={ann.id}
                  className="rounded-xl border border-slate-100 p-3.5 dark:border-slate-800"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="sky">{ann.group_name || 'Umumiy'}</Badge>
                    <span className="text-[11px] text-slate-400">
                      {formatDateUz(ann.created_at)}
                    </span>
                  </div>
                  <p className="mt-2 font-semibold text-slate-900 dark:text-white">
                    {ann.title}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
