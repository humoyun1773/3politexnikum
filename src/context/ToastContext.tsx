import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
}

interface ToastContextValue {
  showToast: (toast: Omit<ToastItem, 'id'>) => void;
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
}

// Keep the context singleton stable across Vite Fast Refresh / HMR reloads
const globalForToast = globalThis as unknown as {
  __politexToastContext?: React.Context<ToastContextValue | undefined>;
};

const ToastContext =
  globalForToast.__politexToastContext ??
  createContext<ToastContextValue | undefined>(undefined);

if (!globalForToast.__politexToastContext) {
  globalForToast.__politexToastContext = ToastContext;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      setTimeout(() => removeToast(id), 4200);
    },
    [removeToast]
  );

  const success = useCallback(
    (title: string, description?: string) =>
      showToast({ type: 'success', title, description }),
    [showToast]
  );

  const error = useCallback(
    (title: string, description?: string) =>
      showToast({ type: 'error', title, description }),
    [showToast]
  );

  const info = useCallback(
    (title: string, description?: string) =>
      showToast({ type: 'info', title, description }),
    [showToast]
  );

  const value = useMemo(
    () => ({ showToast, success, error, info }),
    [showToast, success, error, info]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-3 bottom-3 z-50 flex flex-col gap-2.5 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-full sm:max-w-sm">
        {toasts.map((t) => {
          const styles =
            t.type === 'success'
              ? 'border-emerald-500/30 bg-white/95 text-slate-900 dark:bg-slate-900/95 dark:text-slate-100'
              : t.type === 'error'
                ? 'border-rose-500/30 bg-white/95 text-slate-900 dark:bg-slate-900/95 dark:text-slate-100'
                : 'border-sky-500/30 bg-white/95 text-slate-900 dark:bg-slate-900/95 dark:text-slate-100';
          const Icon =
            t.type === 'success'
              ? CheckCircle2
              : t.type === 'error'
                ? AlertCircle
                : Info;
          const iconColor =
            t.type === 'success'
              ? 'text-emerald-500'
              : t.type === 'error'
                ? 'text-rose-500'
                : 'text-sky-500';

          return (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-4 shadow-xl backdrop-blur-md transition-all animate-fade-up ${styles}`}
            >
              <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconColor}`} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{t.title}</p>
                {t.description && (
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {t.description}
                  </p>
                )}
              </div>
              <button
                onClick={() => removeToast(t.id)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

const NOOP_TOAST: ToastContextValue = {
  showToast: () => {},
  success: () => {},
  error: () => {},
  info: () => {},
};

export function useToast() {
  const ctx = useContext(ToastContext);
  return ctx ?? NOOP_TOAST;
}
