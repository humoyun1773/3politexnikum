import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  GraduationCap,
  LayoutDashboard,
  Megaphone,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Avatar,
  Badge,
  Card,
  PageHeader,
  SkeletonCard,
  StatCard,
} from '@/components/common/UI';
import { useToast } from '@/context/ToastContext';
import { adminService, getApiErrorMessage } from '@/services';
import { AdminUserRecord } from '@/types';

export function AdminOverview() {
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const data = await adminService.getUsers();
        if (mounted) setUsers(data);
      } catch (err) {
        if (mounted) {
          toast.error('Statistikani yuklashda xatolik', getApiErrorMessage(err));
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [toast]);

  const roleCounts = users.reduce<Record<AdminUserRecord['role'], number>>(
    (counts, user) => {
      counts[user.role] = (counts[user.role] || 0) + 1;
      return counts;
    },
    { student: 0, teacher: 0, admin: 0 }
  );
  const totalUsers = users.length;
  const roleRows = [
    { label: 'Talabalar (student)', count: roleCounts.student, color: 'bg-indigo-500' },
    { label: "O'qituvchilar (teacher)", count: roleCounts.teacher, color: 'bg-emerald-500' },
    { label: 'Administratorlar (admin)', count: roleCounts.admin, color: 'bg-violet-500' },
  ].map((row) => ({
    ...row,
    pct: totalUsers ? Math.round((row.count / totalUsers) * 100) : 0,
  }));

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        title="Umumiy statistika"
        subtitle="Foydalanuvchilar, rollar va tezkor boshqaruv paneli"
        icon={<LayoutDashboard className="h-5 w-5" />}
        actions={
          <Link
            to="/admin/users"
            className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/20 transition-colors hover:bg-indigo-700"
          >
            <Users className="h-4 w-4" />
            Foydalanuvchilar
          </Link>
        }
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SkeletonCard rows={2} />
          <SkeletonCard rows={2} />
          <SkeletonCard rows={2} />
          <SkeletonCard rows={2} />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Jami foydalanuvchilar"
            value={totalUsers}
            hint="API dan yuklangan"
            icon={<Users className="h-5 w-5" />}
            accent="indigo"
          />
          <StatCard
            label="Talabalar"
            value={roleCounts.student}
            hint="Faol o'quvchilar"
            icon={<GraduationCap className="h-5 w-5" />}
            accent="sky"
          />
          <StatCard
            label="O'qituvchilar"
            value={roleCounts.teacher}
            hint="Pedagoglar"
            icon={<UserCheck className="h-5 w-5" />}
            accent="emerald"
          />
          <StatCard
            label="Administratorlar"
            value={roleCounts.admin}
            hint="Tizim boshqaruvi"
            icon={<ShieldCheck className="h-5 w-5" />}
            accent="violet"
          />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-display text-base font-bold">
              <Users className="h-4 w-4 text-violet-500" />
              Rollar kesimidagi qamrov
            </h3>
            <Link
              to="/admin/users"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Barchasi <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {roleRows.map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span>{row.label}</span>
                  <span>
                    {row.count} ({row.pct}%)
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full ${row.color}`}
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
            <Link
              to="/admin/academic"
              className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 text-xs font-semibold transition-all hover:border-indigo-300 hover:bg-indigo-50/70 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:bg-indigo-500/[0.10]"
            >
              <Compass className="h-4 w-4 text-violet-500" />
              Guruhlar
            </Link>
            <Link
              to="/admin/announcements"
              className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 text-xs font-semibold transition-all hover:border-indigo-300 hover:bg-indigo-50/70 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:bg-indigo-500/[0.10]"
            >
              <Megaphone className="h-4 w-4 text-indigo-500" />
              E'lonlar
            </Link>
            <Link
              to="/admin/library"
              className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 text-xs font-semibold transition-all hover:border-indigo-300 hover:bg-indigo-50/70 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:bg-indigo-500/[0.10]"
            >
              <BookOpen className="h-4 w-4 text-emerald-500" />
              Kutubxona
            </Link>
          </div>
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-display text-base font-bold">
              <ShieldCheck className="h-4 w-4 text-indigo-500" />
              So'nggi foydalanuvchilar
            </h3>
            <Link
              to="/admin/users"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Ro'yxat <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {users.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Foydalanuvchilar topilmadi.
            </p>
          ) : (
            <div className="space-y-2.5">
              {users.slice(0, 5).map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 dark:border-slate-800"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar src={u.avatar} name={u.fullName} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {u.fullName}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        @{u.username} · {u.groupOrDept}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={
                      u.role === 'admin'
                        ? 'sky'
                        : u.role === 'teacher'
                          ? 'emerald'
                          : 'indigo'
                    }
                  >
                    {u.role}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
