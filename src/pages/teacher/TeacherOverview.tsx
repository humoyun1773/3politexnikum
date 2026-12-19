import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckSquare,
  ClipboardList,
  Clock,
  GraduationCap,
  LayoutDashboard,
  MapPin,
  Megaphone,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Badge,
  Card,
  EmptyState,
  PageHeader,
  SkeletonCard,
  StatCard,
} from '@/components/common/UI';
import { useToast } from '@/context/ToastContext';
import { getApiErrorMessage, teacherService } from '@/services';
import { TeacherClassSummary } from '@/types';

export function TeacherOverview() {
  const [lessons, setLessons] = useState<TeacherClassSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const data = await teacherService.getClasses();
        if (mounted) setLessons(data);
      } catch (err) {
        if (mounted) {
          toast.error('Darslarni yuklashda xatolik', getApiErrorMessage(err));
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [toast]);

  const totalStudents = lessons.reduce((sum, l) => sum + (l.studentsCount || 0), 0);
  const uniqueGroups = new Set(lessons.map((l) => l.groupName).filter(Boolean)).size;
  const uniqueRooms = new Set(lessons.map((l) => l.room).filter(Boolean)).size;

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        title="Bosh sahifa"
        subtitle="O'qituvchiga biriktirilgan darslar, guruhlar va tezkor boshqaruv"
        icon={<LayoutDashboard className="h-5 w-5" />}
        actions={
          <Link
            to="/teacher/attendance"
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition-all hover:from-indigo-700 hover:to-blue-700"
          >
            <CheckSquare className="h-4 w-4" />
            Davomat belgilash
          </Link>
        }
      />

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
            label="Darslar soni"
            value={lessons.length}
            hint="Haftalik jadval"
            icon={<CalendarDays className="h-5 w-5" />}
            accent="indigo"
          />
          <StatCard
            label="Guruhlar"
            value={uniqueGroups}
            hint="Biriktirilgan guruhlar"
            icon={<GraduationCap className="h-5 w-5" />}
            accent="sky"
          />
          <StatCard
            label="Talabalar"
            value={totalStudents || '—'}
            hint="Jami qamrov"
            icon={<Users className="h-5 w-5" />}
            accent="violet"
          />
          <StatCard
            label="Auditoriyalar"
            value={uniqueRooms || '—'}
            hint="O'quv xonalari"
            icon={<MapPin className="h-5 w-5" />}
            accent="amber"
          />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-display text-base font-bold">
              <GraduationCap className="h-4 w-4 text-indigo-500" />
              Darslar jadvali
            </h3>
            <Link
              to="/teacher/classes"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-sky-400"
            >
              Barchasi <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {loading ? (
            <SkeletonCard rows={3} />
          ) : lessons.length === 0 ? (
            <EmptyState
              title="Darslar topilmadi"
              description="Backend jadval ma'lumotlarini qaytarmadi."
            />
          ) : (
            <div className="space-y-3">
              {lessons.slice(0, 5).map((lesson) => (
                <div
                  key={lesson.id}
                  className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 transition-colors hover:border-indigo-200 dark:border-white/[0.07] dark:bg-white/[0.03]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                      <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
                      {lesson.subject}
                    </p>
                    <Badge variant="indigo">{lesson.groupName}</Badge>
                  </div>
                  <p className="mt-1.5 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <Clock className="h-3.5 w-3.5 text-sky-500" />
                    <span>
                      {lesson.weekdayName} · {lesson.timeRange}
                      {lesson.room ? ` · ${lesson.room}` : ''}
                    </span>
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-display text-base font-bold">
              <ClipboardList className="h-4 w-4 text-sky-500" />
              Tezkor bo'limlar
            </h3>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              {
                to: '/teacher/attendance',
                title: 'Davomat nazorati',
                desc: "Guruhlar davomatini ko'rish va belgilash",
                icon: <CheckSquare className="h-5 w-5 text-blue-600 dark:text-sky-400" />,
                iconBg: 'bg-blue-50 dark:bg-blue-500/15',
              },
              {
                to: '/teacher/grading',
                title: 'Topshiriq & Baholash',
                desc: 'Vazifalar va baholarni boshqarish',
                icon: <ClipboardList className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />,
                iconBg: 'bg-indigo-50 dark:bg-indigo-500/15',
              },
              {
                to: '/teacher/announcements',
                title: "E'lonlar",
                desc: "Muassasa va guruh e'lonlari",
                icon: <Megaphone className="h-5 w-5 text-sky-600 dark:text-sky-400" />,
                iconBg: 'bg-sky-50 dark:bg-sky-500/15',
              },
              {
                to: '/teacher/library',
                title: 'Kutubxona',
                desc: "Darsliklar va o'quv qo'llanmalar",
                icon: <BookOpen className="h-5 w-5 text-violet-600 dark:text-violet-400" />,
                iconBg: 'bg-violet-50 dark:bg-violet-500/15',
              },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="group flex flex-col justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 transition-all hover:border-indigo-300 hover:bg-white dark:border-white/[0.07] dark:bg-white/[0.03] dark:hover:border-indigo-500/40 dark:hover:bg-white/[0.06]"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.iconBg}`}
                  >
                    {item.icon}
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-500" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {item.desc}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
