import { useEffect, useState } from 'react';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Compass,
  FileCode2,
  Megaphone,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge, Card, PageHeader, StatCard } from '@/components/common/UI';
import { useAuth } from '@/context/AuthContext';
import { adminService, communicationService, libraryService } from '@/services';
import { Announcement, Book, OpenApiSummary } from '@/types';
import { formatDateUz } from '@/utils/format';

export function AdminOverview() {
  const { user } = useAuth();
  const [schema, setSchema] = useState<OpenApiSummary | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [books, setBooks] = useState<Book[]>([]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      const [schemaRes, annRes, bookRes] = await Promise.allSettled([
        adminService.getApiSchemaSummary(),
        communicationService.getAnnouncements(),
        libraryService.getBooks(),
      ]);
      if (!mounted) return;
      if (schemaRes.status === 'fulfilled') setSchema(schemaRes.value);
      if (annRes.status === 'fulfilled') setAnnouncements(annRes.value);
      if (bookRes.status === 'fulfilled') setBooks(bookRes.value);
    };
    void load();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-700 via-indigo-700 to-blue-600 p-6 text-white shadow-lg sm:p-8">
        <div className="pointer-events-none absolute -top-16 -right-16 h-64 w-64 rounded-full bg-white/15 blur-2xl" />
        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-0.5 text-xs font-semibold backdrop-blur-xs">
              <ShieldCheck className="h-3.5 w-3.5" />
              Administrator boshqaruv markazi
            </span>
            <h1 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
              3-Politexnikum — Tizim nazorati ({user?.username || 'Admin'})
            </h1>
            <p className="mt-1 text-sm text-white/85">
              Foydalanuvchilar, o'quv guruhlari, media kutubxona va API endpointlar monitoringi
            </p>
          </div>
          <Link
            to="/admin/api-health"
            className="inline-flex items-center gap-2 self-start rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-indigo-700 shadow-md transition-transform hover:scale-[1.02]"
          >
            <FileCode2 className="h-4 w-4" />
            API Schema Explorer
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="API Endpointlar"
          value={schema?.endpointCount ?? 40}
          hint={`${schema?.schemaCount ?? 26} ta schema modeli`}
          icon={<Activity className="h-5 w-5" />}
          accent="violet"
        />
        <StatCard
          label="Faol e'lonlar"
          value={announcements.length}
          hint="API dan yuklangan"
          icon={<Megaphone className="h-5 w-5" />}
          accent="indigo"
        />
        <StatCard
          label="Kutubxona fayllari"
          value={books.length}
          hint="Media resurslar"
          icon={<BookOpen className="h-5 w-5" />}
          accent="emerald"
        />
        <StatCard
          label="Modullar / Teglar"
          value={schema?.tags.length ?? 14}
          hint="Backend bo'limlari"
          icon={<Compass className="h-5 w-5" />}
          accent="sky"
        />
      </div>

      <PageHeader
        title="Tezkor nazorat"
        subtitle="Muassasa bo'yicha asosiy ko'rsatkichlar va so'nggi yangiliklar"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-display text-base font-bold">
              <Users className="h-4 w-4 text-violet-500" />
              Rollar kesimidagi qamrov
            </h3>
            <Link
              to="/admin/users"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
            >
              Foydalanuvchilar <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {[
              { label: 'Talabalar (student)', count: '480+', pct: 86, color: 'bg-indigo-500' },
              { label: "O'qituvchilar (teacher)", count: '38', pct: 11, color: 'bg-emerald-500' },
              { label: 'Administratorlar (admin)', count: '6', pct: 3, color: 'bg-violet-500' },
            ].map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span>{row.label}</span>
                  <span>{row.count}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div className={`h-full rounded-full ${row.color}`} style={{ width: `${row.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-display text-base font-bold">
              <Megaphone className="h-4 w-4 text-indigo-500" />
              So'nggi e'lonlar (Live API)
            </h3>
            <Link
              to="/admin/announcements"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
            >
              Barchasi <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {announcements.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              E'lonlar topilmadi.
            </p>
          ) : (
            <div className="space-y-2.5">
              {announcements.slice(0, 4).map((ann) => (
                <div
                  key={ann.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 dark:border-slate-800"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {ann.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {ann.author_name} • {formatDateUz(ann.created_at)}
                    </p>
                  </div>
                  <Badge variant="indigo">{ann.group_name || 'Umumiy'}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
