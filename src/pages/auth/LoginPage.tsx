import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Layers,
  Loader2,
  Lock,
  LogIn,
  Moon,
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
    <div className="dashboard-shell relative min-h-screen overflow-x-hidden p-3 text-slate-900 sm:p-5 lg:p-6 dark:text-slate-100">
      {/* Top Floating Bar */}
      <header className="relative z-20 mx-auto mb-5 flex max-w-[1440px] items-center justify-between rounded-[24px] border border-slate-200/80 bg-white/95 px-4 py-3 shadow-[0_14px_38px_-22px_rgba(15,23,42,0.22)] sm:px-6 dark:border-white/[0.08] dark:bg-[#101726]/95">
        <PolitexLogo showText subtitle="Yagona Raqamli Ta'lim Platformasi" />

        <div className="flex items-center gap-2.5">
          <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 sm:inline-flex dark:border-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Tizim faol
          </span>
          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={darkMode ? "Yorug' rejimga o'tish" : "Qorong'i rejimga o'tish"}
            title={darkMode ? "Yorug' rejim" : "Qorong'i rejim"}
            className="inline-flex h-10 items-center gap-2 rounded-2xl border border-slate-200/80 bg-slate-50 px-3.5 text-xs font-semibold text-slate-700 transition-all hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:bg-indigo-500/[0.12] dark:hover:text-indigo-200"
          >
            {darkMode ? (
              <>
                <Sun className="h-4 w-4 text-amber-400" />
                <span className="hidden sm:inline">Yorug'</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-indigo-600" />
                <span className="hidden sm:inline">Qorong'i</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Split Container */}
      <div className="relative z-10 mx-auto grid min-h-[calc(100vh-8rem)] max-w-[1440px] gap-5 lg:grid-cols-12">
        {/* Left Hero Showcase */}
        <section className="relative hidden flex-col justify-between overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-700 via-blue-700 to-cyan-600 p-9 text-white shadow-2xl shadow-indigo-900/20 lg:col-span-7 lg:flex dark:from-[#121933] dark:via-[#0f172e] dark:to-[#0a1d2e] dark:ring-1 dark:ring-white/10">
          <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-28 -left-24 h-80 w-80 rounded-full bg-emerald-400/10" />

          <div className="relative z-10 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3.5 py-1 text-xs font-semibold">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                3 ta Dashboard • Yagona Ekotizim
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-sky-100">
                <Layers className="h-3.5 w-3.5" />
                Student • Teacher • Admin
              </span>
            </div>

            <h1 className="max-w-xl font-display text-4xl leading-[1.14] font-extrabold tracking-tight">
              Talaba, O'qituvchi va Admin uchun zamonaviy boshqaruv markazi
            </h1>

            <p className="max-w-lg text-sm leading-relaxed text-white/85">
              Dars jadvali, baholar, davomat tahlili, topshiriqlar yuklash,
              elektron kutubxona va reyting — barchasi bitta tezkor ilovada.
            </p>
          </div>

          <div className="relative z-10 my-5 flex justify-center">
            <CampusHeroIllustration className="w-full max-w-[460px] drop-shadow-2xl" />
          </div>

          <div className="relative z-10 grid grid-cols-3 gap-3.5">
            {[
              {
                icon: <GraduationCap className="h-5 w-5 text-white" />,
                badgeBg: 'bg-indigo-500/50',
                title: 'Talaba',
                desc: 'Jadval, baho va topshiriqlar',
              },
              {
                icon: <BookOpen className="h-5 w-5 text-white" />,
                badgeBg: 'bg-emerald-500/50',
                title: "O'qituvchi",
                desc: 'Darslar, davomat va baholash',
              },
              {
                icon: <ShieldCheck className="h-5 w-5 text-white" />,
                badgeBg: 'bg-amber-500/50',
                title: 'Admin',
                desc: 'Foydalanuvchilar va nazorat',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-white/20 bg-white/10 p-4 transition-colors hover:bg-white/15"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/20 ${item.badgeBg}`}
                  >
                    {item.icon}
                  </span>
                  <p className="font-display text-sm font-bold">{item.title}</p>
                </div>
                <p className="mt-2 text-xs text-white/80">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Right Login Form */}
        <section className="relative flex flex-col items-center justify-center rounded-[2rem] border border-slate-200/85 bg-white p-6 shadow-[0_20px_50px_-24px_rgba(15,23,42,0.18)] sm:p-10 lg:col-span-5 dark:border-white/[0.08] dark:bg-[#101726] dark:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.8)]">
          <div className="w-full max-w-md space-y-7">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold tracking-wide text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                POLITEX PLATFORMASI
              </span>
              <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Hisobingizga kiring
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                Login va parolingizni kiriting — tizim sizning kabinetingizni avtomatik ochadi.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {errorMsg && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label className="mb-2 flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-600 uppercase dark:text-slate-300">
                  <User className="h-3.5 w-3.5 text-indigo-500" />
                  Foydalanuvchi nomi
                </label>
                <div className="relative">
                  <User className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    autoComplete="username"
                    value={loginValue}
                    onChange={(e) => setLoginValue(e.target.value)}
                    placeholder="Loginni kiriting"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/90 py-3.5 pr-4 pl-11 text-sm text-slate-900 outline-none transition-all focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:bg-white/[0.07]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-600 uppercase dark:text-slate-300">
                  <Lock className="h-3.5 w-3.5 text-indigo-500" />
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
                    aria-label={showPassword ? 'Parolni yashirish' : "Parolni ko'rsatish"}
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
                className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 via-blue-600 to-sky-500 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 transition-all hover:scale-[1.01] hover:shadow-xl hover:shadow-indigo-500/35 active:scale-[0.99] disabled:opacity-60"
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
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </>
                )}
              </button>
            </form>

            <div className="flex items-center justify-between border-t border-slate-100 pt-5 text-xs text-slate-400 dark:border-white/[0.07] dark:text-slate-500">
              <span>3-Politexnikum Student Hub</span>
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" /> JWT Himoya
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
