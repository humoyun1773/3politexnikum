import { useEffect, useState } from 'react';
import { ArrowUpRight, BookOpen, Compass, Megaphone, ShieldCheck, Users, UserCheck, GraduationCap, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Avatar, Badge, Card, PageHeader, SkeletonCard, StatCard } from '@/components/common/UI';
import { useToast } from '@/context/ToastContext';
import { adminService, getApiErrorMessage } from '@/services';
import { AdminUserRecord } from '@/types';

export function AdminOverview() {
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    let mounted = true;
    void adminService.getUsers().then((data) => { if (mounted) setUsers(data); }).catch((err) => { if (mounted) toast.error('Statistikani yuklashda xatolik', getApiErrorMessage(err)); }).finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [toast]);

  const counts = users.reduce<Record<AdminUserRecord['role'], number>>((acc, user) => { acc[user.role] = (acc[user.role] || 0) + 1; return acc; }, { student: 0, teacher: 0, admin: 0 });
  const total = users.length;
  const rows = [
    { label: 'Talabalar', count: counts.student, color: 'bg-cyan-500' },
    { label: "O'qituvchilar", count: counts.teacher, color: 'bg-amber-500' },
    { label: 'Administratorlar', count: counts.admin, color: 'bg-violet-500' },
  ].map((row) => ({ ...row, pct: total ? Math.round((row.count / total) * 100) : 0 }));

  return <div className="space-y-5 animate-fade-up">
    <PageHeader title="Boshqaruv markazi" subtitle="Ta'lim tizimining asosiy ko'rsatkichlari va nazorat paneli" icon={<Activity className="h-5 w-5" />} actions={<Link to="/admin/users" className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-bold text-white ring-1 ring-white/20 hover:bg-white/25"><Users className="h-4 w-4" /> Foydalanuvchilar</Link>} />
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{loading ? <><SkeletonCard rows={2} /><SkeletonCard rows={2} /><SkeletonCard rows={2} /><SkeletonCard rows={2} /></> : <>
      <StatCard label="Jami foydalanuvchi" value={total} hint="Tizimdagi hisoblar" icon={<Users className="h-5 w-5" />} accent="indigo" />
      <StatCard label="Talabalar" value={counts.student} hint="Faol o'quvchilar" icon={<GraduationCap className="h-5 w-5" />} accent="sky" />
      <StatCard label="O'qituvchilar" value={counts.teacher} hint="Pedagoglar" icon={<UserCheck className="h-5 w-5" />} accent="amber" />
      <StatCard label="Administratorlar" value={counts.admin} hint="Tizim boshqaruvi" icon={<ShieldCheck className="h-5 w-5" />} accent="violet" />
    </>}</div>
    <div className="grid gap-5 xl:grid-cols-[.9fr_1.1fr]">
      <Card><div className="flex items-center justify-between"><div><p className="text-[11px] font-bold tracking-[.18em] text-cyan-600 uppercase dark:text-cyan-300">Tarkib</p><h2 className="mt-1 text-lg font-extrabold">Rollar bo'yicha taqsimot</h2></div><Users className="h-5 w-5 text-cyan-600" /></div><div className="mt-6 space-y-5">{rows.map((row) => <div key={row.label}><div className="mb-2 flex items-center justify-between text-sm"><span className="font-bold">{row.label}</span><span className="text-slate-500">{row.count} · {row.pct}%</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-white/[0.08]"><div className={`h-full rounded-full ${row.color} transition-all`} style={{ width: `${row.pct}%` }} /></div></div>)}</div><div className="mt-6 grid grid-cols-3 gap-2 border-t border-slate-100 pt-4 dark:border-white/[0.08]">{[["/admin/academic", 'Guruhlar', <Compass className="h-4 w-4" />], ['/admin/announcements', "E'lonlar", <Megaphone className="h-4 w-4" />], ['/admin/library', 'Kutubxona', <BookOpen className="h-4 w-4" />]].map(([to, label, icon]) => <Link key={String(to)} to={String(to)} className="flex flex-col items-center gap-1 rounded-xl p-2 text-xs font-bold text-slate-600 hover:bg-cyan-50 hover:text-cyan-700 dark:text-slate-300 dark:hover:bg-cyan-500/10 dark:hover:text-cyan-300">{icon}{label}</Link>)}</div></Card>
      <Card className="overflow-hidden p-0"><div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-white/[0.08]"><div><p className="text-[11px] font-bold tracking-[.18em] text-cyan-600 uppercase dark:text-cyan-300">Monitoring</p><h2 className="mt-1 text-lg font-extrabold">So'nggi foydalanuvchilar</h2></div><Link to="/admin/users" className="text-xs font-bold text-cyan-700 dark:text-cyan-300">Ro'yxat <ArrowUpRight className="ml-1 inline h-3.5 w-3.5" /></Link></div><div className="space-y-2 p-4">{!users.length ? <p className="py-10 text-center text-sm text-slate-500">Foydalanuvchilar topilmadi.</p> : users.slice(0, 6).map((user) => <div key={user.id} className="flex items-center gap-3 rounded-2xl border border-slate-100 p-3 dark:border-white/[0.07]"><Avatar src={user.avatar} name={user.fullName} size="sm" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{user.fullName}</p><p className="truncate text-xs text-slate-500">@{user.username} · {user.groupOrDept}</p></div><Badge variant={user.role === 'admin' ? 'indigo' : user.role === 'teacher' ? 'amber' : 'sky'}>{user.role}</Badge></div>)}</div></Card>
    </div>
  </div>;
}
