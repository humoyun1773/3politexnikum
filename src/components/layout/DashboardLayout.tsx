import React, { useEffect, useState } from 'react';
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  CheckSquare,
  ClipboardList,
  Compass,
  FileCode2,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  Moon,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  Target,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { PolitexLogo } from '@/assets/BrandMedia';
import { GlobalSearchModal } from '@/components/common/GlobalSearchModal';
import { Avatar, Badge } from '@/components/common/UI';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { communicationService, userService } from '@/services';
import { UserRole } from '@/types';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  end?: boolean;
  badge?: number;
}

const PORTAL_META: Record<
  UserRole,
  {
    title: string;
    subtitle: string;
    badgeLabel: string;
    gradient: string;
  }
> = {
  student: {
    title: 'Talaba kabineti',
    subtitle: "O'quv jarayoni va natijalar",
    badgeLabel: 'Talaba',
    gradient: 'from-indigo-600 via-sky-600 to-cyan-500',
  },
  teacher: {
    title: "O'qituvchi kabineti",
    subtitle: 'Darslar, davomat va baholash',
    badgeLabel: "O'qituvchi",
    gradient: 'from-emerald-600 via-teal-600 to-cyan-500',
  },
  admin: {
    title: 'Admin boshqaruv',
    subtitle: 'Muassasa va tizim nazorati',
    badgeLabel: 'Administrator',
    gradient: 'from-violet-600 via-indigo-600 to-blue-600',
  },
};

