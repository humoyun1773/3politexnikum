import React from 'react';
import { RefreshCw } from 'lucide-react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { LanguageProvider } from '@/context/LanguageContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { ToastProvider } from '@/context/ToastContext';
import { AppRouter } from '@/router/AppRouter';

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#F3F6FB] p-6 text-center dark:bg-[#080C16]">
          <div className="max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl dark:border-white/10 dark:bg-[#101726]">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Sahifani yangilash talab etiladi
            </h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Interfeysda kutilmagan xatolik yuz berdi. Tugmani bosib davom eting.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <RefreshCw className="h-4 w-4" />
              Sahifani yangilash
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <LanguageProvider>
          <ToastProvider>
            <AuthProvider>
              <AppErrorBoundary>
                <AppRouter />
              </AppErrorBoundary>
            </AuthProvider>
          </ToastProvider>
        </LanguageProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
