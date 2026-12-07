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
  PanelLeftClose,
  PanelLeftOpen,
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

const SIDEBAR_STORAGE_KEY = 'politex_sidebar_collapsed';

const PORTAL_META: Record<
  UserRole,
  {
    title: string;
    subtitle: string;
    badgeLabel: string;
    gradient: string;
    activeItem: string;
  }
> = {
  student: {
    title: 'Talaba kabineti',
    subtitle: "O'quv jarayoni va natijalar",
    badgeLabel: 'Talaba',
    gradient: 'from-indigo-600 via-blue-600 to-cyan-500',
    activeItem:
      'bg-gradient-to-r from-indigo-600 to-sky-500 text-white shadow-md shadow-indigo-500/25',
  },
  teacher: {
    title: "O'qituvchi kabineti",
    subtitle: 'Darslar, davomat va baholash',
    badgeLabel: "O'qituvchi",
    gradient: 'from-emerald-600 via-teal-600 to-cyan-500',
    activeItem:
      'bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-md shadow-emerald-500/25',
  },
  admin: {
    title: 'Admin boshqaruv',
    subtitle: 'Muassasa va tizim nazorati',
    badgeLabel: 'Administrator',
    gradient: 'from-violet-600 via-indigo-600 to-blue-600',
    activeItem:
      'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-500/25',
  },
};

