import React, { useState } from 'react';
import {
  BookOpen,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  Lock,
  LogIn,
  Moon,
  Shield,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { CampusHeroIllustration, PolitexLogo } from '@/assets/BrandMedia';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useToast } from '@/context/ToastContext';
import { getApiErrorMessage } from '@/services';

export function LoginPage() {
  const { login } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const toast = useToast();
  const navigate = useNavigate();

  const [loginValue, setLoginValue] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!loginValue.trim() || !password) {
      setErrorMsg('Login va parol maydonlarini to‘ldiring.');
      return;
    }

    setSubmitting(true);
    try {
      const role = await login({ login: loginValue.trim(), password });
      toast.success('Xush kelibsiz!', 'Tizimga muvaffaqiyatli kirdingiz.');
      navigate(`/${role}`, { replace: true });
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Login yoki parol noto‘g‘ri.');
      setErrorMsg(msg);
      toast.error('Kirish amalga oshmadi', msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F3F6FB] p-3 text-slate-900 sm:p-5 lg:p-6 dark:bg-[#080C16] dark:text-slate-100">
      {/* Ambient background glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 h-[420px] w-[420px] rounded-full bg-indigo-500/15 blur-3xl dark:bg-indigo-600/20" />
        <div className="absolute -right-32 -bottom-32 h-[420px] w-[420px] rounded-full bg-sky-500/15 blur-3xl dark:bg-emerald-500/15" />
      </div>

      {/* Top Floating Bar */}
      <div className="relative z-20 mx-auto mb-4 flex max-w-[1440px] items-center justify-between rounded-3xl border border-slate-200/80 bg-white/85 px-4 py-3 shadow-sm backdrop-blur-xl sm:px-6 dark:border-white/[0.08] dark:bg-[#101726]/85">
        <PolitexLogo showText subtitle="Yagona Raqamli Ta'lim Platformasi" />

        <div className="flex items-center gap-2.5">
          <span className="hidden items-center gap-1.5 rounded-full border border-indigo-200/80 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 sm:inline-flex dark:border-indigo-400/20 dark:bg-indigo-500/15 dark:text-indigo-300">
            <Shield className="h-3.5 w-3.5" />
            JWT Himoyalangan
          </span>
          <button
            type="button"
            onClick={toggleDarkMode}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200/80 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-all hover:border-indigo-300 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:bg-white/[0.1]"
          >
            {darkMode ? (
              <>
                <Sun className="h-4 w-4 text-amber-400" />
                <span>Yorug' rejim</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-indigo-600" />
                <span>Qorong'i rejim</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Split Container */}
      <div className="relative z-10 mx-auto grid min-h-[calc(100vh-7.5rem)] max-w-[1440px] gap-5 lg:grid-cols-12">
        {/* Left Hero Showcase */}
        <div className="relative hidden flex-col justify-between overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-700 via-blue-700 to-cyan-600 p-9 text-white shadow-2xl shadow-indigo-900/20 lg:col-span-7 lg:flex dark:from-[#161B33] dark:via-[#111936] dark:to-[#0C2233] dark:ring-1 dark:ring-white/10">
          <div className="pointer-events-none absolute -top-20 -right-20 h-80 w-80 rounded-full bg-white/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-emerald-400/20 blur-3xl" />

          <div className="relative z-10 space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3.5 py-1 text-xs font-semibold backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              3 ta Dashboard • Yagona Ekotizim
            </span>

            <h1 className="max-w-xl font-display text-4xl leading-[1.15] font-extrabold tracking-tight">
              Talaba, O'qituvchi va Admin uchun aqlli boshqaruv tizimi
            </h1>

            <p className="max-w-lg text-sm leading-relaxed text-white/85">
              Dars jadvali, baholar, davomat tahlili, topshiriqlar yuklash, guruh chati,
              elektron kutubxona va reyting — barchasi bitta zamonaviy ilovada.
            </p>
          </div>

          <div className="relative z-10 my-6 flex justify-center">
            <CampusHeroIllustration className="w-full max-w-md drop-shadow-2xl" />
          </div>

          <div className="relative z-10 grid grid-cols-3 gap-3">
            {[
              {
                icon: <GraduationCap className="h-4 w-4 text-sky-200" />,
                title: 'Talaba',
                desc: 'Jadval, baho, chat',
              },
              {
                icon: <BookOpen className="h-4 w-4 text-emerald-200" />,
                title: "O'qituvchi",
                desc: 'Davomat & baholash',
              },
              {
                icon: <ShieldCheck className="h-4 w-4 text-violet-200" />,
                title: 'Admin',
                desc: 'To‘liq monitoring',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md"
              >
                <div className="flex items-center gap-2">
                  {item.icon}
                  <p className="text-xs font-bold">{item.title}</p>
                </div>
                <p className="mt-1 text-[11px] text-white/75">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Login Form */}
        <div className="flex flex-col items-center justify-center rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.16)] backdrop-blur-xl sm:p-10 lg:col-span-5 dark:border-white/[0.08] dark:bg-[#101726]/95 dark:shadow-[0_24px_60px_-20px_rgba(0,0,0,0.75)]">
          <div className="w-full max-w-md space-y-7">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                Xush kelibsiz
              </span>
              <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Hisobga kirish
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                Rolingiz (<code className="font-semibold text-indigo-600 dark:text-indigo-400">student</code>,{' '}
                <code className="font-semibold text-emerald-600 dark:text-emerald-400">teacher</code>,{' '}
                <code className="font-semibold text-violet-600 dark:text-violet-400">admin</code>) tizim orqali avtomatik aniqlanadi.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {errorMsg && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                  {errorMsg}
                </div>
              )}

              <div>
                <label className="mb-2 block text-xs font-semibold tracking-wider text-slate-600 uppercase dark:text-slate-300">
                  Login / Username
                </label>
                <div className="relative">
                  <User className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    autoComplete="username"
                    value={loginValue}
                    onChange={(e) => setLoginValue(e.target.value)}
                    placeholder="Masalan: student01"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/90 py-3.5 pr-4 pl-11 text-sm text-slate-900 outline-none transition-all focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:bg-white/[0.07]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold tracking-wider text-slate-600 uppercase dark:text-slate-300">
                  Parol
                </label>
                <div className="relative">
                  <Lock className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/90 py-3.5 pr-12 pl-11 text-sm text-slate-900 outline-none transition-all focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:bg-white/[0.07]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute top-1/2 right-3.5 -translate-y-1/2 rounded-xl p-1.5 text-slate-400 transition-colors hover:bg-slate-200/60 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 via-blue-600 to-sky-500 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 transition-all hover:scale-[1.01] hover:shadow-xl hover:shadow-indigo-500/35 active:scale-[0.99] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Tekshirilmoqda...
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4" />
                    Tizimga kirish
                  </>
                )}
              </button>
            </form>

            <div className="border-t border-slate-100 pt-5 text-center text-xs text-slate-400 dark:border-white/[0.07] dark:text-slate-500">
              3-Politexnikum Student Hub API • Barcha huquqlar himoyalangan
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
