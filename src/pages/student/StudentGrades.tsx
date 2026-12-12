import { useEffect, useMemo, useState } from 'react';
import { Award, BarChart3, BookOpen, Calendar, CheckCircle2, Filter, Star } from 'lucide-react';
import {
  Badge,
  Card,
  EmptyState,
  PageHeader,
  SkeletonCard,
  StatCard,
} from '@/components/common/UI';
import { useToast } from '@/context/ToastContext';
import { academicService, getApiErrorMessage } from '@/services';
import { Grade } from '@/types';
import { formatDateUz } from '@/utils/format';

export function StudentGrades() {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      try {
        const data = await academicService.getGrades();
        if (mounted) setGrades(data);
      } catch (err) {
        toast.error('Baholarni yuklashda xatolik', getApiErrorMessage(err));
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [toast]);

  const subjects = useMemo(
    () => Array.from(new Set(grades.map((g) => g.subject))).sort(),
    [grades]
  );

  const filtered = useMemo(
    () =>
      subjectFilter === 'all'
        ? grades
        : grades.filter((g) => g.subject === subjectFilter),
    [grades, subjectFilter]
  );

  const average = useMemo(() => {
    if (!filtered.length) return 0;
    const sum = filtered.reduce((acc, g) => acc + g.score, 0);
    return Number((sum / filtered.length).toFixed(2));
  }, [filtered]);

  const fiveCount = filtered.filter((g) => g.score === 5).length;

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        title="Baholar va O'zlashtirish"
        subtitle="Barcha fanlardan olingan baholar va o'rtacha ball tahlili"
        icon={<BarChart3 className="h-5 w-5" />}
        actions={
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900">
            <Filter className="h-4 w-4 text-slate-400" />
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="bg-transparent text-sm font-medium outline-none dark:text-white"
            >
              <option value="all">Barcha fanlar</option>
              {subjects.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="O'rtacha baho"
          value={average || '—'}
          hint={`${filtered.length} ta baho asosida`}
          icon={<BarChart3 className="h-5 w-5" />}
          accent="indigo"
        />
        <StatCard
          label="A'lo baholar (5)"
          value={fiveCount}
          hint="Eng yuqori natijalar"
          icon={<Award className="h-5 w-5" />}
          accent="emerald"
        />
        <StatCard
          label="Fanlar soni"
          value={subjects.length}
          hint="Baholangan fanlar"
          icon={<Filter className="h-5 w-5" />}
          accent="sky"
        />
      </div>

      {loading ? (
        <SkeletonCard rows={5} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Baholar topilmadi"
          description="Hozircha bu fan bo'yicha baholar kiritilmagan."
        />
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold tracking-wider text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpen className="h-3.5 w-3.5" /> Fan nomi
                    </span>
                  </th>
                  <th className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" /> Sana
                    </span>
                  </th>
                  <th className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Holat
                    </span>
                  </th>
                  <th className="px-5 py-3.5 text-right">
                    <span className="inline-flex items-center gap-1.5">
                      <Star className="h-3.5 w-3.5" /> Baho
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((g) => (
                  <tr
                    key={g.id}
                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">
                      {g.subject}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">
                      {formatDateUz(g.date)}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge
                        variant={
                          g.score === 5
                            ? 'emerald'
                            : g.score === 4
                              ? 'sky'
                              : g.score === 3
                                ? 'amber'
                                : 'rose'
                        }
                      >
                        {g.score === 5
                          ? "A'lo"
                          : g.score === 4
                            ? 'Yaxshi'
                            : g.score === 3
                              ? 'Qoniqarli'
                              : 'Qoniqarsiz'}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 font-display font-bold text-slate-900 dark:bg-slate-800 dark:text-white">
                        {g.score}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
