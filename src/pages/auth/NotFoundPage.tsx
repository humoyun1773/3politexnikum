import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

export function NotFoundPage() {
  const navigate = useNavigate();
  const { activePortal, isAuthenticated } = useAuth();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6 text-center dark:bg-slate-950">
      <div className="rounded-3xl border border-slate-200 bg-white p-10 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <p className="font-display text-6xl font-extrabold text-indigo-600">404</p>
        <h1 className="mt-3 font-display text-2xl font-bold text-slate-900 dark:text-white">
          Sahifa topilmadi
        </h1>
        <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
          Siz qidirayotgan sahifa mavjud emas yoki boshqa manzilga ko‘chirilgan.
        </p>
        <button
          onClick={() => navigate(isAuthenticated ? `/${activePortal}` : '/login')}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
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
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6 text-center dark:bg-slate-950">
      <div className="rounded-3xl border border-slate-200 bg-white p-10 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <ShieldAlert className="mx-auto h-14 w-14 text-rose-500" />
        <h1 className="mt-4 font-display text-2xl font-bold text-slate-900 dark:text-white">
          Kirish huquqi cheklangan
        </h1>
        <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
          Ushbu dashboard bo‘limi sizning rolingiz uchun ochiq emas.
        </p>
        <button
          onClick={() => navigate(`/${activePortal}`)}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <ArrowLeft className="h-4 w-4" />
          O‘z kabinetimga qaytish
        </button>
      </div>
    </div>
  );
}
