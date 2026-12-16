import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

interface ThemeContextValue {
  darkMode: boolean;
  setDarkMode: (value: boolean) => void;
  toggleDarkMode: () => void;
}

const THEME_KEY = 'politex_dark_mode';

const globalForTheme = globalThis as unknown as {
  __politexThemeContext?: React.Context<ThemeContextValue | undefined>;
};

const ThemeContext =
  globalForTheme.__politexThemeContext ??
  createContext<ThemeContextValue | undefined>(undefined);

if (!globalForTheme.__politexThemeContext) {
  globalForTheme.__politexThemeContext = ThemeContext;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [darkMode, setDarkModeState] = useState<boolean>(() => {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved !== null) return saved === 'true';
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(THEME_KEY, String(darkMode));
  }, [darkMode]);

  const setDarkMode = useCallback((value: boolean) => {
    setDarkModeState(value);
  }, []);

  const toggleDarkMode = useCallback(() => {
    setDarkModeState((prev) => !prev);
  }, []);

  const value = useMemo(
    () => ({ darkMode, setDarkMode, toggleDarkMode }),
    [darkMode, setDarkMode, toggleDarkMode]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

const NOOP_THEME: ThemeContextValue = {
  darkMode: false,
  setDarkMode: () => {},
  toggleDarkMode: () => {},
};

export function useTheme() {
  const ctx = useContext(ThemeContext);
  return ctx ?? NOOP_THEME;
}
