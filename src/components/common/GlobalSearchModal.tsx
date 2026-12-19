import { useEffect, useState } from 'react';
import { BookOpen, ClipboardList, GraduationCap, Loader2, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { dashboardService } from '@/services';
import { SearchResponse } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { Modal } from './UI';

export function GlobalSearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResponse | null>(null);
  const navigate = useNavigate();
  const { activePortal } = useAuth();

  useEffect(() => {
    if (!open) {
      setQuery('');
      setResults(null);
    }
  }, [open]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults(null);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await dashboardService.search(trimmed);
        if (!cancelled) setResults(data);
      } catch {
        if (!cancelled) setResults(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const portalPath = (path: string) => `/${activePortal}/${path}`;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Platformadan tezkor qidiruv"
      subtitle="Fanlar, topshiriqlar va kutubxona kitoblari bo'yicha qidiring (kamida 2 belgi)"
      maxWidth="max-w-2xl"
    >
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Masalan: Matematika, BSB, Python..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-10 pl-10 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          {loading && (
            <Loader2 className="absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 animate-spin text-indigo-500" />
          )}
        </div>

        {query.trim().length > 0 && query.trim().length < 2 && (
          <p className="text-xs text-slate-500">Kamida 2 ta belgi kiriting...</p>
        )}

        {results && (
          <div className="max-h-[55vh] space-y-5 overflow-y-auto pr-1">
            {Array.isArray(results.subjects) && results.subjects.length > 0 && (
              <div>
                <h4 className="mb-2 flex items-center gap-2 text-xs font-bold tracking-wider text-slate-400 uppercase">
                  <GraduationCap className="h-3.5 w-3.5" /> Fanlar
                </h4>
                <div className="space-y-1.5">
                  {results.subjects.map((subj, idx) => (
                    <button
                      key={subj.id ?? idx}
                      onClick={() => {
                        navigate(portalPath('schedule'));
                        onClose();
                      }}
                      className="flex w-full items-center justify-between rounded-xl border border-slate-100 px-3.5 py-2.5 text-left text-sm hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60"
                    >
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {subj.name || subj.title}
                      </span>
                      {subj.teacher && (
                        <span className="text-xs text-slate-500">{subj.teacher}</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {Array.isArray(results.assignments) && results.assignments.length > 0 && (
              <div>
                <h4 className="mb-2 flex items-center gap-2 text-xs font-bold tracking-wider text-slate-400 uppercase">
                  <ClipboardList className="h-3.5 w-3.5" /> Topshiriqlar
                </h4>
                <div className="space-y-1.5">
                  {results.assignments.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        navigate(portalPath('assignments'));
                        onClose();
                      }}
                      className="flex w-full items-center justify-between rounded-xl border border-slate-100 px-3.5 py-2.5 text-left text-sm hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60"
                    >
                      <div>
                        <p className="font-medium text-slate-800 dark:text-slate-200">
                          {item.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          {item.subject} • {item.kind_display}
                        </p>
                      </div>
                      <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                        {item.due_date}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {Array.isArray(results.books) && results.books.length > 0 && (
              <div>
                <h4 className="mb-2 flex items-center gap-2 text-xs font-bold tracking-wider text-slate-400 uppercase">
                  <BookOpen className="h-3.5 w-3.5" /> Kutubxona
                </h4>
                <div className="space-y-1.5">
                  {results.books.map((book) => (
                    <button
                      key={book.id}
                      onClick={() => {
                        navigate(portalPath('library'));
                        onClose();
                      }}
                      className="flex w-full items-center justify-between rounded-xl border border-slate-100 px-3.5 py-2.5 text-left text-sm hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60"
                    >
                      <div>
                        <p className="font-medium text-slate-800 dark:text-slate-200">
                          {book.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          {book.author || "Muallif ko'rsatilmagan"}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-indigo-600 dark:text-sky-400">
                        Ochish
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {!results.subjects?.length &&
              !results.assignments?.length &&
              !results.books?.length && (
                <p className="py-6 text-center text-sm text-slate-500">
                  "{query}" bo'yicha natija topilmadi.
                </p>
              )}
          </div>
        )}
      </div>
    </Modal>
  );
}
