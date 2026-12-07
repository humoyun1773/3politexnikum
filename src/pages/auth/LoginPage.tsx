import React, { useState } from 'react';
import { Eye, EyeOff, Loader2, Lock, LogIn, Shield, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { CampusHeroIllustration, PolitexLogo } from '@/assets/BrandMedia';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { getApiErrorMessage } from '@/services';

export function LoginPage() {
  const { login } = useAuth();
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
    <div className="grid min-h-screen lg:grid-cols-12">
      {/* Left Hero Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-indigo-950 via-slate-900 to-sky-950 p-10 text-white lg:col-span-7 lg:flex">
        <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 -bottom-24 h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl" />

        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <PolitexLogo className="h-11 w-11" />
            <div>
              <h2 className="font-display text-lg font-bold tracking-tight">
                3-Politexnikum
              </h2>
              <p className="text-xs text-slate-300">
                Yagona Raqamli Ta'lim Platformasi
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-sky-200">
            <Shield className="h-3.5 w-3.5" />
            JWT Himoyalangan
          </span>
        </div>

        <div className="relative z-10 my-auto max-w-xl py-8">
          <span className="inline-block rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-200">
            3 ta Dashboard • Yagona Tizim
          </span>
          <h1 className="mt-4 font-display text-4xl leading-tight font-extrabold tracking-tight">
            Talaba, O'qituvchi va Admin uchun zamonaviy boshqaruv markazi
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-300">
            Dars jadvali, baholar, davomat tahlili, topshiriqlar yuklash, guruh chati,
            kutubxona va reyting tizimi — barchasi bitta tezkor ilovada.
          </p>

          <div className="mt-8">
            <CampusHeroIllustration className="w-full max-w-lg" />
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-slate-400">
          <span>3-Politexnikum Student Hub API v1.0</span>
          <span>Talaba • O'qituvchi • Admin</span>
        </div>
      </div>

      {/* Right Login Form */}
      <div className="flex flex-col items-center justify-center bg-slate-50 px-6 py-12 lg:col-span-5 dark:bg-slate-950">
        <div className="w-full max-w-md space-y-8">
          <div className="lg:hidden">
            <PolitexLogo showText subtitle="Yagona Ta'lim Platformasi" />
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Tizimga kirish
            </h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Rolingiz (<code className="font-semibold text-indigo-600 dark:text-indigo-400">student</code>,{' '}
              <code className="font-semibold text-emerald-600 dark:text-emerald-400">teacher</code>,{' '}
              <code className="font-semibold text-violet-600 dark:text-violet-400">admin</code>) API orqali avtomatik aniqlanadi.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-3xl border border-slate-200/80 bg-white p-7 shadow-xl shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none"
          >
            {errorMsg && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-600 uppercase dark:text-slate-300">
                Login / Username
              </label>
              <div className="relative">
                <User className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  autoComplete="username"
                  value={loginValue}
                  onChange={(e) => setLoginValue(e.target.value)}
                  placeholder="Masalan: student01"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pr-4 pl-10 text-sm text-slate-900 outline-none transition-all focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-600 uppercase dark:text-slate-300">
                Parol
              </label>
              <div className="relative">
                <Lock className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pr-11 pl-10 text-sm text-slate-900 outline-none transition-all focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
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
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:from-indigo-700 hover:to-sky-700 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Tekshirilmoqda...
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  Kirish
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
