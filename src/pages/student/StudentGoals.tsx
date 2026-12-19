import React, { useCallback, useEffect, useState } from 'react';
import { Calendar, Check, Loader2, Plus, Target, Trash2 } from 'lucide-react';
import { Card, EmptyState, PageHeader, SkeletonCard } from '@/components/common/UI';
import { useToast } from '@/context/ToastContext';
import { academicService, getApiErrorMessage } from '@/services';
import { Goal } from '@/types';
import { formatDateUz } from '@/utils/format';

export function StudentGoals() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [creating, setCreating] = useState(false);
  const toast = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await academicService.getGoals();
      setGoals(data);
    } catch (err) {
      toast.error('Maqsadlarni yuklashda xatolik', getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setCreating(true);
    try {
      const created = await academicService.createGoal({
        title: title.trim(),
        is_done: false,
      });
      setGoals((prev) => [created, ...prev]);
      setTitle('');
      toast.success("Yangi maqsad qo'shildi");
    } catch (err) {
      toast.error("Qo'shishda xatolik", getApiErrorMessage(err));
    } finally {
      setCreating(false);
    }
  };

  const toggleGoal = async (goal: Goal) => {
    try {
      const updated = await academicService.patchGoal(goal.id, {
        is_done: !goal.is_done,
      });
      setGoals((prev) => prev.map((g) => (g.id === goal.id ? updated : g)));
    } catch (err) {
      toast.error('Yangilashda xatolik', getApiErrorMessage(err));
    }
  };

  const deleteGoal = async (id: number) => {
    try {
      await academicService.deleteGoal(id);
      setGoals((prev) => prev.filter((g) => g.id !== id));
      toast.info("Maqsad o'chirildi");
    } catch (err) {
      toast.error("O'chirishda xatolik", getApiErrorMessage(err));
    }
  };

  const doneCount = goals.filter((g) => g.is_done).length;
  const pct = goals.length ? Math.round((doneCount / goals.length) * 100) : 0;

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        title="Shaxsiy o'quv maqsadlar"
        subtitle="Semestr davomidagi shaxsiy rejalaringizni kuzatib boring"
        icon={<Target className="h-5 w-5" />}
      />

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
              <Target className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Bajarilish ko'rsatkichi: {pct}%
              </p>
              <p className="text-xs text-slate-500">
                {doneCount} / {goals.length} ta maqsad bajarildi
              </p>
            </div>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 sm:w-64 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-blue-500 to-sky-400 transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <form onSubmit={handleCreate} className="mt-5 flex gap-2.5">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
            placeholder="Masalan: Matematika BSB dan 5 baho olish..."
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800"
          />
          <button
            type="submit"
            disabled={creating || !title.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {creating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            Qo'shish
          </button>
        </form>
      </Card>

      {loading ? (
        <SkeletonCard rows={4} />
      ) : goals.length === 0 ? (
        <EmptyState
          title="Hozircha maqsadlar yo'q"
          description="Birinchi shaxsiy o'quv maqsadingizni yuqoridagi maydon orqali yarating."
        />
      ) : (
        <div className="space-y-2.5">
          {goals.map((goal) => (
            <Card
              key={goal.id}
              className="flex items-center justify-between gap-4 py-3.5"
            >
              <button
                onClick={() => toggleGoal(goal)}
                className="flex min-w-0 flex-1 items-center gap-3.5 text-left"
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                    goal.is_done
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-300 dark:border-slate-600'
                  }`}
                >
                  {goal.is_done && <Check className="h-3.5 w-3.5" />}
                </span>
                <div className="min-w-0">
                  <p
                    className={`truncate text-sm font-semibold ${
                      goal.is_done
                        ? 'text-slate-400 line-through'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {goal.title}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-400">
                    <Calendar className="h-3 w-3" />
                    {formatDateUz(goal.created_at)}
                  </p>
                </div>
              </button>
              <button
                onClick={() => deleteGoal(goal.id)}
                className="rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