export function DashboardLayout({ portal }: { portal: UserRole }) {
  const {
    user,
    profile,
    availablePortals,
    setActivePortal,
    logout,
  } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    setActivePortal(portal);
  }, [portal, setActivePortal]);

  useEffect(() => {
    let mounted = true;
    const loadUnread = async () => {
      try {
        const count = await communicationService.getUnreadCount();
        if (mounted) setUnreadCount(count);
      } catch {
        // Ignore silent badge refresh error
      }
    };
    void loadUnread();
    const interval = setInterval(loadUnread, 30000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  const handleThemeToggle = async () => {
    const next = !darkMode;
    toggleDarkMode();
    try {
      await userService.updateSettings({ dark_mode: next });
    } catch {
      // Theme still persisted locally
    }
  };

  const handlePortalSwitch = (target: UserRole) => {
    setActivePortal(target);
    navigate(`/${target}`);
    setSidebarOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems: NavItem[] = React.useMemo(() => {
    if (portal === 'student') {
      return [
        { to: '/student', label: 'Bosh sahifa', icon: <LayoutDashboard className="h-4 w-4" />, end: true },
        { to: '/student/schedule', label: 'Dars jadvali', icon: <CalendarDays className="h-4 w-4" /> },
        { to: '/student/grades', label: 'Baholar', icon: <BarChart3 className="h-4 w-4" /> },
        { to: '/student/attendance', label: 'Davomat', icon: <UserCheck className="h-4 w-4" /> },
        { to: '/student/assignments', label: 'Topshiriqlar', icon: <ClipboardList className="h-4 w-4" /> },
        { to: '/student/rating', label: 'Reyting', icon: <Award className="h-4 w-4" /> },
        { to: '/student/goals', label: 'Maqsadlar', icon: <Target className="h-4 w-4" /> },
        { to: '/student/chat', label: 'Guruh chati', icon: <MessageSquare className="h-4 w-4" /> },
        { to: '/student/library', label: 'Kutubxona', icon: <BookOpen className="h-4 w-4" /> },
        { to: '/student/announcements', label: "E'lonlar", icon: <Megaphone className="h-4 w-4" /> },
        {
          to: '/student/notifications',
          label: 'Bildirishnomalar',
          icon: <Bell className="h-4 w-4" />,
          badge: unreadCount,
        },
        { to: '/student/profile', label: 'Profil & Sozlamalar', icon: <Settings className="h-4 w-4" /> },
      ];
    }

    if (portal === 'teacher') {
      return [
        { to: '/teacher', label: 'Bosh sahifa', icon: <LayoutDashboard className="h-4 w-4" />, end: true },
        { to: '/teacher/classes', label: 'Darslar va Guruhlar', icon: <GraduationCap className="h-4 w-4" /> },
        { to: '/teacher/attendance', label: 'Davomat nazorati', icon: <CheckSquare className="h-4 w-4" /> },
        { to: '/teacher/grading', label: 'Topshiriq & Baholash', icon: <ClipboardList className="h-4 w-4" /> },
        { to: '/teacher/library', label: 'Kutubxona', icon: <BookOpen className="h-4 w-4" /> },
        { to: '/teacher/announcements', label: "E'lonlar", icon: <Megaphone className="h-4 w-4" /> },
        {
          to: '/teacher/notifications',
          label: 'Bildirishnomalar',
          icon: <Bell className="h-4 w-4" />,
          badge: unreadCount,
        },
        { to: '/teacher/settings', label: 'Sozlamalar', icon: <Settings className="h-4 w-4" /> },
      ];
    }

    return [
      { to: '/admin', label: 'Umumiy statistika', icon: <LayoutDashboard className="h-4 w-4" />, end: true },
      { to: '/admin/users', label: 'Foydalanuvchilar', icon: <Users className="h-4 w-4" /> },
      { to: '/admin/academic', label: 'Guruhlar va Fanlar', icon: <Compass className="h-4 w-4" /> },
      { to: '/admin/announcements', label: "E'lonlar markazi", icon: <Megaphone className="h-4 w-4" /> },
      { to: '/admin/library', label: 'Kutubxona & Media', icon: <BookOpen className="h-4 w-4" /> },
      { to: '/admin/api-health', label: 'API & Schema', icon: <FileCode2 className="h-4 w-4" /> },
      {
        to: '/admin/notifications',
        label: 'Bildirishnomalar',
        icon: <Bell className="h-4 w-4" />,
        badge: unreadCount,
      },
      { to: '/admin/settings', label: 'Tizim sozlamalari', icon: <Settings className="h-4 w-4" /> },
    ];
  }, [portal, unreadCount]);

  const meta = PORTAL_META[portal];
  const displayName = profile?.full_name || user?.username || 'Foydalanuvchi';

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200/80 bg-white transition-transform duration-200 lg:static lg:translate-x-0 dark:border-slate-800 dark:bg-slate-900 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <PolitexLogo showText subtitle={meta.title} />
          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 lg:hidden dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Portal Banner / Role Switcher */}
        <div className="px-4 pt-4">
          <div
            className={`rounded-2xl bg-gradient-to-br ${meta.gradient} p-3.5 text-white shadow-md`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-xs">
                <ShieldCheck className="h-3.5 w-3.5" />
                {meta.badgeLabel}
              </span>
              {profile?.group && (
                <span className="text-[11px] font-semibold text-white/90">
                  {profile.group}
                </span>
              )}
            </div>
            <p className="mt-2 truncate text-sm font-bold">{displayName}</p>
            <p className="text-[11px] text-white/80">{meta.subtitle}</p>
          </div>

          {availablePortals.length > 1 && (
            <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              {(['student', 'teacher', 'admin'] as UserRole[]).map((p) => {
                const enabled = availablePortals.includes(p);
                const active = portal === p;
                return (
                  <button
                    key={p}
                    disabled={!enabled}
                    onClick={() => handlePortalSwitch(p)}
                    className={`rounded-lg py-1.5 text-[11px] font-semibold transition-all ${
                      active
                        ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-900 dark:text-indigo-400'
                        : enabled
                          ? 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                          : 'cursor-not-allowed opacity-40'
                    }`}
                  >
                    {p === 'student' ? 'Talaba' : p === 'teacher' ? 'Ustoz' : 'Admin'}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Navigation links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 shadow-xs dark:bg-indigo-500/15 dark:text-indigo-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                }`
              }
            >
              <span className="flex items-center gap-3">
                {item.icon}
                <span>{item.label}</span>
              </span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer logout */}
        <div className="border-t border-slate-100 p-3 dark:border-slate-800">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
          >
            <LogOut className="h-4 w-4" />
            <span>Tizimdan chiqish</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md sm:px-6 dark:border-slate-800 dark:bg-slate-900/85">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Menu className="h-5 w-5" />
            </button>
            {portal === 'student' ? (
              <button
                onClick={() => setSearchOpen(true)}
                className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-500 transition-colors hover:border-indigo-300 hover:bg-white sm:w-72 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-400"
              >
                <Search className="h-4 w-4 shrink-0" />
                <span className="truncate">Fan, topshiriq yoki kitob qidirish...</span>
              </button>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Badge variant="indigo">{meta.title}</Badge>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  3-Politexnikum Axborot Tizimi
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={handleThemeToggle}
              title={darkMode ? "Yorug' rejim" : "Qorong'i rejim"}
              className="rounded-xl border border-slate-200 p-2 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              onClick={() => navigate(`/${portal}/notifications`)}
              className="relative rounded-xl border border-slate-200 p-2 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              onClick={() =>
                navigate(portal === 'student' ? '/student/profile' : `/${portal}/settings`)
              }
              className="flex items-center gap-2.5 rounded-xl border border-slate-200 py-1 pr-3 pl-1.5 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              <Avatar src={profile?.avatar} name={displayName} size="sm" />
              <div className="hidden text-left sm:block">
                <p className="max-w-32 truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                  {displayName}
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  @{user?.username}
                </p>
              </div>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
