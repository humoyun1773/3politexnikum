import React from 'react';
import { X } from 'lucide-react';
import { EmptyMediaIllustration } from '@/assets/BrandMedia';
import { safeText } from '@/utils/format';
import { getInitials, resolveMediaUrl } from '@/utils/media';

export function Card({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-[28px] border border-slate-200/80 bg-white/90 p-5 shadow-[0_16px_40px_-24px_rgba(15,23,42,0.3)] backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-200 hover:bg-indigo-50/[0.18] hover:shadow-[0_22px_48px_-22px_rgba(79,70,229,0.3)] dark:border-white/[0.08] dark:bg-[#101726]/95 dark:shadow-[0_10px_30px_-14px_rgba(0,0,0,0.65)] dark:hover:border-indigo-500/30 dark:hover:bg-indigo-500/[0.05] ${className}`}
    >
      {children}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  accent = 'indigo',
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: React.ReactNode;
  accent?: 'indigo' | 'emerald' | 'amber' | 'sky' | 'rose' | 'violet';
}) {
  const accentMap: Record<string, string> = {
    indigo:
      'bg-indigo-50 text-indigo-600 ring-1 ring-indigo-500/15 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-400/20',
    emerald:
      'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-500/15 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/20',
    amber:
      'bg-amber-50 text-amber-600 ring-1 ring-amber-500/15 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/20',
    sky: 'bg-sky-50 text-sky-600 ring-1 ring-sky-500/15 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-400/20',
    rose: 'bg-rose-50 text-rose-600 ring-1 ring-rose-500/15 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/20',
    violet:
      'bg-violet-50 text-violet-600 ring-1 ring-violet-500/15 dark:bg-violet-500/15 dark:text-violet-300 dark:ring-violet-400/20',
  };

  return (
    <Card className="flex items-start justify-between gap-4 bg-gradient-to-br from-white/95 to-slate-50/80 dark:from-[#101726]/95 dark:to-[#111b30]/95">
      <div className="min-w-0">
        <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
          {label}
        </p>
        <p className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {value}
        </p>
        {hint && (
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>
        )}
      </div>
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-sm ${accentMap[accent]}`}
      >
        {icon}
      </div>
    </Card>
  );
}

export function Badge({
  children,
  variant = 'neutral',
  className = '',
}: {
  children: React.ReactNode;
  variant?: 'neutral' | 'indigo' | 'emerald' | 'amber' | 'rose' | 'sky';
  className?: string;
}) {
  const styles: Record<string, string> = {
    neutral:
      'bg-slate-100 text-slate-700 ring-1 ring-slate-200/70 dark:bg-slate-800 dark:text-slate-300 dark:ring-white/10',
    indigo:
      'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-500/15 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-400/25',
    emerald:
      'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-500/15 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/25',
    amber:
      'bg-amber-50 text-amber-700 ring-1 ring-amber-500/15 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25',
    rose: 'bg-rose-50 text-rose-700 ring-1 ring-rose-500/15 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/25',
    sky: 'bg-sky-50 text-sky-700 ring-1 ring-sky-500/15 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-400/25',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export function Avatar({
  src,
  name,
  size = 'md',
}: {
  src?: string | null;
  name?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}) {
  const [imgError, setImgError] = React.useState(false);
  const [authenticatedSrc, setAuthenticatedSrc] = React.useState<string | null>(null);
  const resolved = resolveMediaUrl(src);

  React.useEffect(() => {
    setImgError(false);
    setAuthenticatedSrc((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, [resolved]);

  const handleImageError = async () => {
    if (!resolved || authenticatedSrc) {
      setImgError(true);
      return;
    }
    try {
      const token = sessionStorage.getItem('politex_access_token');
      const response = await fetch(resolved, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const blobUrl = URL.createObjectURL(await response.blob());
      setAuthenticatedSrc(blobUrl);
      setImgError(false);
    } catch {
      setImgError(true);
    }
  };

  React.useEffect(() => () => {
    if (authenticatedSrc) URL.revokeObjectURL(authenticatedSrc);
  }, [authenticatedSrc]);

  const sizeClass =
    size === 'sm'
      ? 'h-8 w-8 text-xs'
      : size === 'lg'
        ? 'h-14 w-14 text-base'
        : size === 'xl'
          ? 'h-20 w-20 text-xl'
          : 'h-10 w-10 text-sm';

  if ((authenticatedSrc || resolved) && !imgError) {
    return (
      <img
        src={authenticatedSrc || resolved || undefined}
        alt={name || 'Avatar'}
        onError={() => void handleImageError()}
        className={`${sizeClass} shrink-0 rounded-full border border-slate-200 object-cover ring-2 ring-white dark:border-slate-700 dark:ring-slate-900`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 via-sky-500 to-emerald-500 font-bold text-white shadow-sm ring-2 ring-white dark:ring-slate-900`}
    >
      {getInitials(name)}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-xl',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: unknown;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 cursor-pointer bg-slate-950/65 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className={`relative z-10 w-full ${maxWidth} max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-200 bg-white p-4 shadow-2xl animate-fade-up sm:p-6 dark:border-white/10 dark:bg-[#101726]`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-white/[0.08]">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {title}
            </h3>
            {safeText(subtitle) && (
              <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                {safeText(subtitle)}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="pt-5">{children}</div>
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: unknown;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-white/70 px-6 py-12 text-center dark:border-white/10 dark:bg-[#101726]/60">
      <EmptyMediaIllustration className="h-24 w-24" />
      <h4 className="mt-4 font-display text-base font-bold text-slate-900 dark:text-white">
        {title}
      </h4>
      <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
        {safeText(description)}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function SkeletonCard({ rows = 3 }: { rows?: number }) {
  return (
    <Card className="animate-pulse">
      <div className="h-4 w-1/3 rounded-full bg-slate-200 dark:bg-slate-800" />
      <div className="mt-4 space-y-2.5">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800/70"
          />
        ))}
      </div>
    </Card>
  );
}

export function PageHeader({
  title,
  subtitle,
  icon,
  actions,
}: {
  title: string;
  subtitle?: unknown;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="relative mb-5 flex min-w-0 flex-col gap-4 overflow-hidden rounded-[28px] border border-indigo-100/80 bg-gradient-to-br from-white via-white to-indigo-50/80 p-4 shadow-[0_18px_48px_-26px_rgba(79,70,229,0.32)] ring-1 ring-white/70 sm:mb-6 sm:flex-row sm:items-center sm:justify-between sm:rounded-[32px] sm:p-6 dark:border-white/[0.08] dark:from-[#101726] dark:via-[#101726] dark:to-indigo-950/30 dark:ring-white/[0.03]">
      <div className="pointer-events-none absolute -top-20 -right-12 h-48 w-48 rounded-full bg-indigo-500/12 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-1/3 h-40 w-40 rounded-full bg-sky-400/10 blur-3xl" />
      <div className="relative flex items-start gap-3.5">
        {icon && (
          <div className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/15 to-sky-500/15 text-indigo-600 ring-1 ring-indigo-500/15 dark:from-indigo-500/20 dark:to-sky-500/20 dark:text-indigo-300 dark:ring-indigo-400/20">
            {icon}
          </div>
        )}
        <div>
          <h1 className="font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
            {title}
          </h1>
          {safeText(subtitle) && (
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {safeText(subtitle)}
            </p>
          )}
        </div>
      </div>
      {actions && <div className="relative flex w-full flex-wrap items-center gap-2.5 sm:w-auto">{actions}</div>}
    </div>
  );
}
