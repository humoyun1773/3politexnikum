import { useEffect, useState } from 'react';
import { Clock, Globe, Layers, Megaphone, User, Users } from 'lucide-react';
import { Badge, Card, EmptyState, PageHeader, SkeletonCard } from '@/components/common/UI';
import { useToast } from '@/context/ToastContext';
import { communicationService, getApiErrorMessage } from '@/services';
import { Announcement } from '@/types';
import { formatDateTimeUz } from '@/utils/format';

export function AnnouncementsPage() {
  const [items, setItems] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'group' | 'global'>('all');
  const toast = useToast();

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const data = await communicationService.getAnnouncements();
        if (mounted) setItems(data);
      } catch (err) {
        toast.error("E'lonlarni yuklashda xatolik", getApiErrorMessage(err));
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [toast]);

  const filtered = items.filter((a) => {
    if (filter === 'group') return Boolean(a.group);
    if (filter === 'global') return !a.group;
    return true;
  });

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        title="E'lonlar taxtasi"
        subtitle="Umumiy muassasa va guruhga oid barcha muhim xabarlar"
        icon={<Megaphone className="h-5 w-5" />}
        actions={
          <div className="flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
            {[
              { id: 'all', label: 'Barchasi', icon: <Layers className="h-3.5 w-3.5" /> },
              { id: 'global', label: 'Umumiy', icon: <Globe className="h-3.5 w-3.5" /> },
              { id: 'group', label: 'Guruh', icon: <Users className="h-3.5 w-3.5" /> },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id as 'all' | 'group' | 'global')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  filter === tab.id
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:rounded-lg hover:bg-indigo-50/80 hover:text-indigo-700 dark:text-slate-400 dark:hover:bg-indigo-500/[0.10] dark:hover:text-indigo-200'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        }
      />

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <SkeletonCard rows={4} />
          <SkeletonCard rows={4} />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="E'lonlar topilmadi"
          description="Hozircha tanlangan filtr bo'yicha yangi e'lonlar mavjud emas."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((item) => (
            <Card key={item.id} className="flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={item.group ? 'indigo' : 'emerald'}>
                    {item.group ? (
                      <>
                        <Users className="h-3 w-3" /> {item.group_name || 'Guruh'}
                      </>
                    ) : (
                      <>
                        <Globe className="h-3 w-3" /> {item.group_name || 'Umumiy'}
                      </>
                    )}
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                    <Clock className="h-3 w-3" />
                    {formatDateTimeUz(item.created_at)}
                  </span>
                </div>

                <h3 className="mt-3 flex items-start gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
                  <Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
                  <span>{item.title}</span>
                </h3>
                {item.text && (
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.text}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <User className="h-3.5 w-3.5" />
                <span>Muallif: {item.author_name}</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
