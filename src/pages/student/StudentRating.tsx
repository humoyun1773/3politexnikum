import { useEffect, useState } from 'react';
import { Award, Crown, Globe, Medal, Star, Trophy, Users } from 'lucide-react';
import {
  Avatar,
  Badge,
  Card,
  EmptyState,
  PageHeader,
  SkeletonCard,
} from '@/components/common/UI';
import { useToast } from '@/context/ToastContext';
import { academicService, getApiErrorMessage } from '@/services';
import { RatingEntry, RatingResponse } from '@/types';

export function StudentRating() {
  const [scope, setScope] = useState<'all' | 'group'>('all');
  const [data, setData] = useState<RatingResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await academicService.getRating(scope);
        if (mounted) setData(res);
      } catch (err) {
        toast.error('Reytingni yuklashda xatolik', getApiErrorMessage(err));
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [scope, toast]);

  const list: RatingEntry[] = data?.top || data?.results || [];
  const myRank =
    typeof data?.my_rank === 'number'
      ? data.my_rank
      : typeof data?.my_rank === 'object' && data.my_rank
        ? data.my_rank.rank
        : null;

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        title="Talabalar reytingi"
        subtitle="O'rtacha baholar asosida TOP-20 talabalar va sizning o'rningiz"
        icon={<Trophy className="h-5 w-5" />}
        actions={
          <div className="flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
            <button
              onClick={() => setScope('all')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                scope === 'all'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              Umumiy (TOP 20)
            </button>
            <button
              onClick={() => setScope('group')}
              className={`inline-flex items-center gap-1 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                scope === 'group'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              <Users className="h-3.5 w-3.5" /> O'z guruhim
            </button>
          </div>
        }
      />

      {myRank !== null && (
        <Card className="border-indigo-200 bg-gradient-to-r from-indigo-600 to-sky-600 text-white">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20">
                <Award className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-white/80 uppercase">
                  Sizning joriy o'rningiz ({scope === 'group' ? 'Guruh ichida' : 'Umumiy'})
                </p>
                <p className="font-display text-2xl font-extrabold">#{myRank}-o'rin</p>
              </div>
            </div>
            {data?.my_score !== undefined && data?.my_score !== null && (
              <div className="rounded-2xl bg-white/15 px-4 py-2 text-right backdrop-blur-xs">
                <p className="text-[11px] text-white/80">O'rtacha ball</p>
                <p className="font-display text-xl font-bold">{data.my_score}</p>
              </div>
            )}
          </div>
        </Card>
      )}

      {loading ? (
        <SkeletonCard rows={6} />
      ) : list.length === 0 ? (
        <EmptyState
          title="Reyting ma'lumotlari mavjud emas"
          description="Baholar kiritilgandan so'ng reyting jadvali avtomatik shakllanadi."
        />
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {list.map((entry, idx) => {
              const rank = entry.rank ?? idx + 1;
              const score = entry.average_score ?? entry.avg_score ?? entry.score ?? 0;
              return (
                <div
                  key={entry.id ?? `${entry.full_name}-${idx}`}
                  className={`flex items-center justify-between gap-4 px-5 py-3.5 transition-colors ${
                    entry.is_me
                      ? 'bg-indigo-50/70 dark:bg-indigo-500/10'
                      : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-display text-sm font-bold ${
                        rank === 1
                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
                          : rank === 2
                            ? 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                            : rank === 3
                              ? 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300'
                              : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {rank === 1 ? (
                        <Crown className="h-4 w-4" />
                      ) : rank <= 3 ? (
                        <Medal className="h-4 w-4" />
                      ) : (
                        rank
                      )}
                    </div>
                    <Avatar src={entry.avatar} name={entry.full_name} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900 dark:text-white">
                        {entry.full_name}{' '}
                        {entry.is_me && <Badge variant="indigo">Siz</Badge>}
                      </p>
                      {entry.group && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {entry.group}
                        </p>
                      )}
                    </div>
                  </div>

                  <Badge variant={rank <= 3 ? 'emerald' : 'sky'}>
                    <Star className="h-3 w-3" /> {score} ball
                  </Badge>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
