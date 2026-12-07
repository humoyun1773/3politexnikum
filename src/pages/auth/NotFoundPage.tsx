import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

export function NotFoundPage() {
  const navigate = useNavigate();
  const { activePortal, isAuthenticated } = useAuth();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F3F6FB] p-6 text-center dark:bg-[#080C16]">
      <div className="rounded-[2rem] border border-slate-200/80 bg-white/95 p-10 shadow-xl dark:border-white/[0.08] dark:bg-[#101726]">
        <p className="font-display text-6xl font-extrabold text-indigo-600 dark:text-indigo-400">
          404
        </p>
        <h1 className="mt-3 font-display text-2xl font-bold text-slate-900 dark:text-white">
          Sahifa topilmadi
        </h1>
        <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
          Siz qidirayotgan sahifa mavjud emas yoki boshqa manzilga ko‘chirilgan.
        </p>
        <button
          onClick={() => navigate(isAuthenticated ? `/${activePortal}` : '/login')}
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:opacity-95"
        >
          <ArrowLeft className="h-4 w-4" />
          Asosiy sahifaga qaytish
        </button>
      </div>
    </div>
  );
}

export function UnauthorizedPage() {
  const navigate = useNavigate();
  const { activePortal } = useAuth();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F3F6FB] p-6 text-center dark:bg-[#080C16]">
      <div className="rounded-[2rem] border border-slate-200/80 bg-white/95 p-10 shadow-xl dark:border-white/[0.08] dark:bg-[#101726]">
        <ShieldAlert className="mx-auto h-14 w-14 text-rose-500" />
        <h1 className="mt-4 font-display text-2xl font-bold text-slate-900 dark:text-white">
          Kirish huquqi cheklangan
        </h1>
        <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
          Ushbu dashboard bo‘limi sizning rolingiz uchun ochiq emas.
        </p>
        <button
          onClick={() => navigate(`/${activePortal}`)}
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:opacity-95"
        >
          <ArrowLeft className="h-4 w-4" />
          O‘z kabinetimga qaytish
        </button>
      </div>
    </div>
  );
}
