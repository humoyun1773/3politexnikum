import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  Bell,
  Camera,
  Clock,
  Globe,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Moon,
  Save,
  Settings as SettingsIcon,
  X,
  User,
} from 'lucide-react';
import { Avatar, Badge, Card, PageHeader } from '@/components/common/UI';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/context/ThemeContext';
import { useToast } from '@/context/ToastContext';
import { getApiErrorMessage, userService } from '@/services';
import { LanguageEnum, UserSettings } from '@/types';
import { formatBytes, validateMediaFile } from '@/utils/media';

export function ProfileSettingsPage({ showStudentProfile = true }: { showStudentProfile?: boolean }) {
  const { user, profile, refreshProfile } = useAuth();
  const { darkMode, setDarkMode } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const toast = useToast();

  // Profile form (Student)
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Settings form
  const [settings, setSettings] = useState<UserSettings>({
    language: 'uz',
    dark_mode: darkMode,
    notifications_enabled: true,
    email_notifications: false,
    deadline_reminders: true,
    grade_notifications: true,
  });
  const [savingSettings, setSavingSettings] = useState(false);

  // Password form
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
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
      toast.success('Profil yangilandi');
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
      toast.success('Sozlamalar saqlandi');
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

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        title="Profil va Sozlamalar"
        subtitle="Shaxsiy ma'lumotlar, media avatar, interfeys tili va xavfsizlik"
        icon={<SettingsIcon className="h-5 w-5" />}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {showStudentProfile && (
          <Card className="lg:col-span-7">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
              <User className="h-5 w-5 text-indigo-500" />
              <h3 className="font-display text-base font-bold">Shaxsiy profil</h3>
            </div>

            <form onSubmit={handleSaveProfile} className="mt-5 space-y-5">
              <div className="flex flex-wrap items-center gap-4">
                <div className="relative">
                  <Avatar
                    src={avatarPreview || profile?.avatar}
                    name={profile?.full_name || user?.username}
                    size="xl"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute -right-1 -bottom-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-indigo-600 text-white shadow-md hover:bg-indigo-700 dark:border-slate-900"
                  >
                    <Camera className="h-4 w-4" />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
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
                </div>
                <div className="space-y-1">
                  <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {profile?.full_name || user?.username}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {profile?.student_id && (
                      <Badge variant="indigo">ID: {profile.student_id}</Badge>
                    )}
                    {profile?.group && <Badge variant="emerald">{profile.group}</Badge>}
                    {profile?.course && <Badge variant="sky">{profile.course}-kurs</Badge>}
                  </div>
                  {profile?.direction && (
                    <p className="text-xs text-slate-500">{profile.direction}</p>
                  )}
                  {avatarFile && (
                    <div className="mt-1 flex items-center gap-2 text-xs text-indigo-600 dark:text-indigo-400">
                      <span>
                        Tanlandi: {avatarFile.name} ({formatBytes(avatarFile.size)})
                      </span>
                      <button
                        type="button"
                        onClick={() => setAvatarFile(null)}
                        className="inline-flex items-center gap-1 font-semibold text-rose-500 hover:underline"
                      >
                        <X className="h-3.5 w-3.5" />
                        Bekor qilish
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Ism
                  </label>
                  <input
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Familiya
                  </label>
                  <input
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {savingProfile ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Profilni saqlash
              </button>
            </form>
          </Card>
        )}

        {/* Settings */}
        <Card className={showStudentProfile ? 'lg:col-span-5' : 'lg:col-span-12'}>
          <div className="flex items-center gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
            <SettingsIcon className="h-5 w-5 text-indigo-500" />
            <h3 className="font-display text-base font-bold">{t('systemSettings')}</h3>
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
            Interfeys ko‘rinishi va xabarnomalarni o‘zingizga moslang.
          </p>

          <form onSubmit={handleSaveSettings} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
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
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="uz">O'zbekcha</option>
                <option value="ru">Русский</option>
                <option value="en">English</option>
              </select>
            </div>

            {[
              { key: 'dark_mode', label: "Qorong'i rejim (Dark Mode)", icon: <Moon className="h-4 w-4 text-indigo-500" /> },
              { key: 'notifications_enabled', label: 'Bildirishnomalarni yoqish', icon: <Bell className="h-4 w-4 text-sky-500" /> },
              { key: 'email_notifications', label: 'Email xabarnomalar', icon: <Mail className="h-4 w-4 text-emerald-500" /> },
              { key: 'deadline_reminders', label: 'Muddat eslatmalari', icon: <Clock className="h-4 w-4 text-amber-500" /> },
              { key: 'grade_notifications', label: 'Baho qo‘yilganda xabar berish', icon: <Award className="h-4 w-4 text-violet-500" /> },
            ].map((item) => (
              <label
                key={item.key}
                className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-100 px-3.5 py-2.5 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50"
              >
                <span className="flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                  {item.icon}
                  {item.label}
                </span>
                <input
                  type="checkbox"
                  checked={Boolean(settings[item.key as keyof UserSettings])}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setSettings((prev) => ({ ...prev, [item.key]: checked }));
                    if (item.key === 'dark_mode') setDarkMode(checked);
                  }}
                  className="h-4 w-4 accent-indigo-600"
                />
              </label>
            ))}

            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/20 transition-colors hover:bg-indigo-700 disabled:opacity-60"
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

        {/* Change Password */}
        <Card className="lg:col-span-12">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
            <KeyRound className="h-5 w-5 text-amber-500" />
            <h3 className="font-display text-base font-bold">Parolni o'zgartirish</h3>
          </div>

          <form
            onSubmit={handleChangePassword}
            className="mt-5 grid gap-4 sm:grid-cols-4 sm:items-end"
          >
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <Lock className="h-3.5 w-3.5 text-slate-400" />
                Joriy parol
              </label>
              <input
                type="password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <KeyRound className="h-3.5 w-3.5 text-slate-400" />
                Yangi parol
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <KeyRound className="h-3.5 w-3.5 text-slate-400" />
                Yangi parolni tasdiqlang
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <button
              type="submit"
              disabled={savingPassword}
              className="inline-flex h-[42px] items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/20 transition-colors hover:bg-indigo-700 disabled:opacity-60"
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
