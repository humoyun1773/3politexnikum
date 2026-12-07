import { useState } from 'react';
import { Award, CheckCircle2, MessageSquare } from 'lucide-react';
import { Badge, Card, Modal, PageHeader } from '@/components/common/UI';
import { useToast } from '@/context/ToastContext';
import { TeacherSubmissionReview } from '@/types';

const INITIAL_SUBMISSIONS: TeacherSubmissionReview[] = [
  {
    id: 101,
    studentName: 'Azizbek Karimov',
    groupName: 'AT-21',
    assignmentTitle: 'BSB-1: React komponentlar arxitekturasi',
    subject: 'React & TypeScript',
    submittedAt: 'Bugun, 14:20',
    status: 'pending',
    score: null,
    comment: 'Barcha komponentlar TypeScript interface bilan yozildi.',
  },
  {
    id: 102,
    studentName: 'Madina Toshmatova',
    groupName: 'AT-21',
    assignmentTitle: 'Amaliy ish #4: SQL Join so‘rovlari',
    subject: "Ma'lumotlar bazasi",
    submittedAt: 'Kecha, 18:05',
    status: 'graded',
    score: 5,
    comment: 'PDF hisobot ilova qilindi.',
  },
  {
    id: 103,
    studentName: 'Sardorbek Alimov',
    groupName: 'DI-19',
    assignmentTitle: 'Nazorat ishi #2: REST API integratsiyasi',
    subject: 'Web dasturlash asoslari',
    submittedAt: 'Kecha, 23:40',
    status: 'late',
    score: null,
    comment: 'Kechikib bo‘lsa ham zip arxivni yukladim.',
  },
];

export function TeacherGrading() {
  const [items, setItems] = useState<TeacherSubmissionReview[]>(INITIAL_SUBMISSIONS);
  const [selected, setSelected] = useState<TeacherSubmissionReview | null>(null);
  const [score, setScore] = useState<number>(5);
  const [feedback, setFeedback] = useState('');
  const toast = useToast();

  const openReview = (item: TeacherSubmissionReview) => {
    setSelected(item);
    setScore(item.score ?? 5);
    setFeedback('');
  };

  const handleGrade = () => {
    if (!selected) return;
    setItems((prev) =>
      prev.map((i) =>
        i.id === selected.id ? { ...i, status: 'graded', score } : i
      )
    );
    toast.success(`${selected.studentName} baholandi (${score} ball)`);
    setSelected(null);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        title="Topshiriqlar va Baholash"
        subtitle="Talabalar yuborgan ishlarni ko'rib chiqish va ball qo'yish"
      />

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((item) => (
          <Card key={item.id} className="flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <Badge variant="sky">{item.groupName}</Badge>
                <Badge
                  variant={
                    item.status === 'graded'
                      ? 'emerald'
                      : item.status === 'late'
                        ? 'rose'
                        : 'amber'
                  }
                >
                  {item.status === 'graded'
                    ? `Baholangan: ${item.score}`
                    : item.status === 'late'
                      ? 'Kechikkan'
                      : 'Tekshirilmagan'}
                </Badge>
              </div>
              <h3 className="mt-3 font-display text-base font-bold text-slate-900 dark:text-white">
                {item.assignmentTitle}
              </h3>
              <p className="mt-1 text-xs font-medium text-slate-500">
                Talaba: {item.studentName} • {item.subject} • {item.submittedAt}
              </p>
              {item.comment && (
                <p className="mt-3 flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
                  <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span>{item.comment}</span>
                </p>
              )}
            </div>

            <div className="flex justify-end border-t border-slate-100 pt-3 dark:border-slate-800">
              <button
                onClick={() => openReview(item)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Award className="h-3.5 w-3.5" />
                {item.status === 'graded' ? "Bahoni o'zgartirish" : 'Baholash'}
              </button>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.assignmentTitle || 'Baholash'}
        subtitle={selected ? `${selected.studentName} (${selected.groupName})` : undefined}
      >
        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Baho tanlang (1–5)
            </label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setScore(n)}
                  className={`flex h-11 w-11 items-center justify-center rounded-xl font-display text-base font-bold transition-all ${
                    score === n
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              O'qituvchi izohi
            </label>
            <textarea
              rows={3}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Talaba ishiga izoh qoldiring..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              onClick={() => setSelected(null)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
            >
              Bekor qilish
            </button>
            <button
              onClick={handleGrade}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <CheckCircle2 className="h-4 w-4" />
              Bahoni tasdiqlash
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
