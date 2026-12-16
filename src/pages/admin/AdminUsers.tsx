import { useEffect, useState } from 'react';
import { Shield, Users } from 'lucide-react';
import { Avatar, Badge, Card, EmptyState, PageHeader, SkeletonCard } from '@/components/common/UI';
import { adminService, getApiErrorMessage } from '@/services';
import { AdminUserRecord } from '@/types';

export function AdminUsers() {
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    void adminService.getUsers()
      .then((data) => { if (mounted) setUsers(data); })
      .catch((err) => { if (mounted) setError(getApiErrorMessage(err)); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        title="Foydalanuvchilar boshqaruvi"
        subtitle="Talabalar, o'qituvchilar va administratorlar ro'yxati"
        icon={<Users className="h-5 w-5" />}
      />

      {loading ? <SkeletonCard rows={6} /> : error ? <EmptyState title="Foydalanuvchilarni yuklab bo'lmadi" description={error} /> : users.length === 0 ? <EmptyState title="Foydalanuvchilar topilmadi" description="API bo'sh ro'yxat qaytardi." /> : (
        <Card className="overflow-hidden p-0">
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {users.map((user) => (
              <div key={user.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div className="flex items-center gap-3">
                  <Avatar src={user.avatar} name={user.fullName} size="sm" />
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{user.fullName}</p>
                    <p className="text-xs text-slate-500">@{user.username} · {user.groupOrDept}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={user.role === 'admin' ? 'sky' : user.role === 'teacher' ? 'emerald' : 'indigo'}><Shield className="h-3 w-3" />{user.role}</Badge>
                  <Badge variant={user.status === 'active' ? 'emerald' : 'rose'}>{user.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
