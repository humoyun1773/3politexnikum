import { useEffect, useState } from 'react';
import { BookOpen, Calendar, CalendarDays, CheckCircle2, Clock, ListChecks, PieChart, UserCheck, UserX } from 'lucide-react';
import {
  Badge,
  Card,
  EmptyState,
  PageHeader,
  SkeletonCard,
  StatCard,
} from '@/components/common/UI';
import { useToast } from '@/context/ToastContext';
import { attendanceService, getApiErrorMessage } from '@/services';
import {
  Attendance,
  AttendanceBySubjectItem,
  AttendanceSummary,
} from '@/types';
import { formatDateUz } from '@/utils/format';

export function StudentAttendance() {
  const [records, setRecords] = useState<Attendance[]>([]);
  const [summary, setSummary] = useState<AttendanceSummary | null>(null);
  const [bySubject, setBySubject] = useState<AttendanceBySubjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const [listRes, sumRes, subjRes] = await Promise.allSettled([
          attendanceService.getAttendance(),
          attendanceService.getSummary(),
          attendanceService.getBySubject(),
        ]);
        if (!mounted) return;
        if (listRes.status === 'fulfilled') setRecords(listRes.value);
        if (sumRes.status === 'fulfilled') setSummary(sumRes.value);
        if (subjRes.status === 'fulfilled') setBySubject(subjRes.value);
      } catch (err) {
        toast.error('Davomatni yuklashda xatolik', getApiErrorMessage(err));
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [toast]);

  const pct = summary?.percentage ?? summary?.attendance_percent ?? 0;

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        title="Davomat tahlili"
        subtitle="Umumiy qatnashish foizi, fanlar kesimidagi ko'rsatkichlar va kunlik qaydlar"
        icon={<UserCheck className="h-5 w-5" />}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Umumiy foiz"
          value={`${pct}%`}
          icon={<CalendarDays className="h-5 w-5" />}
          accent="indigo"
        />
        <StatCard
          label="Kelgan darslar"
          value={summary?.present ?? records.filter((r) => r.status === 'present').length}
          icon={<CheckCircle2 className="h-5 w-5" />}
          accent="emerald"
        />
        <StatCard
          label="Qoldirilgan"
          value={summary?.absent ?? records.filter((r) => r.status === 'absent').length}
          icon={<UserX className="h-5 w-5" />}
          accent="rose"
        />
        <StatCard
          label="Kechikishlar"
          value={summary?.late ?? records.filter((r) => r.status === 'late').length}
          icon={<Clock className="h-5 w-5" />}
          accent="amber"
        />
      </div>

      {loading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <SkeletonCard rows={4} />
          <SkeletonCard rows={4} />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* By Subject */}
          <Card>
            <h3 className="mb-4 flex items-center gap-2 font-display text-base font-bold">
              <PieChart className="h-4 w-4 text-indigo-500" />
              Fanlar kesimida davomat
            </h3>
            {bySubject.length === 0 ? (
              <EmptyState
                title="Ma'lumot yetarli emas"
                description="Fanlar bo'yicha davomat statistikasi hali shakllanmagan."
              />
            ) : (
              <div className="space-y-4">
                {bySubject.map((item, idx) => (
                  <div key={item.subject_id ?? idx} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200">
                        <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
                        {item.subject}
                      </span>
                      <span className="font-bold text-indigo-600 dark:text-indigo-400">
                        {Math.round(item.percentage ?? 0)}%
                      </span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all"
                        style={{ width: `${Math.min(100, Math.max(0, item.percentage ?? 0))}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-500">
                      Keldi: {item.present} • Qoldirdi: {item.absent} • Kechikdi: {item.late}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Chronological log */}
          <Card>
            <h3 className="mb-4 flex items-center gap-2 font-display text-base font-bold">
              <ListChecks className="h-4 w-4 text-emerald-500" />
              So'nggi davomat yozuvlari
            </h3>
            {records.length === 0 ? (
              <EmptyState
                title="Yozuvlar mavjud emas"
                description="Hozircha davomat qaydlari kiritilmagan."
              />
            ) : (
              <div className="max-h-[420px] space-y-2.5 overflow-y-auto pr-1">
                {records.map((rec) => (
                  <div
                    key={rec.id}
                    className="flex items-center justify-between rounded-xl border border-slate-100 px-3.5 py-2.5 dark:border-slate-800"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {rec.subject}
                      </p>
                      <p className="flex items-center gap-1.5 text-xs text-slate-500">
                        <Calendar className="h-3 w-3" />
                        {formatDateUz(rec.date)}
                      </p>
                    </div>
                    <Badge
                      variant={
                        rec.status === 'present'
                          ? 'emerald'
                          : rec.status === 'late'
                            ? 'amber'
                            : 'rose'
                      }
                    >
                      {rec.status_display}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
