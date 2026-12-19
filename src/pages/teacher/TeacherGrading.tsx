import { useEffect, useState } from 'react';
import { BookOpen, Calendar, CheckCircle2, ClipboardList, Clock } from 'lucide-react';
import { Badge, Card, EmptyState, PageHeader, SkeletonCard } from '@/components/common/UI';
import { getApiErrorMessage, teacherService } from '@/services';
import { Assignment } from '@/types';
import { formatDateUz, normalizeBool } from '@/utils/format';

export function TeacherGrading() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    teacherService
      .getAssignments()
      .then((data) => {
        if (mounted) setAssignments(data);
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
        title="Topshiriqlar va Baholash"
        subtitle="API orqali yuklangan topshiriqlar ro'yxati va muddatlar"
        icon={<ClipboardList className="h-5 w-5" />}
      />
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : error ? (
        <EmptyState title="Topshiriqlarni yuklab bo'lmadi" description={error} />
      ) : assignments.length === 0 ? (
        <EmptyState
          title="Topshiriqlar topilmadi"
          description="Backend ushbu rol uchun topshiriqlarni qaytarmadi."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {assignments.map((item) => {
            const done = normalizeBool(item.submitted);
            return (
              <Card key={item.id} className="flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Badge variant="indigo">
                      <ClipboardList className="h-3 w-3" />
                      {item.kind_display}
                    </Badge>
                    <h3 className="mt-3 font-display text-base font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                      <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
                      {item.subject}
                    </p>
                  </div>
                  <Badge variant={done ? 'sky' : 'amber'}>
                    {done ? (
                      <>
                        <CheckCircle2 className="h-3 w-3" /> Topshirilgan
                      </>
                    ) : (
                      <>
                        <Clock className="h-3 w-3" /> Kutilmoqda
                      </>
                    )}
                  </Badge>
                </div>
                <p className="flex items-center gap-1.5 border-t border-slate-100 pt-3 text-xs font-medium text-slate-500 dark:border-white/[0.07]">
                  <Calendar className="h-3.5 w-3.5 text-indigo-400" />
                  Muddat: {formatDateUz(item.due_date)}
                </p>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
