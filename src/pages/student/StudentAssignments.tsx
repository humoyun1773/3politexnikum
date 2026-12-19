import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileCheck2,
  FileUp,
  HelpCircle,
  Eye,
  Layers,
  Loader2,
  Send,
  X,
  Wrench,
} from 'lucide-react';
import { FileDropzone, MediaPreviewModal } from '@/components/common/MediaComponents';
import {
  Badge,
  Card,
  EmptyState,
  Modal,
  PageHeader,
  SkeletonCard,
} from '@/components/common/UI';
import { useToast } from '@/context/ToastContext';
import { assignmentsService, getApiErrorMessage } from '@/services';
import { Assignment, AssignmentKind, Submission } from '@/types';
import { formatDateTimeUz, formatDateUz, normalizeBool } from '@/utils/format';

const KIND_LABELS: Record<AssignmentKind | 'all', string> = {
  all: 'Barchasi',
  control: 'Nazorat ishi',
  practice: 'Amaliy ish',
  test: 'Test',
  bsb: 'BSB',
};

export function StudentAssignments() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [filterKind, setFilterKind] = useState<AssignmentKind | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const [activeAssignment, setActiveAssignment] = useState<Assignment | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lastSubmission, setLastSubmission] = useState<Submission | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const toast = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await assignmentsService.getAssignments();
      setAssignments(data);
    } catch (err) {
      toast.error('Topshiriqlarni yuklashda xatolik', getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const openSubmitModal = (item: Assignment) => {
    setActiveAssignment(item);
    setFile(null);
    setComment('');
    setLastSubmission(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAssignment) return;
    if (!file && !comment.trim()) {
      toast.error('Kamida fayl yoki izoh yuborilishi shart');
      return;
    }

    setSubmitting(true);
    try {
      const res = await assignmentsService.submitAssignment(activeAssignment.id, {
        file,
        comment,
      });
      setLastSubmission(res);
      toast.success('Topshiriq muvaffaqiyatli yuborildi!');
      await load();
    } catch (err) {
      toast.error('Yuborishda xatolik', getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const filtered =
    filterKind === 'all'
      ? assignments
      : assignments.filter((a) => a.kind === filterKind);

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        title="Topshiriqlar va Nazorat ishlari"
        subtitle="Amaliy ishlar, testlar va BSB topshiriqlarini fayl yoki izoh bilan topshiring"
        icon={<ClipboardList className="h-5 w-5" />}
        actions={
          <div className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
            {(['all', 'practice', 'control', 'test', 'bsb'] as const).map((k) => {
              const Icon =
                k === 'all'
                  ? Layers
                  : k === 'practice'
                    ? Wrench
                    : k === 'control'
                      ? FileCheck2
                      : k === 'test'
                        ? HelpCircle
                        : Award;
              return (
                <button
                  key={k}
                  onClick={() => setFilterKind(k)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    filterKind === k
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {KIND_LABELS[k]}
                </button>
              );
            })}
          </div>
        }
      />

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <SkeletonCard rows={3} />
          <SkeletonCard rows={3} />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Topshiriqlar topilmadi"
          description="Tanlangan tur bo'yicha hozircha topshiriqlar mavjud emas."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((item) => {
            const isSubmitted = normalizeBool(item.submitted);
            return (
              <Card key={item.id} className="flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="indigo">{item.kind_display}</Badge>
                    <Badge variant={isSubmitted ? 'emerald' : 'amber'}>
                      {isSubmitted ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" /> Topshirilgan
                        </>
                      ) : (
                        <>
                          <Clock className="h-3 w-3" /> {item.days_left} kun qoldi
                        </>
                      )}
                    </Badge>
                  </div>

                  <h3 className="mt-3 flex items-start gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
                    <ClipboardList className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
                    <span>{item.title}</span>
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
                      {item.subject}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      {formatDateUz(item.due_date)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                  <span className="text-xs text-slate-400">ID #{item.id}</span>
                  <button
                    onClick={() => openSubmitModal(item)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
                  >
                    <FileUp className="h-3.5 w-3.5" />
                    {isSubmitted ? 'Qayta yuborish / Tahrirlash' : 'Topshiriqni yuborish'}
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(activeAssignment)}
        onClose={() => setActiveAssignment(null)}
        title={activeAssignment?.title || 'Topshiriqni yuborish'}
        subtitle={
          activeAssignment
            ? `${activeAssignment.subject} • Muddat: ${formatDateUz(activeAssignment.due_date)}`
            : undefined
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FileDropzone file={file} onFileSelect={setFile} />

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Izoh (ixtiyoriy, agar fayl yuklanmasa majburiy)
            </label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="O'qituvchi uchun izoh yoki javob matnini yozing..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          {lastSubmission && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
              <p className="font-bold">
                Yuborildi ({formatDateTimeUz(lastSubmission.submitted_at)})
              </p>
              {lastSubmission.score !== null && (
                <p className="mt-1">Baho: {lastSubmission.score}</p>
              )}
              {lastSubmission.teacher_comment && (
                <p className="mt-1">O'qituvchi izohi: {lastSubmission.teacher_comment}</p>
              )}
              {lastSubmission.file && (
                <button
                  type="button"
                  onClick={() => setPreviewUrl(lastSubmission.file || null)}
                  className="mt-2 inline-flex items-center gap-1.5 font-semibold underline"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Yuklangan faylni ko'rish
                </button>
              )}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setActiveAssignment(null)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              <X className="h-4 w-4" />
              Bekor qilish
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Yuborish
            </button>
          </div>
        </form>
      </Modal>

      <MediaPreviewModal
        open={Boolean(previewUrl)}
        onClose={() => setPreviewUrl(null)}
        fileUrl={previewUrl}
        title="Yuborilgan fayl"
      />
    </div>
  );
}