export function DashboardLayout({ portal }: { portal: UserRole }) {
  const { user, profile, availablePortals, setActivePortal, logout } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    setActivePortal(portal);
  }, [portal, setActivePortal]);

  useEffect(() => {
    localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed));
  }, [collapsed]);

  useEffect(() => {
    let mounted = true;
    const loadUnread = async () => {
      try {
        const count = await communicationService.getUnreadCount();
        if (mounted) setUnreadCount(count);
      } catch {
        // Silent badge refresh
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
    setMobileOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems: NavItem[] = React.useMemo(() => {
    if (portal === 'student') {
      return [
        { to: '/student', label: 'Bosh sahifa', icon: <LayoutDashboard className="h-[18px] w-[18px]" />, end: true },
        { to: '/student/schedule', label: 'Dars jadvali', icon: <CalendarDays className="h-[18px] w-[18px]" /> },
        { to: '/student/grades', label: 'Baholar', icon: <BarChart3 className="h-[18px] w-[18px]" /> },
        { to: '/student/attendance', label: 'Davomat', icon: <UserCheck className="h-[18px] w-[18px]" /> },
        { to: '/student/assignments', label: 'Topshiriqlar', icon: <ClipboardList className="h-[18px] w-[18px]" /> },
        { to: '/student/rating', label: 'Reyting', icon: <Award className="h-[18px] w-[18px]" /> },
        { to: '/student/goals', label: 'Maqsadlar', icon: <Target className="h-[18px] w-[18px]" /> },
        { to: '/student/chat', label: 'Guruh chati', icon: <MessageSquare className="h-[18px] w-[18px]" /> },
        { to: '/student/library', label: 'Kutubxona', icon: <BookOpen className="h-[18px] w-[18px]" /> },
        { to: '/student/announcements', label: "E'lonlar", icon: <Megaphone className="h-[18px] w-[18px]" /> },
        {
          to: '/student/notifications',
          label: 'Bildirishnomalar',
          icon: <Bell className="h-[18px] w-[18px]" />,
          badge: unreadCount,
        },
        { to: '/student/profile', label: 'Profil & Sozlamalar', icon: <Settings className="h-[18px] w-[18px]" /> },
      ];
    }

    if (portal === 'teacher') {
      return [
        { to: '/teacher', label: 'Bosh sahifa', icon: <LayoutDashboard className="h-[18px] w-[18px]" />, end: true },
        { to: '/teacher/classes', label: 'Darslar va Guruhlar', icon: <GraduationCap className="h-[18px] w-[18px]" /> },
        { to: '/teacher/attendance', label: 'Davomat nazorati', icon: <CheckSquare className="h-[18px] w-[18px]" /> },
        { to: '/teacher/grading', label: 'Topshiriq & Baholash', icon: <ClipboardList className="h-[18px] w-[18px]" /> },
        { to: '/teacher/library', label: 'Kutubxona', icon: <BookOpen className="h-[18px] w-[18px]" /> },
        { to: '/teacher/announcements', label: "E'lonlar", icon: <Megaphone className="h-[18px] w-[18px]" /> },
        {
          to: '/teacher/notifications',
          label: 'Bildirishnomalar',
          icon: <Bell className="h-[18px] w-[18px]" />,
          badge: unreadCount,
        },
        { to: '/teacher/settings', label: 'Sozlamalar', icon: <Settings className="h-[18px] w-[18px]" /> },
      ];
    }

    return [
      { to: '/admin', label: 'Umumiy statistika', icon: <LayoutDashboard className="h-[18px] w-[18px]" />, end: true },
      { to: '/admin/users', label: 'Foydalanuvchilar', icon: <Users className="h-[18px] w-[18px]" /> },
      { to: '/admin/academic', label: 'Guruhlar va Fanlar', icon: <Compass className="h-[18px] w-[18px]" /> },
      { to: '/admin/announcements', label: "E'lonlar markazi", icon: <Megaphone className="h-[18px] w-[18px]" /> },
      { to: '/admin/library', label: 'Kutubxona & Media', icon: <BookOpen className="h-[18px] w-[18px]" /> },
      { to: '/admin/api-health', label: 'API & Schema', icon: <FileCode2 className="h-[18px] w-[18px]" /> },
      {
        to: '/admin/notifications',
        label: 'Bildirishnomalar',
        icon: <Bell className="h-[18px] w-[18px]" />,
        badge: unreadCount,
      },
      { to: '/admin/settings', label: 'Tizim sozlamalari', icon: <Settings className="h-[18px] w-[18px]" /> },
    ];
  }, [portal, unreadCount]);

  const meta = PORTAL_META[portal];
  const displayName = profile?.full_name || user?.username || 'Foydalanuvchi';

  return (
    <div className="min-h-screen bg-[#F3F6FB] text-slate-900 dark:bg-[#080C16] dark:text-slate-100">
      {/* Subtle ambient background accents */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-indigo-500/[0.06] blur-3xl dark:bg-indigo-500/[0.09]" />
        <div className="absolute top-1/3 -right-40 h-96 w-96 rounded-full bg-sky-500/[0.06] blur-3xl dark:bg-emerald-500/[0.07]" />
      </div>

      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/55 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div className="relative z-10 mx-auto flex max-w-[1600px] gap-4 p-3 sm:p-4 lg:gap-5 lg:p-5">
        {/* Floating Rounded Sidebar */}
        <aside
          className={`fixed inset-y-3 left-3 z-50 flex flex-col rounded-3xl border border-slate-200/80 bg-white/95 shadow-[0_14px_40px_-14px_rgba(15,23,42,0.16)] backdrop-blur-xl transition-all duration-300 ease-out lg:sticky lg:top-5 lg:h-[calc(100vh-2.5rem)] lg:translate-x-0 dark:border-white/[0.08] dark:bg-[#101726]/95 dark:shadow-[0_16px_44px_-16px_rgba(0,0,0,0.75)] ${
            mobileOpen ? 'translate-x-0' : '-translate-x-[115%]'
          } ${collapsed ? 'w-72 lg:w-[82px]' : 'w-72'}`}
        >
          {/* Sidebar Header */}
          <div
            className={`flex items-center border-b border-slate-100 px-4 py-4 dark:border-white/[0.07] ${
              collapsed ? 'lg:justify-center lg:px-2' : 'justify-between'
            }`}
          >
            <div className={collapsed ? 'lg:hidden' : 'min-w-0'}>
              <PolitexLogo showText subtitle={meta.title} />
            </div>
            {collapsed && (
              <div className="hidden lg:block">
                <PolitexLogo className="h-10 w-10" />
              </div>
            )}

            {/* Desktop collapse button */}
            {!collapsed && (
              <button
                onClick={() => setCollapsed(true)}
                title="Sidebarni yopish"
                className="hidden rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 lg:inline-flex dark:hover:bg-white/[0.06] dark:hover:text-slate-200"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            )}

            {/* Mobile close button */}
            <button
              onClick={() => setMobileOpen(false)}
              className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 lg:hidden dark:hover:bg-white/[0.06]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Expand button when collapsed */}
          {collapsed && (
            <div className="hidden justify-center pt-3 lg:flex">
              <button
                onClick={() => setCollapsed(false)}
                title="Sidebarni ochish"
                className="rounded-xl border border-slate-200/80 bg-slate-50 p-2 text-slate-500 transition-colors hover:border-indigo-300 hover:text-indigo-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:text-indigo-400"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Portal Banner / Switcher */}
          <div className={`px-3.5 pt-3.5 ${collapsed ? 'lg:px-2.5' : ''}`}>
            {collapsed ? (
              <div
                title={`${displayName} • ${meta.badgeLabel}`}
                className={`hidden h-11 w-full items-center justify-center rounded-2xl bg-gradient-to-br ${meta.gradient} text-white shadow-md lg:flex`}
              >
                <ShieldCheck className="h-5 w-5" />
              </div>
            ) : null}

            <div className={collapsed ? 'lg:hidden' : ''}>
              <div
                className={`rounded-2xl bg-gradient-to-br ${meta.gradient} p-3.5 text-white shadow-md`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-xs">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {meta.badgeLabel}
                  </span>
                  {profile?.group && (
                    <span className="text-[11px] font-semibold text-white/95">
                      {profile.group}
                    </span>
                  )}
                </div>
                <p className="mt-2 truncate text-sm font-bold">{displayName}</p>
                <p className="text-[11px] text-white/80">{meta.subtitle}</p>
              </div>

              {availablePortals.length > 1 && (
                <div className="mt-3 grid grid-cols-3 gap-1 rounded-2xl bg-slate-100 p-1 dark:bg-white/[0.05]">
                  {(['student', 'teacher', 'admin'] as UserRole[]).map((p) => {
                    const enabled = availablePortals.includes(p);
                    const active = portal === p;
                    return (
                      <button
                        key={p}
                        disabled={!enabled}
                        onClick={() => handlePortalSwitch(p)}
                        className={`rounded-xl py-1.5 text-[11px] font-semibold transition-all ${
                          active
                            ? 'bg-white text-indigo-600 shadow-xs dark:bg-[#192236] dark:text-indigo-300'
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
          </div>

          {/* Navigation links */}
          <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                title={collapsed ? item.label : undefined}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `relative flex items-center rounded-2xl text-sm font-medium transition-all duration-150 ${
                    collapsed
                      ? 'justify-between px-3.5 py-2.5 lg:justify-center lg:px-0 lg:py-3'
                      : 'justify-between px-3.5 py-2.5'
                  } ${
                    isActive
                      ? meta.activeItem
                      : 'text-slate-600 hover:bg-slate-100/90 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-slate-100'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <span className="shrink-0">{item.icon}</span>
                  <span className={collapsed ? 'lg:hidden' : ''}>{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <>
                    <span
                      className={`rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white ${
                        collapsed ? 'lg:hidden' : ''
                      }`}
                    >
                      {item.badge}
                    </span>
                    {collapsed && (
                      <span className="absolute top-2 right-2.5 hidden h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white lg:block dark:ring-[#101726]" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Footer logout */}
          <div className="border-t border-slate-100 p-3 dark:border-white/[0.07]">
            <button
              onClick={handleLogout}
              title={collapsed ? 'Tizimdan chiqish' : undefined}
              className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10 ${
                collapsed ? 'lg:justify-center lg:px-0' : ''
              }`}
            >
              <LogOut className="h-[18px] w-[18px] shrink-0" />
              <span className={collapsed ? 'lg:hidden' : ''}>Tizimdan chiqish</span>
            </button>
          </div>
        </aside>

        {/* Main Content Column */}
        <div className="flex min-w-0 flex-1 flex-col gap-4 lg:gap-5">
          {/* Floating Rounded Navbar (Topbar) */}
          <header className="sticky top-3 z-30 flex h-16 items-center justify-between gap-3 rounded-3xl border border-slate-200/80 bg-white/90 px-4 shadow-[0_8px_30px_-14px_rgba(15,23,42,0.12)] backdrop-blur-xl sm:top-4 sm:px-5 lg:top-5 dark:border-white/[0.08] dark:bg-[#101726]/90 dark:shadow-[0_12px_32px_-16px_rgba(0,0,0,0.7)]">
            <div className="flex items-center gap-2.5">
              {/* Mobile Sidebar Toggle */}
              <button
                onClick={() => setMobileOpen(true)}
                aria-label="Menyuni ochish"
                className="rounded-2xl border border-slate-200/80 bg-slate-50 p-2 text-slate-600 transition-colors hover:bg-slate-100 lg:hidden dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
              >
                <Menu className="h-5 w-5" />
              </button>

              {/* Desktop Sidebar Toggle */}
              <button
                onClick={() => setCollapsed((prev) => !prev)}
                title={collapsed ? 'Sidebarni ochish' : 'Sidebarni yopish'}
                className="hidden rounded-2xl border border-slate-200/80 bg-slate-50 p-2 text-slate-600 transition-colors hover:border-indigo-300 hover:bg-white hover:text-indigo-600 lg:inline-flex dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-indigo-400"
              >
                {collapsed ? (
                  <PanelLeftOpen className="h-4 w-4" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" />
                )}
              </button>

              {portal === 'student' ? (
                <button
                  onClick={() => setSearchOpen(true)}
                  className="flex items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/90 px-3.5 py-2 text-sm text-slate-500 transition-all hover:border-indigo-300 hover:bg-white sm:w-72 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400 dark:hover:border-indigo-500/40 dark:hover:bg-white/[0.07]"
                >
                  <Search className="h-4 w-4 shrink-0 text-indigo-500" />
                  <span className="truncate">Fan, topshiriq yoki kitob qidirish...</span>
                </button>
              ) : (
                <div className="hidden items-center gap-2.5 sm:flex">
                  <Badge variant="indigo">{meta.title}</Badge>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    3-Politexnikum Axborot Tizimi
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5">
              {/* Theme Switch Pill */}
              <button
                onClick={handleThemeToggle}
                title={darkMode ? "Yorug' rejimga o'tish" : "Qorong'i rejimga o'tish"}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200/80 bg-slate-50/90 px-3 py-2 text-xs font-semibold text-slate-700 transition-all hover:border-indigo-300 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:bg-white/[0.09]"
              >
                {darkMode ? (
                  <>
                    <Sun className="h-4 w-4 text-amber-400" />
                    <span className="hidden md:inline">Yorug'</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-4 w-4 text-indigo-600" />
                    <span className="hidden md:inline">Qorong'i</span>
                  </>
                )}
              </button>

              <button
                onClick={() => navigate(`/${portal}/notifications`)}
                className="relative rounded-2xl border border-slate-200/80 bg-slate-50/90 p-2.5 text-slate-600 transition-all hover:border-indigo-300 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:bg-white/[0.09]"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white shadow-sm">
                    {unreadCount}
                  </span>
                )}
              </button>

              <button
                onClick={() =>
                  navigate(portal === 'student' ? '/student/profile' : `/${portal}/settings`)
                }
                className="flex items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/90 py-1 pr-3 pl-1.5 transition-all hover:border-indigo-300 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:hover:bg-white/[0.09]"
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
          <main className="w-full flex-1 pb-6">
            <Outlet />
          </main>
        </div>
      </div>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
