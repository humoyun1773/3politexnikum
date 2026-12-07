import { useEffect, useState } from 'react';
import { FileCode2, RefreshCw } from 'lucide-react';
import { Badge, Card, EmptyState, PageHeader, SkeletonCard } from '@/components/common/UI';
import { useToast } from '@/context/ToastContext';
import { adminService, getApiErrorMessage } from '@/services';
import { OpenApiSummary } from '@/types';

const METHOD_VARIANT: Record<string, 'emerald' | 'sky' | 'amber' | 'rose' | 'indigo'> = {
  GET: 'sky',
  POST: 'emerald',
  PATCH: 'amber',
  PUT: 'indigo',
  DELETE: 'rose',
};

export function AdminApiHealth() {
  const [schema, setSchema] = useState<OpenApiSummary | null>(null);
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const data = await adminService.getApiSchemaSummary();
      setSchema(data);
    } catch (err) {
      toast.error('API sxemasini yuklashda xatolik', getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredPaths =
    schema?.paths.filter((p) =>
      selectedTag === 'all' ? true : p.tag === selectedTag
    ) || [];

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        title="API & OpenAPI Schema Explorer"
        subtitle={
          schema
            ? `${schema.title} v${schema.version} • ${schema.endpointCount} ta endpoint`
            : "GET /api/schema/?format=json orqali jonli tizim hujjati"
        }
        actions={
          <button
            onClick={() => void load()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Yangilash
          </button>
        }
      />

      {schema && (
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setSelectedTag('all')}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
              selectedTag === 'all'
                ? 'bg-violet-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            Barchasi ({schema.endpointCount})
          </button>
          {schema.tags.map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                selectedTag === tag
                  ? 'bg-violet-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <SkeletonCard rows={6} />
      ) : !filteredPaths.length ? (
        <EmptyState
          title="Endpointlar topilmadi"
          description="OpenAPI sxemasini yuklash uchun tizimga kirgan bo'lishingiz kerak."
        />
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredPaths.map((ep, idx) => (
              <div
                key={`${ep.method}-${ep.path}-${idx}`}
                className="flex flex-col justify-between gap-2 px-5 py-3 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3">
                  <Badge variant={METHOD_VARIANT[ep.method] || 'neutral'}>
                    {ep.method}
                  </Badge>
                  <code className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {ep.path}
                  </code>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <FileCode2 className="hidden h-3.5 w-3.5 sm:block" />
                  <span>{ep.summary}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
