import { useEffect, useState } from 'react';
import { Calendar, ClipboardList } from 'lucide-react';
import { Badge, Card, EmptyState, PageHeader, SkeletonCard } from '@/components/common/UI';
import { getApiErrorMessage, teacherService } from '@/services';
import { Assignment } from '@/types';

export function TeacherGrading() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    teacherService.getAssignments().then((data) => { if (mounted) setAssignments(data); }).catch((err) => { if (mounted) setError(getApiErrorMessage(err)); }).finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader title="Topshiriqlar va Baholash" subtitle="API orqali yuklangan topshiriqlar ro'yxati" icon={<ClipboardList className="h-5 w-5" />} />
      {loading ? <div className="grid gap-4 md:grid-cols-2"><SkeletonCard /><SkeletonCard /></div> : error ? <EmptyState title="Topshiriqlarni yuklab bo'lmadi" description={error} /> : assignments.length === 0 ? <EmptyState title="Topshiriqlar topilmadi" description="Backend ushbu rol uchun topshiriqlarni qaytarmadi." /> : <div className="grid gap-4 md:grid-cols-2">{assignments.map((item) => <Card key={item.id} className="space-y-4"><div className="flex items-start justify-between gap-3"><div><Badge variant="indigo"><ClipboardList className="h-3 w-3" />{item.kind_display}</Badge><h3 className="mt-3 font-display text-base font-bold text-slate-900 dark:text-white">{item.title}</h3><p className="mt-1 text-xs text-slate-500">{item.subject}</p></div><Badge variant={item.submitted ? 'emerald' : 'amber'}>{item.submitted ? 'Topshirilgan' : 'Kutilmoqda'}</Badge></div><p className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300"><Calendar className="h-3.5 w-3.5 text-slate-400" />Muddat: {item.due_date}</p></Card>)}</div>}
    </div>
  );
}
