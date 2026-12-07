import { useMemo, useState } from 'react';
import { Search, Shield } from 'lucide-react';
import { Avatar, Badge, Card, PageHeader } from '@/components/common/UI';
import { AdminUserRecord } from '@/types';

const USERS: AdminUserRecord[] = [
  {
    id: 1,
    fullName: 'Azizbek Karimov',
    username: 'student01',
    role: 'student',
    groupOrDept: 'AT-21 (2-kurs)',
    status: 'active',
    lastLogin: '5 daqiqa oldin',
  },
  {
    id: 2,
    fullName: 'Dilshod Rustamov',
    username: 'teacher_rustamov',
    role: 'teacher',
    groupOrDept: 'Axborot texnologiyalari kafedrasi',
    status: 'active',
    lastLogin: '1 soat oldin',
  },
  {
    id: 3,
    fullName: 'Madina Toshmatova',
    username: 'student02',
    role: 'student',
    groupOrDept: 'DI-19 (3-kurs)',
    status: 'active',
    lastLogin: 'Kecha',
  },
  {
    id: 4,
    fullName: 'Nargiza Abdullayeva',
    username: 'admin_main',
    role: 'admin',
    groupOrDept: "O'quv bo'limi boshlig'i",
    status: 'active',
    lastLogin: 'Hozir onlayn',
  },
  {
    id: 5,
    fullName: 'Boburjon Xolmatov',
    username: 'teacher_bobur',
    role: 'teacher',
    groupOrDept: 'Matematika va fizika',
    status: 'inactive',
    lastLogin: '3 kun oldin',
  },
];

export function AdminUsers() {
  const [roleFilter, setRoleFilter] = useState<'all' | 'student' | 'teacher' | 'admin'>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(
    () =>
      USERS.filter((u) => {
        if (roleFilter !== 'all' && u.role !== roleFilter) return false;
        if (!query.trim()) return true;
        const q = query.toLowerCase();
        return (
          u.fullName.toLowerCase().includes(q) ||
          u.username.toLowerCase().includes(q) ||
          u.groupOrDept.toLowerCase().includes(q)
        );
      }),
    [roleFilter, query]
  );

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        title="Foydalanuvchilar boshqaruvi"
        subtitle="Talabalar, o'qituvchilar va administratorlar ro'yxati hamda rollari"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ism yoki username..."
                className="rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-9 text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div className="flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
              {(['all', 'student', 'teacher', 'admin'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setRoleFilter(r)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    roleFilter === r
                      ? 'bg-violet-600 text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {r === 'all' ? 'Barchasi' : r}
                </button>
              ))}
            </div>
          </div>
        }
      />

      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs font-semibold text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Foydalanuvchi</th>
                <th className="px-5 py-3.5">Rol</th>
                <th className="px-5 py-3.5">Guruh / Bo'lim</th>
                <th className="px-5 py-3.5">Holat</th>
                <th className="px-5 py-3.5 text-right">Oxirgi faollik</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar src={u.avatar} name={u.fullName} size="sm" />
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {u.fullName}
                        </p>
                        <p className="text-xs text-slate-500">@{u.username}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge
                      variant={
                        u.role === 'admin'
                          ? 'indigo'
                          : u.role === 'teacher'
                            ? 'emerald'
                            : 'sky'
                      }
                    >
                      <Shield className="h-3 w-3" /> {u.role}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                    {u.groupOrDept}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant={u.status === 'active' ? 'emerald' : 'neutral'}>
                      {u.status === 'active' ? 'Faol' : 'Nofaol'}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right text-xs text-slate-500">
                    {u.lastLogin}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
