import { useEffect, useState } from 'react';
import { Clock, GraduationCap, MapPin } from 'lucide-react';
import { Badge, Card, EmptyState, PageHeader, SkeletonCard } from '@/components/common/UI';
import { getApiErrorMessage, teacherService } from '@/services';
import { TeacherClassSummary } from '@/types';

export function TeacherClasses() {
  const [lessons, setLessons] = useState<TeacherClassSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    void teacherService
      .getClasses()
      .then((data) => {
        if (mounted) setLessons(data);
      })
      .catch((err) => {
        if (mounted) setError(getApiErrorMessage(err));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        title="Darslar va Guruhlar"
        subtitle="O'qituvchiga biriktirilgan dars jadvali va auditoriyalar"
        icon={<GraduationCap className="h-5 w-5" />}
      />
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : error ? (
        <EmptyState title="Jadvalni yuklab bo'lmadi" description={error} />
      ) : lessons.length === 0 ? (
        <EmptyState
          title="Darslar topilmadi"
          description="Backend ushbu o'qituvchi uchun jadval ma'lumotlarini qaytarmadi."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {lessons.map((lesson) => (
            <Card key={lesson.id} className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      {lesson.subject}
                    </h3>
                    <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                      {lesson.groupName}
                    </p>
                  </div>
                </div>
                <Badge variant="indigo">{lesson.weekdayName}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/50">
                <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  {lesson.weekdayName}
                </div>
                <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  {lesson.room || 'Xona belgilanmagan'}
                </div>
                <div className="col-span-2 font-semibold text-slate-700 dark:text-slate-200">
                  {lesson.timeRange}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
