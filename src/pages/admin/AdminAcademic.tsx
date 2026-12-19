import { useEffect, useState } from 'react';
import { Compass, GraduationCap, TrendingUp, Users } from 'lucide-react';
import { Badge, Card, EmptyState, PageHeader, SkeletonCard } from '@/components/common/UI';
import { adminService, getApiErrorMessage } from '@/services';
import { AdminGroupRecord } from '@/types';

export function AdminAcademic() {
  const [groups, setGroups] = useState<AdminGroupRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    void adminService
      .getGroups()
      .then((data) => {
        if (mounted) setGroups(data);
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
        title="Guruhlar va Yo'nalishlar"
        subtitle="O'quv guruhlari, yo'nalishlar va ko'rsatkichlar"
        icon={<Compass className="h-5 w-5" />}
      />

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <SkeletonCard rows={3} />
          <SkeletonCard rows={3} />
        </div>
      ) : error ? (
        <EmptyState title="Guruhlarni yuklab bo'lmadi" description={error} />
      ) : groups.length === 0 ? (
        <EmptyState
          title="Guruhlar topilmadi"
          description="Backend bo'sh guruhlar ro'yxatini qaytardi."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {groups.map((g) => (
            <Card key={g.id} className="space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
                    <Compass className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      {g.name}
                    </h3>
                    <p className="text-xs text-slate-500">{g.direction}</p>
                  </div>
                </div>
                <Badge variant="indigo">{g.course}-kurs</Badge>
              </div>

              <div className="grid grid-cols-3 gap-3 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/50">
                <div>
                  <p className="flex items-center gap-1 text-slate-400">
                    <Users className="h-3.5 w-3.5" /> Talabalar
                  </p>
                  <p className="mt-1 font-bold text-slate-900 dark:text-white">
                    {g.studentsCount ?? 0} nafar
                  </p>
                </div>
                <div>
                  <p className="flex items-center gap-1 text-slate-400">
                    <TrendingUp className="h-3.5 w-3.5" /> O'rtacha
                  </p>
                  <p className="mt-1 font-bold text-sky-600 dark:text-sky-400">
                    {g.avgGrade ?? '—'}
                  </p>
                </div>
                <div>
                  <p className="flex items-center gap-1 text-slate-400">
                    <GraduationCap className="h-3.5 w-3.5" /> Davomat
                  </p>
                  <p className="mt-1 font-bold text-indigo-600">
                    {g.attendancePercent ?? '—'}%
                  </p>
                </div>
              </div>

              {g.curator && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Kurator:{' '}
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {g.curator}
                  </span>
                </p>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
