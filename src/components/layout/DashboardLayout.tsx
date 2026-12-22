import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  CheckSquare,
  ChevronDown,
  ClipboardList,
  Compass,
  Globe2,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Sun,
  Target,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { PolitexLogo } from '@/assets/BrandMedia';
import { GlobalSearchModal } from '@/components/common/GlobalSearchModal';
import { Avatar, Badge, Modal } from '@/components/common/UI';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/context/ThemeContext';
import { userService } from '@/services';
import { LanguageEnum, UserRole } from '@/types';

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
    activeItem: string;
    activeIconBg: string;
  }
> = {
  student: {
    activeItem:
      'bg-gradient-to-r from-indigo-600 to-sky-500 text-white shadow-md shadow-indigo-500/25',
    activeIconBg: 'bg-white/20 text-white',
  },
  teacher: {
    activeItem:
      'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25',
    activeIconBg: 'bg-white/20 text-white',
  },
  admin: {
    activeItem:
      'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-500/25',
    activeIconBg: 'bg-white/20 text-white',
  },
};

export function DashboardLayout({ portal }: { portal: UserRole }) {
  const { user, profile, availablePortals, setActivePortal, logout } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const langMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setActivePortal(portal);
  }, [portal, setActivePortal]);

  useEffect(() => {
    localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed));
  }, [collapsed]);

  // Close mobile drawer on route change or desktop resize so backdrop never lingers
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Close language popover on outside click / Escape
  useEffect(() => {
    if (!languageOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLanguageOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLanguageOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [languageOpen]);

  // Global Ctrl+K / Cmd+K shortcut for Student search
  useEffect(() => {
    if (portal !== 'student') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [portal]);

  useEffect(() => {
    const onUnreadUpdate = (event: Event) => {
      const detail = (event as CustomEvent<number>).detail;
      if (typeof detail === 'number') {
        setUnreadCount(detail);
      }
    };
    window.addEventListener('notifications:unread', onUnreadUpdate);
    return () => window.removeEventListener('notifications:unread', onUnreadUpdate);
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

  const handleLanguageChange = async (next: LanguageEnum) => {
    setLanguage(next);
    try {
      await userService.updateSettings({ language: next });
    } catch {
      // Keep the language locally even if the backend settings request fails.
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
        { to: '/student', label: t('home'), icon: <LayoutDashboard className="h-[17px] w-[17px]" />, end: true },
        { to: '/student/schedule', label: t('schedule'), icon: <CalendarDays className="h-[17px] w-[17px]" /> },
        { to: '/student/grades', label: t('grades'), icon: <BarChart3 className="h-[17px] w-[17px]" /> },
        { to: '/student/attendance', label: t('attendance'), icon: <UserCheck className="h-[17px] w-[17px]" /> },
        { to: '/student/assignments', label: t('assignments'), icon: <ClipboardList className="h-[17px] w-[17px]" /> },
        { to: '/student/rating', label: t('rating'), icon: <Award className="h-[17px] w-[17px]" /> },
        { to: '/student/goals', label: t('goals'), icon: <Target className="h-[17px] w-[17px]" /> },
        { to: '/student/library', label: t('library'), icon: <BookOpen className="h-[17px] w-[17px]" /> },
        { to: '/student/announcements', label: t('announcements'), icon: <Megaphone className="h-[17px] w-[17px]" /> },
        {
          to: '/student/notifications',
          label: t('notifications'),
          icon: <Bell className="h-[17px] w-[17px]" />,
          badge: unreadCount,
        },
        { to: '/student/profile', label: t('profileSettings'), icon: <Settings className="h-[17px] w-[17px]" /> },
      ];
    }

    if (portal === 'teacher') {
      return [
        { to: '/teacher', label: t('home'), icon: <LayoutDashboard className="h-[17px] w-[17px]" />, end: true },
        { to: '/teacher/classes', label: t('teacherClasses'), icon: <GraduationCap className="h-[17px] w-[17px]" /> },
        { to: '/teacher/attendance', label: t('teacherAttendance'), icon: <CheckSquare className="h-[17px] w-[17px]" /> },
        { to: '/teacher/grading', label: t('teacherGrading'), icon: <ClipboardList className="h-[17px] w-[17px]" /> },
        { to: '/teacher/library', label: t('library'), icon: <BookOpen className="h-[17px] w-[17px]" /> },
        { to: '/teacher/announcements', label: t('announcements'), icon: <Megaphone className="h-[17px] w-[17px]" /> },
        {
          to: '/teacher/notifications',
          label: t('notifications'),
          icon: <Bell className="h-[17px] w-[17px]" />,
          badge: unreadCount,
        },
        { to: '/teacher/settings', label: t('settings'), icon: <Settings className="h-[17px] w-[17px]" /> },
      ];
    }

    return [
      { to: '/admin', label: t('adminOverview'), icon: <LayoutDashboard className="h-[17px] w-[17px]" />, end: true },
      { to: '/admin/users', label: t('users'), icon: <Users className="h-[17px] w-[17px]" /> },
      { to: '/admin/academic', label: t('academic'), icon: <Compass className="h-[17px] w-[17px]" /> },
      { to: '/admin/announcements', label: t('announcementCenter'), icon: <Megaphone className="h-[17px] w-[17px]" /> },
      { to: '/admin/library', label: t('libraryMedia'), icon: <BookOpen className="h-[17px] w-[17px]" /> },
      {
        to: '/admin/notifications',
        label: t('notifications'),
        icon: <Bell className="h-[17px] w-[17px]" />,
        badge: unreadCount,
      },
      { to: '/admin/settings', label: t('systemSettings'), icon: <Settings className="h-[17px] w-[17px]" /> },
    ];
  }, [portal, unreadCount, t]);

  const meta = PORTAL_META[portal];
  const portalTitle =
    portal === 'student'
      ? t('studentPortal')
      : portal === 'teacher'
        ? t('teacherPortal')
        : t('adminPortal');
  const displayName = profile?.full_name || user?.username || 'Foydalanuvchi';

  return (
    <div className="app-grid dashboard-shell min-h-screen text-slate-900 dark:text-slate-100">
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/55 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div className="relative z-10 mx-auto flex max-w-[1600px] gap-4 p-3 sm:p-4 lg:gap-5 lg:p-5">
        {/* Floating Rounded Sidebar */}
        <aside
          className={`fixed inset-y-3 left-3 z-50 flex flex-col rounded-[28px] border border-slate-200/85 bg-white/95 shadow-[0_20px_50px_-24px_rgba(15,23,42,0.24)] ring-1 ring-indigo-500/[0.04] transition-all duration-300 ease-out lg:fixed lg:inset-y-auto lg:top-5 lg:left-5 lg:h-[calc(100vh-2.5rem)] lg:translate-x-0 dark:border-white/[0.08] dark:bg-[#0d1526] dark:shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)] dark:ring-indigo-400/10 ${
            mobileOpen ? 'translate-x-0' : '-translate-x-[120%]'
          } ${collapsed ? 'w-72 lg:w-[84px]' : 'w-72'}`}
        >
          {/* Sidebar Header */}
          <div
            className={`flex items-center border-b border-slate-100 px-4 py-4 dark:border-white/[0.08] ${
              collapsed ? 'lg:justify-center lg:px-2' : 'justify-between'
            }`}
          >
            <div className={collapsed ? 'lg:hidden' : 'min-w-0'}>
              <PolitexLogo showText subtitle={portalTitle} />
            </div>
            {collapsed && (
              <div className="hidden lg:block">
                <PolitexLogo className="h-10 w-10" />
              </div>
            )}

            {!collapsed && (
              <button
                onClick={() => setCollapsed(true)}
                title="Sidebarni yopish"
                className="hidden rounded-xl p-2 text-slate-400 transition-colors hover:bg-indigo-50 hover:text-indigo-600 lg:inline-flex dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            )}

            <button
              onClick={() => setMobileOpen(false)}
              aria-label="Menyuni yopish"
              className="rounded-xl p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 lg:hidden dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300"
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
                className="rounded-xl border border-slate-200/80 bg-slate-50 p-2 text-slate-500 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Portal Switcher (only if user has multiple roles) */}
          {availablePortals.length > 1 && (
            <div className={`px-3.5 pt-3.5 ${collapsed ? 'lg:hidden' : ''}`}>
              <div className="grid grid-cols-3 gap-1 rounded-2xl bg-slate-100 p-1 dark:bg-white/[0.05]">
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
            </div>
          )}

          {/* Navigation links */}
          <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                title={collapsed ? item.label : undefined}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `group relative flex items-center rounded-2xl text-sm font-semibold transition-all duration-150 ${
                    collapsed
                      ? 'justify-between px-3 py-2 lg:justify-center lg:px-0 lg:py-2.5'
                      : 'justify-between px-3 py-2'
                  } ${
                    isActive
                      ? meta.activeItem
                      : 'text-slate-600 hover:bg-slate-100/90 hover:text-slate-900 dark:text-slate-300/85 dark:hover:bg-white/[0.06] dark:hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors ${
                          isActive
                            ? meta.activeIconBg
                            : 'bg-slate-100/90 text-slate-500 group-hover:bg-indigo-50 group-hover:text-indigo-600 dark:bg-white/[0.05] dark:text-slate-400 dark:group-hover:bg-indigo-500/20 dark:group-hover:text-indigo-300'
                        }`}
                      >
                        {item.icon}
                      </span>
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
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Footer logout */}
          <div className="border-t border-slate-100 p-3 dark:border-white/[0.08]">
            <button
              onClick={() => setLogoutOpen(true)}
              title={collapsed ? t('logout') : undefined}
              className={`group flex w-full items-center gap-3 rounded-2xl border border-rose-200/80 bg-rose-50/70 px-3 py-2 text-sm font-semibold text-rose-600 transition-all duration-200 hover:border-rose-500 hover:bg-rose-500 hover:text-white hover:shadow-md hover:shadow-rose-500/20 dark:border-rose-500/20 dark:bg-rose-500/[0.08] dark:text-rose-300 dark:hover:border-rose-500 dark:hover:bg-rose-600 dark:hover:text-white ${
                collapsed ? 'lg:justify-center lg:px-0' : ''
              }`}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-600 transition-colors group-hover:bg-white/20 group-hover:text-white dark:bg-rose-500/20 dark:text-rose-300">
                <LogOut className="h-4 w-4" />
              </span>
              <span className={collapsed ? 'lg:hidden' : ''}>{t('logout')}</span>
            </button>
          </div>
        </aside>

        {/* Main Content Column */}
        <div
          className={`flex min-w-0 flex-1 flex-col gap-4 lg:ml-0 lg:gap-5 ${
            collapsed ? 'lg:pl-[104px]' : 'lg:pl-[304px]'
          }`}
        >
          {/* Floating Rounded Navbar (Topbar) */}
          <header className="sticky top-2 z-30 flex h-14 min-w-0 items-center justify-between gap-1.5 rounded-[22px] border border-slate-200/80 bg-white/95 px-2.5 shadow-[0_14px_40px_-24px_rgba(15,23,42,0.26)] ring-1 ring-indigo-500/[0.04] sm:top-4 sm:h-16 sm:gap-3 sm:rounded-[26px] sm:px-5 lg:top-5 dark:border-white/[0.08] dark:bg-[#101726]/95 dark:shadow-[0_16px_40px_-18px_rgba(0,0,0,0.72)] dark:ring-indigo-400/10">
            <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-2.5">
              {/* Mobile Sidebar Toggle */}
              <button
                onClick={() => setMobileOpen(true)}
                aria-label="Menyuni ochish"
                className="inline-flex shrink-0 rounded-2xl border border-slate-200/80 bg-slate-50 p-2 text-slate-600 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 lg:hidden dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/[0.10] dark:hover:text-indigo-200"
              >
                <Menu className="h-5 w-5" />
              </button>

              {/* Desktop Sidebar Toggle */}
              <button
                onClick={() => setCollapsed((prev) => !prev)}
                title={collapsed ? 'Sidebarni ochish' : 'Sidebarni yopish'}
                className="hidden rounded-2xl border border-slate-200/80 bg-slate-50 p-2 text-slate-600 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600 lg:inline-flex dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-indigo-500/[0.10] dark:hover:text-indigo-400"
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
                  className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-slate-50/90 px-3 py-2 text-sm text-slate-500 transition-all hover:border-indigo-300 hover:bg-indigo-50/70 sm:w-80 sm:flex-none sm:px-3.5 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/[0.08]"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <Search className="h-4 w-4 shrink-0 text-indigo-500" />
                    <span className="truncate">{t('search')}</span>
                  </span>
                  <kbd className="hidden rounded-lg border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-400 sm:inline-block dark:border-white/10 dark:bg-white/[0.06]">
                    Ctrl K
                  </kbd>
                </button>
              ) : (
                <div className="hidden items-center gap-2.5 sm:flex">
                  <Badge variant={portal === 'teacher' ? 'sky' : 'indigo'}>
                    {portalTitle}
                  </Badge>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    3-Politexnikum Axborot Tizimi
                  </span>
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
              <div className="relative" ref={langMenuRef}>
                <button
                  type="button"
                  aria-label={t('language')}
                  aria-expanded={languageOpen}
                  onClick={() => setLanguageOpen((open) => !open)}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-2xl border px-2.5 text-xs font-extrabold transition-all sm:h-10 sm:px-3 ${
                    languageOpen
                      ? 'border-indigo-400 bg-indigo-50 text-indigo-700 shadow-sm shadow-indigo-500/10 dark:border-indigo-400/60 dark:bg-indigo-500/15 dark:text-indigo-200'
                      : 'border-slate-200/80 bg-slate-50/90 text-slate-600 hover:border-indigo-300 hover:bg-indigo-50/70 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:bg-indigo-500/[0.10]'
                  }`}
                >
                  <Globe2 className="h-4 w-4 text-indigo-500" />
                  <span>{language.toUpperCase()}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
                      languageOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {languageOpen && (
                  <div className="absolute top-[calc(100%+0.5rem)] right-0 z-50 w-44 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-[0_18px_45px_-18px_rgba(15,23,42,0.38)] dark:border-white/10 dark:bg-[#101726] dark:shadow-[0_18px_45px_-18px_rgba(0,0,0,0.75)]">
                    <div className="px-2.5 pt-1.5 pb-2 text-[10px] font-bold tracking-[0.16em] text-slate-400 uppercase dark:text-slate-500">
                      {t('language')}
                    </div>
                    {([
                      ['uz', 'O‘zbekcha', 'UZ'],
                      ['ru', 'Русский', 'RU'],
                      ['en', 'English', 'EN'],
                    ] as const).map(([code, label, short]) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => {
                          setLanguageOpen(false);
                          void handleLanguageChange(code);
                        }}
                        className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm transition-colors ${
                          language === code
                            ? 'bg-indigo-50 font-bold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200'
                            : 'text-slate-600 hover:bg-indigo-50/80 hover:text-indigo-700 dark:text-slate-300 dark:hover:bg-indigo-500/[0.10] dark:hover:text-indigo-200'
                        }`}
                      >
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-[10px] font-extrabold text-slate-500 dark:bg-white/[0.08] dark:text-slate-300">
                          {short}
                        </span>
                        <span className="flex-1">{label}</span>
                        {language === code && (
                          <Check className="h-4 w-4 text-indigo-600 dark:text-indigo-300" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Theme Switch Pill */}
              <button
                onClick={handleThemeToggle}
                aria-label={darkMode ? "Yorug' rejimga o'tish" : "Qorong'i rejimga o'tish"}
                title={darkMode ? "Yorug' rejim" : "Qorong'i rejim"}
                className="inline-flex h-9 w-9 items-center justify-center rounded-2xl border border-slate-200/80 bg-slate-50/90 text-slate-700 transition-all hover:border-indigo-300 hover:bg-indigo-50/70 sm:h-10 sm:w-10 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:bg-indigo-500/[0.10]"
              >
                {darkMode ? (
                  <Sun className="h-4 w-4 text-amber-400" />
                ) : (
                  <Moon className="h-4 w-4 text-indigo-600" />
                )}
              </button>

              <button
                onClick={() => navigate(`/${portal}/notifications`)}
                aria-label={t('notifications')}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-2xl border border-slate-200/80 bg-slate-50/90 text-slate-600 transition-all hover:border-indigo-300 hover:bg-indigo-50/70 sm:h-10 sm:w-10 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:bg-indigo-500/[0.10]"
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
                className="flex items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/90 py-1 pr-2.5 pl-1.5 transition-all hover:border-indigo-300 hover:bg-indigo-50/70 sm:pr-3 dark:border-white/10 dark:bg-white/[0.05] dark:hover:bg-indigo-500/[0.10]"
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
          <main className="dashboard-content w-full flex-1 pb-6">
            <Outlet />
          </main>
        </div>
      </div>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />

      <Modal
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        title={t('logout')}
        subtitle="Joriy sessiyani yakunlashni tasdiqlang."
        maxWidth="max-w-md"
      >
        <div className="space-y-5">
          <div className="flex items-start gap-3 rounded-2xl border border-rose-100 bg-rose-50/80 p-4 text-sm leading-6 text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-200">
            <LogOut className="mt-1 h-4 w-4 shrink-0" />
            <span>
              Tizimdan chiqsangiz, dashboardga kirish uchun qaytadan login qilishingiz kerak bo‘ladi.
            </span>
          </div>
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setLogoutOpen(false)}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08]"
            >
              <X className="h-4 w-4" />
              {t('cancel')}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-rose-600 to-rose-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-rose-500/25 transition-all hover:from-rose-700 hover:to-rose-600"
            >
              <LogOut className="h-4 w-4" />
              {t('logout')}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
