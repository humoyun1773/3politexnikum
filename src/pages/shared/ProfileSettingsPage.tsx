import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  Bell,
  Camera,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Globe,
  Hash,
  ImagePlus,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Moon,
  Save,
  Settings as SettingsIcon,
  ShieldCheck,
  SlidersHorizontal,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import { Avatar, Badge, Card, PageHeader } from '@/components/common/UI';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/context/ThemeContext';
import { useToast } from '@/context/ToastContext';
import { getApiErrorMessage, userService } from '@/services';
import { LanguageEnum, UserSettings } from '@/types';
import { formatBytes, validateMediaFile } from '@/utils/media';

export function ProfileSettingsPage({
  showStudentProfile = true,
}: {
  showStudentProfile?: boolean;
}) {
  const { user, profile, refreshProfile, refreshMe } = useAuth();
  const { darkMode, setDarkMode } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const toast = useToast();

  // Profile form (Student via /api/me/)
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Settings form (/api/settings/)
  const [settings, setSettings] = useState<UserSettings>({
    language: 'uz',
    dark_mode: darkMode,
    notifications_enabled: true,
    email_notifications: false,
    deadline_reminders: true,
    grade_notifications: true,
  });
  const [savingSettings, setSavingSettings] = useState(false);

  // Password form (/api/settings/change-password/)
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showOldPw, setShowOldPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (profile?.full_name) {
      const parts = profile.full_name.trim().split(/\s+/);
      setFirstName(parts[0] || '');
      setLastName(parts.slice(1).join(' ') || '');
    }
  }, [profile]);

  useEffect(() => {
    let mounted = true;
    const loadPageData = async () => {
      try {
        if (!user) {
          await refreshMe();
        }
        if (showStudentProfile && !profile) {
          await refreshProfile();
        }
        const data = await userService.getSettings();
        if (mounted) {
          setSettings((prev) => ({ ...prev, ...data }));
          if (data.language) setLanguage(data.language);
          if (typeof data.dark_mode === 'boolean') {
            setDarkMode(data.dark_mode);
          }
        }
      } catch {
        // Fallback to local state
      }
    };
    void loadPageData();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showStudentProfile]);

  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreview(null);
      return;
    }
    const url = URL.createObjectURL(avatarFile);
    setAvatarPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [avatarFile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await userService.updateProfile({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        ...(avatarFile ? { avatar: avatarFile } : {}),
      });
      await refreshProfile();
      setAvatarFile(null);
      toast.success('Profil muvaffaqiyatli yangilandi');
    } catch (err) {
      toast.error('Profilni saqlashda xatolik', getApiErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const updated = await userService.updateSettings(settings);
      setSettings((prev) => ({ ...prev, ...updated }));
      if (typeof updated.dark_mode === 'boolean') {
        setDarkMode(updated.dark_mode);
      }
      if (updated.language) setLanguage(updated.language);
      toast.success('Tizim sozlamalari saqlandi');
    } catch (err) {
      toast.error('Sozlamalarni saqlashda xatolik', getApiErrorMessage(err));
    } finally {
      setSavingSettings(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword || !newPassword) {
      toast.error('Joriy va yangi parolni kiriting');
      return;
    }
    if (newPassword.length < 8) {
      toast.error('Yangi parol kamida 8 ta belgidan iborat bo‘lishi kerak');
      return;
    }
    if (oldPassword === newPassword) {
      toast.error('Yangi parol eski paroldan farq qilishi kerak');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Yangi parol tasdig‘i mos kelmadi');
      return;
    }
    setSavingPassword(true);
    try {
      await userService.changePassword({
        old_password: oldPassword,
        new_password: newPassword,
      });
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Parol muvaffaqiyatli yangilandi');
    } catch (err) {
      toast.error("Parolni o'zgartirib bo'lmadi", getApiErrorMessage(err));
    } finally {
      setSavingPassword(false);
    }
  };

  const roleLabel =
    user?.role === 'admin'
      ? 'Administrator'
      : user?.role === 'teacher'
        ? "O'qituvchi"
        : 'Talaba';
  const passwordLongEnough = newPassword.length >= 8;
  const passwordsMatch = Boolean(newPassword) && newPassword === confirmPassword;

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        title="Profil va Sozlamalar"
        subtitle="API hisob ma'lumotlari, avatar yuklash, parolni yangilash va tizim sozlamalari"
        icon={<SettingsIcon className="h-5 w-5" />}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {user?.username && (
              <Badge variant="indigo" className="px-3 py-1">
                <User className="h-3.5 w-3.5" /> @{user.username}
              </Badge>
            )}
            <Badge variant="sky" className="px-3 py-1">
              <ShieldCheck className="h-3.5 w-3.5" /> {roleLabel}
            </Badge>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Account & Profile Card */}
        <Card className="flex flex-col justify-between lg:col-span-7">
          <div>
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-white/[0.08]">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                  <UserCheck className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="font-display text-base font-bold">
                    Hisob va Shaxsiy profil
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {showStudentProfile
                      ? 'GET / PATCH /api/me/ va /api/auth/me/ orqali ulangan'
                      : 'GET /api/auth/me/ orqali ulangan hisob ma’lumotlari'}
                  </p>
                </div>
              </div>
              {user?.id && (
                <Badge variant="neutral">
                  <Hash className="h-3 w-3" /> ID: {user.id}
                </Badge>
              )}
            </div>

            {/* Identity & Avatar Header */}
            <div className="mt-5 flex flex-wrap items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 dark:border-white/[0.07] dark:bg-white/[0.03]">
              <div className="relative">
                <Avatar
                  src={avatarPreview || profile?.avatar}
                  name={profile?.full_name || user?.username}
                  size="xl"
                />
                {showStudentProfile && (
                  <>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      title="Rasm tanlash"
                      className="absolute -right-1 -bottom-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-indigo-600 text-white shadow-md transition-colors hover:bg-indigo-700 dark:border-slate-900"
                    >
                      <Camera className="h-4 w-4" />
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const chosen = e.target.files?.[0] || null;
                        if (!chosen) return;
                        const check = validateMediaFile(chosen, 'image/*', 5);
                        if (!check.valid) {
                          toast.error('Rasm mos kelmadi', check.error);
                          e.target.value = '';
                          return;
                        }
                        setAvatarFile(chosen);
                      }}
                    />
                  </>
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="truncate font-display text-lg font-extrabold text-slate-900 dark:text-white">
                  {profile?.full_name || user?.username || 'Foydalanuvchi'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant="indigo">@{user?.username || '—'}</Badge>
                  <Badge variant="sky">{roleLabel}</Badge>
                  {profile?.student_id && (
                    <Badge variant="neutral">ID: {profile.student_id}</Badge>
                  )}
                  {profile?.group && <Badge variant="indigo">{profile.group}</Badge>}
                  {profile?.course && <Badge variant="sky">{profile.course}-kurs</Badge>}
                </div>
                {profile?.direction && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {profile.direction}
                  </p>
                )}
              </div>
            </div>

            {showStudentProfile ? (
              <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <User className="h-3.5 w-3.5 text-indigo-500" />
                      Foydalanuvchi nomi (Username)
                    </label>
                    <input
                      value={user?.username || ''}
                      readOnly
                      disabled
                      className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm font-medium text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400"
                    />
                    <p className="mt-1 text-[11px] text-slate-400">
                      Username API da o'zgarmas (faqat o'qish uchun: /api/auth/me/)
                    </p>
                  </div>

                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <ImagePlus className="h-3.5 w-3.5 text-sky-500" />
                      Profil rasmi (Avatar)
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/60 px-3.5 py-2.5 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100/70 dark:border-indigo-400/30 dark:bg-indigo-500/10 dark:text-indigo-300"
                      >
                        <Camera className="h-4 w-4" />
                        {avatarFile ? avatarFile.name : 'Rasm yuklash (PNG/JPG, 5MB)'}
                      </button>
                      {avatarFile && (
                        <button
                          type="button"
                          onClick={() => setAvatarFile(null)}
                          className="rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-rose-600 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
                          title="Tanlovni bekor qilish"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    {avatarFile && (
                      <p className="mt-1 text-[11px] text-indigo-600 dark:text-sky-400">
                        Hajmi: {formatBytes(avatarFile.size)} — Saqlash tugmasini bosing
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Ism (first_name)
                    </label>
                    <input
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      maxLength={150}
                      placeholder="Ismingiz"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-indigo-500 focus:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Familiya (last_name)
                    </label>
                    <input
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      maxLength={150}
                      placeholder="Familiyangiz"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-indigo-500 focus:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <span className="text-xs text-slate-400">
                    Saqlanganda <code className="font-semibold">PATCH /api/me/</code> ga yuboriladi
                  </span>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition-all hover:from-indigo-700 hover:to-blue-700 disabled:opacity-60"
                  >
                    {savingProfile ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    Profilni saqlash
                  </button>
                </div>
              </form>
            ) : (
              <div className="mt-5 space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-white/[0.07] dark:bg-white/[0.03]">
                    <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                      Username (/api/auth/me/)
                    </p>
                    <p className="mt-1 font-display text-sm font-bold text-slate-900 dark:text-white">
                      @{user?.username || '—'}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-white/[0.07] dark:bg-white/[0.03]">
                    <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                      Rol va ruxsatlar
                    </p>
                    <p className="mt-1 font-display text-sm font-bold text-indigo-600 dark:text-sky-400">
                      {user?.roles?.length ? user.roles.join(', ') : roleLabel}
                    </p>
                  </div>
                </div>
                <div className="rounded-2xl border border-sky-200/80 bg-sky-50/70 p-3.5 text-xs leading-relaxed text-sky-800 dark:border-sky-500/20 dark:bg-sky-500/10 dark:text-sky-200">
                  API spetsifikatsiyasiga ko‘ra <code className="font-semibold">PATCH /api/me/</code> (ism, familiya va rasm yuklash) faqat talaba profili uchun mavjud; o‘qituvchi va admin hisoblari uchun esa til, ko‘rinish va parol almashtirish API lari to‘liq faol.
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* System Settings Card */}
        <Card className="lg:col-span-5">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4 dark:border-white/[0.08]">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300">
              <SlidersHorizontal className="h-4 w-4" />
            </span>
            <div>
              <h3 className="font-display text-base font-bold">{t('systemSettings')}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                GET / PATCH /api/settings/
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveSettings} className="mt-5 space-y-3.5">
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <Globe className="h-3.5 w-3.5 text-indigo-500" />
                {t('language')}
              </label>
              <select
                value={language}
                onChange={(e) => {
                  const next = e.target.value as LanguageEnum;
                  setLanguage(next);
                  setSettings((prev) => ({
                    ...prev,
                    language: next,
                  }));
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
              >
                <option value="uz">O'zbekcha</option>
                <option value="ru">Русский</option>
                <option value="en">English</option>
              </select>
            </div>

            {[
              {
                key: 'dark_mode',
                label: "Qorong'i rejim (Dark Mode)",
                icon: <Moon className="h-4 w-4 text-indigo-500" />,
              },
              {
                key: 'notifications_enabled',
                label: 'Bildirishnomalarni yoqish',
                icon: <Bell className="h-4 w-4 text-sky-500" />,
              },
              {
                key: 'email_notifications',
                label: 'Email xabarnomalar',
                icon: <Mail className="h-4 w-4 text-blue-500" />,
              },
              {
                key: 'deadline_reminders',
                label: 'Muddat eslatmalari',
                icon: <Clock className="h-4 w-4 text-amber-500" />,
              },
              {
                key: 'grade_notifications',
                label: 'Baho qo‘yilganda xabar berish',
                icon: <Award className="h-4 w-4 text-violet-500" />,
              },
            ].map((item) => {
              const checked = Boolean(settings[item.key as keyof UserSettings]);
              return (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/50 px-3.5 py-2.5 transition-colors hover:border-indigo-200 hover:bg-indigo-50/40 dark:border-white/[0.07] dark:bg-white/[0.02] dark:hover:bg-white/[0.05]"
                >
                  <span className="flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                    {item.icon}
                    {item.label}
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    onClick={() => {
                      const next = !checked;
                      setSettings((prev) => ({ ...prev, [item.key]: next }));
                      if (item.key === 'dark_mode') setDarkMode(next);
                    }}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                      checked
                        ? 'bg-indigo-600'
                        : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                        checked ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </label>
              );
            })}

            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-500/20 transition-all hover:from-blue-700 hover:to-sky-600 disabled:opacity-60"
            >
              {savingSettings ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Sozlamalarni saqlash
            </button>
          </form>
        </Card>

        {/* Change Password Card */}
        <Card className="lg:col-span-12">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-white/[0.08]">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300">
                <KeyRound className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-display text-base font-bold">
                  Parolni o'zgartirish
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  POST /api/settings/change-password/ — joriy parolni tasdiqlab yangi parol o'rnating
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Badge variant={passwordLongEnough ? 'indigo' : 'neutral'}>
                <CheckCircle2 className="h-3 w-3" /> Kamida 8 belgi
              </Badge>
              <Badge variant={passwordsMatch ? 'sky' : 'neutral'}>
                <CheckCircle2 className="h-3 w-3" /> Tasdiq mos
              </Badge>
            </div>
          </div>

          <form
            onSubmit={handleChangePassword}
            className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end"
          >
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <Lock className="h-3.5 w-3.5 text-slate-400" />
                Joriy parol (old_password)
              </label>
              <div className="relative">
                <input
                  type={showOldPw ? 'text' : 'password'}
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-10 pl-3.5 text-sm outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowOldPw((v) => !v)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showOldPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <KeyRound className="h-3.5 w-3.5 text-indigo-500" />
                Yangi parol (new_password)
              </label>
              <div className="relative">
                <input
                  type={showNewPw ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Kamida 8 belgi"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-10 pl-3.5 text-sm outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPw((v) => !v)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showNewPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <KeyRound className="h-3.5 w-3.5 text-sky-500" />
                Parolni tasdiqlang
              </label>
              <div className="relative">
                <input
                  type={showConfirmPw ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Qayta kiriting"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-10 pl-3.5 text-sm outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPw((v) => !v)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showConfirmPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="inline-flex h-[42px] items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 px-5 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition-all hover:from-indigo-700 hover:to-blue-700 disabled:opacity-60"
            >
              {savingPassword ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <KeyRound className="h-4 w-4" />
              )}
              Parolni yangilash
            </button>
          </form>
        </Card>
      </div>
    </div>
  );
}
