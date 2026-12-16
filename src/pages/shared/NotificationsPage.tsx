import { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Bell,
  Check,
  CheckCheck,
  ClipboardList,
  Clock,
  Info,
  MailOpen,
  Settings,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { Badge, Card, EmptyState, PageHeader, SkeletonCard } from '@/components/common/UI';
import { useToast } from '@/context/ToastContext';
import { communicationService, getApiErrorMessage } from '@/services';
import { Notification, NotificationCategory } from '@/types';
import { formatRelativeTimeUz } from '@/utils/format';

const CATEGORY_VARIANT: Record<
  NotificationCategory,
  'indigo' | 'emerald' | 'amber' | 'rose' | 'sky'
> = {
  info: 'sky',
  grade: 'emerald',
  assignment: 'indigo',
  attendance: 'amber',
  system: 'rose',
};

export function NotificationsPage() {
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const syncUnreadBadge = useCallback((list: Notification[]) => {
    const unread = list.filter((n) => !n.is_read).length;
    window.dispatchEvent(new CustomEvent<number>('notifications:unread', { detail: unread }));
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await communicationService.getNotifications();
      setItems(data);
      syncUnreadBadge(data);
    } catch (err) {
      toast.error('Bildirishnomalarni yuklashda xatolik', getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [syncUnreadBadge, toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const toggleRead = async (item: Notification) => {
    try {
      const updated = await communicationService.patchNotification(item.id, {
        is_read: !item.is_read,
      });
      setItems((prev) => {
        const next = prev.map((n) => (n.id === item.id ? updated : n));
        syncUnreadBadge(next);
        return next;
      });
    } catch (err) {
      toast.error('Holatni yangilab bo‘lmadi', getApiErrorMessage(err));
    }
  };

  const removeOne = async (id: number) => {
    try {
      await communicationService.deleteNotification(id);
      setItems((prev) => {
        const next = prev.filter((n) => n.id !== id);
        syncUnreadBadge(next);
        return next;
      });
      toast.info("Bildirishnoma o'chirildi");
    } catch (err) {
      toast.error("O'chirishda xatolik", getApiErrorMessage(err));
    }
  };

  const markAllRead = async () => {
    try {
      await communicationService.markAllNotificationsRead();
      setItems((prev) => {
        const next = prev.map((n) => ({ ...n, is_read: true }));
        syncUnreadBadge(next);
        return next;
      });
      toast.success("Barchasi o'qilgan deb belgilandi");
    } catch (err) {
      toast.error('Xatolik yuz berdi', getApiErrorMessage(err));
    }
  };

  const clearRead = async () => {
    try {
      await communicationService.clearReadNotifications();
      setItems((prev) => {
        const next = prev.filter((n) => !n.is_read);
        syncUnreadBadge(next);
        return next;
      });
      toast.success("O'qilgan bildirishnomalar tozalandi");
    } catch (err) {
      toast.error('Tozalashda xatolik', getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        title="Bildirishnomalar"
        subtitle="Baholar, topshiriqlar, davomat va tizim xabarnomalari"
        icon={<Bell className="h-5 w-5" />}
        actions={
          <>
            <button
              onClick={markAllRead}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <CheckCheck className="h-4 w-4 text-emerald-500" />
              Barchasini o'qilgan qilish
            </button>
            <button
              onClick={clearRead}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
            >
              <Trash2 className="h-4 w-4" />
              O'qilganlarni tozalash
            </button>
          </>
        }
      />

      {loading ? (
        <div className="space-y-3">
          <SkeletonCard rows={2} />
          <SkeletonCard rows={2} />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="Bildirishnomalar yo'q"
          description="Yangi xabarlar kelganda shu yerda ko'rinadi."
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card
              key={item.id}
              className={`flex flex-col justify-between gap-4 sm:flex-row sm:items-center ${
                !item.is_read
                  ? 'border-indigo-200 bg-indigo-50/40 dark:border-indigo-500/30 dark:bg-indigo-500/5'
                  : ''
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    !item.is_read
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-500 dark:bg-slate-800'
                  }`}
                >
                  <Bell className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={CATEGORY_VARIANT[item.category] || 'neutral'}>
                      {item.category === 'grade' ? (
                        <Award className="h-3 w-3" />
                      ) : item.category === 'assignment' ? (
                        <ClipboardList className="h-3 w-3" />
                      ) : item.category === 'attendance' ? (
                        <UserCheck className="h-3 w-3" />
                      ) : item.category === 'system' ? (
                        <Settings className="h-3 w-3" />
                      ) : (
                        <Info className="h-3 w-3" />
                      )}
                      {item.category_display}
                    </Badge>
                    {!item.is_read && <Badge variant="indigo">Yangi</Badge>}
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                      <Clock className="h-3 w-3" />
                      {formatRelativeTimeUz(item.created_at)}
                    </span>
                  </div>
                  <h4 className="mt-1.5 font-display text-sm font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h4>
                  <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                    {item.text}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  onClick={() => toggleRead(item)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {item.is_read ? (
                    <>
                      <MailOpen className="h-3.5 w-3.5" /> O'qilmagan
                    </>
                  ) : (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" /> O'qildi
                    </>
                  )}
                </button>
                <button
                  onClick={() => removeOne(item.id)}
                  className="rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
