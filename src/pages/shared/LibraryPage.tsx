import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Download, Eye, FileText, Film, Music, Search, User } from 'lucide-react';
import { MediaPreviewModal } from '@/components/common/MediaComponents';
import { Badge, Card, EmptyState, PageHeader, SkeletonCard } from '@/components/common/UI';
import { useToast } from '@/context/ToastContext';
import { getApiErrorMessage, libraryService } from '@/services';
import { Book } from '@/types';
import {
  downloadMediaFile,
  getFileExtension,
  getMediaKind,
  resolveMediaUrl,
} from '@/utils/media';

export function LibraryPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [query, setQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState<'all' | 'pdf' | 'doc' | 'epub'>('all');
  const [loading, setLoading] = useState(true);
  const [previewBook, setPreviewBook] = useState<Book | null>(null);
  const toast = useToast();

  useEffect(() => {
    let mounted = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await libraryService.getBooks(query);
        if (mounted) setBooks(data);
      } catch (err) {
        if (mounted) {
          toast.error('Kutubxonani yuklashda xatolik', getApiErrorMessage(err));
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }, 280);

    return () => {
      mounted = false;
      clearTimeout(timer);
    };
  }, [query, toast]);

  const filteredBooks = useMemo(() => {
    if (formatFilter === 'all') return books;
    return books.filter((b) => {
      const ext = getFileExtension(b.file);
      if (formatFilter === 'pdf') return ext === 'pdf';
      if (formatFilter === 'doc') return ext === 'doc' || ext === 'docx';
      if (formatFilter === 'epub') return ext === 'epub';
      return true;
    });
  }, [books, formatFilter]);

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        title="Elektron kutubxona & Media"
        subtitle="O'quv qo'llanmalar, darsliklar va elektron resurslarni ko'ring yoki yuklab oling"
        icon={<BookOpen className="h-5 w-5" />}
        actions={
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
            <div className="flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
              {[
                { id: 'all', label: 'Barchasi' },
                { id: 'pdf', label: 'PDF' },
                { id: 'doc', label: 'DOC' },
                { id: 'epub', label: 'EPUB' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setFormatFilter(tab.id as 'all' | 'pdf' | 'doc' | 'epub')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                    formatFilter === tab.id
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:rounded-lg hover:bg-indigo-50/80 hover:text-indigo-700 dark:text-slate-400 dark:hover:bg-indigo-500/[0.10] dark:hover:text-indigo-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Kitob nomi yoki muallif..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-4 pl-10 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>
        }
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SkeletonCard rows={3} />
          <SkeletonCard rows={3} />
          <SkeletonCard rows={3} />
        </div>
      ) : filteredBooks.length === 0 ? (
        <EmptyState
          title="Kitoblar topilmadi"
          description="Qidiruv so'rovi yoki format filtrini o'zgartirib ko'ring."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredBooks.map((book) => {
            const ext = getFileExtension(book.file).toUpperCase() || 'PDF';
            const url = resolveMediaUrl(book.file);
            const kind = getMediaKind(book.file);
            return (
              <Card key={book.id} className="flex flex-col justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/15 to-sky-500/15 text-indigo-600 dark:text-indigo-400">
                    {kind === 'video' ? (
                      <Film className="h-6 w-6" />
                    ) : kind === 'audio' ? (
                      <Music className="h-6 w-6" />
                    ) : (
                      <BookOpen className="h-6 w-6" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="sky">{ext}</Badge>
                      <FileText className="h-4 w-4 text-slate-300 dark:text-slate-600" />
                    </div>
                    <h3 className="mt-2 line-clamp-2 font-display text-base font-bold text-slate-900 dark:text-white">
                      {book.title}
                    </h3>
                    <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-slate-500 dark:text-slate-400">
                      <User className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">{book.author || "Muallif ko'rsatilmagan"}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <button
                    onClick={() => setPreviewBook(book)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300 dark:hover:bg-indigo-500/25"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Ko'rish
                  </button>
                  {url && (
                    <button
                      type="button"
                      onClick={() => void downloadMediaFile(url, `${book.title}.${ext.toLowerCase()}`)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Yuklab olish
                    </button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <MediaPreviewModal
        open={Boolean(previewBook)}
        onClose={() => setPreviewBook(null)}
        fileUrl={previewBook?.file || null}
        title={previewBook?.title || 'Kitob'}
      />
    </div>
  );
}
