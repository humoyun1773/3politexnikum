import { useEffect, useState } from 'react';
import { Calendar, Check, CheckSquare, Clock, UserX } from 'lucide-react';
import { Badge, Card, EmptyState, PageHeader, SkeletonCard } from '@/components/common/UI';
import { getApiErrorMessage, teacherService } from '@/services';
import { Attendance } from '@/types';

export function TeacherAttendance() {
  const [records, setRecords] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    teacherService.getAttendance().then((data) => { if (mounted) setRecords(data); }).catch((err) => { if (mounted) setError(getApiErrorMessage(err)); }).finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader title="Davomat nazorati" subtitle="API orqali yuklangan davomat yozuvlari" icon={<CheckSquare className="h-5 w-5" />} />
      {loading ? <SkeletonCard rows={6} /> : error ? <EmptyState title="Davomatni yuklab bo'lmadi" description={error} /> : records.length === 0 ? <EmptyState title="Davomat yozuvlari topilmadi" description="Backend ushbu rol uchun davomat ma'lumotlarini qaytarmadi." /> : <Card className="overflow-hidden p-0"><div className="divide-y divide-slate-100 dark:divide-slate-800">{records.map((record) => <div key={record.id} className="flex items-center justify-between gap-4 px-5 py-4"><div><p className="font-semibold text-slate-900 dark:text-white">{record.subject}</p><p className="flex items-center gap-1 text-xs text-slate-500"><Calendar className="h-3 w-3" />{record.date}</p></div><Badge variant={record.status === 'present' ? 'emerald' : record.status === 'late' ? 'amber' : 'rose'}>{record.status === 'present' ? <Check className="h-3.5 w-3.5" /> : record.status === 'late' ? <Clock className="h-3.5 w-3.5" /> : <UserX className="h-3.5 w-3.5" />}{record.status_display}</Badge></div>)}</div></Card>}
    </div>
  );
}
