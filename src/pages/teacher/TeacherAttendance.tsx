import { useEffect, useState } from 'react';
import { Calendar, Check, CheckSquare, Clock, UserX } from 'lucide-react';
import {
  Badge,
  Card,
  EmptyState,
  PageHeader,
  SkeletonCard,
  StatCard,
} from '@/components/common/UI';
import { getApiErrorMessage, teacherService } from '@/services';
import { Attendance } from '@/types';
import { formatDateUz } from '@/utils/format';

export function TeacherAttendance() {
  const [records, setRecords] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    teacherService
      .getAttendance()
      .then((data) => {
        if (mounted) setRecords(data);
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

  const presentCount = records.filter((r) => r.status === 'present').length;
  const lateCount = records.filter((r) => r.status === 'late').length;
  const absentCount = records.filter((r) => r.status === 'absent').length;

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        title="Davomat nazorati"
        subtitle="Guruh va fanlar kesimidagi davomat yozuvlari va holati"
        icon={<CheckSquare className="h-5 w-5" />}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Kelganlar"
          value={presentCount}
          icon={<Check className="h-5 w-5" />}
          accent="indigo"
        />
        <StatCard
          label="Kechikishlar"
          value={lateCount}
          icon={<Clock className="h-5 w-5" />}
          accent="amber"
        />
        <StatCard
          label="Qoldirilgan"
          value={absentCount}
          icon={<UserX className="h-5 w-5" />}
          accent="rose"
        />
      </div>

      {loading ? (
        <SkeletonCard rows={6} />
      ) : error ? (
        <EmptyState title="Davomatni yuklab bo'lmadi" description={error} />
      ) : records.length === 0 ? (
        <EmptyState
          title="Davomat yozuvlari topilmadi"
          description="Backend ushbu rol uchun davomat ma'lumotlarini qaytarmadi."
        />
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="divide-y divide-slate-100 dark:divide-white/[0.07]">
            {records.map((record) => (
              <div
                key={record.id}
                className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-slate-50/70 dark:hover:bg-white/[0.03]"
              >
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {record.subject}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                    <Calendar className="h-3.5 w-3.5 text-indigo-400" />
                    {formatDateUz(record.date)}
                  </p>
                </div>
                <Badge
                  variant={
                    record.status === 'present'
                      ? 'indigo'
                      : record.status === 'late'
                        ? 'amber'
                        : 'rose'
                  }
                >
                  {record.status === 'present' ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : record.status === 'late' ? (
                    <Clock className="h-3.5 w-3.5" />
                  ) : (
                    <UserX className="h-3.5 w-3.5" />
                  )}
                  {record.status_display}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
