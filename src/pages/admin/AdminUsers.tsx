import { useEffect, useMemo, useState } from 'react';
import { Search, Shield, Users } from 'lucide-react';
import { Avatar, Badge, Card, EmptyState, PageHeader, SkeletonCard } from '@/components/common/UI';
import { adminService, getApiErrorMessage } from '@/services';
import { AdminUserRecord } from '@/types';

export function AdminUsers() {
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [roleFilter, setRoleFilter] = useState<'all' | 'student' | 'teacher' | 'admin'>('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    let mounted = true;
    void adminService
      .getUsers()
      .then((data) => {
        if (mounted) setUsers(data);
      })
      .catch((err) => {
        if (mounted) setError(getApiErrorMessage(err));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        u.groupOrDept.toLowerCase().includes(q)
      );
    });
  }, [users, roleFilter, query]);

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        title="Foydalanuvchilar boshqaruvi"
        subtitle="Talabalar, o'qituvchilar va administratorlar ro'yxati"
        icon={<Users className="h-5 w-5" />}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ism yoki username..."
                className="rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-9 text-xs outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div className="flex rounded-xl border border-slate-200 bg-white p-1 dark:border-white/10 dark:bg-slate-900">
              {(['all', 'student', 'teacher', 'admin'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setRoleFilter(r)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                    roleFilter === r
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {r === 'all' ? 'Barchasi' : r}
                </button>
              ))}
            </div>
          </div>
        }
      />

      {loading ? (
        <SkeletonCard rows={6} />
      ) : error ? (
        <EmptyState title="Foydalanuvchilarni yuklab bo'lmadi" description={error} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Foydalanuvchilar topilmadi"
          description="Qidiruv yoki rol filtrini o'zgartirib ko'ring."
        />
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="divide-y divide-slate-100 dark:divide-white/[0.07]">
            {filtered.map((user) => (
              <div
                key={user.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-slate-50/70 dark:hover:bg-white/[0.03]"
              >
                <div className="flex items-center gap-3">
                  <Avatar src={user.avatar} name={user.fullName} size="sm" />
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {user.fullName}
                    </p>
                    <p className="text-xs text-slate-500">
                      @{user.username} · {user.groupOrDept}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={user.role === 'admin' ? 'indigo' : user.role === 'teacher' ? 'sky' : 'neutral'}>
                    <Shield className="h-3 w-3" />
                    {user.role}
                  </Badge>
                  <Badge variant={user.status === 'active' ? 'sky' : 'rose'}>
                    {user.status === 'active' ? 'Faol' : 'Nofaol'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
