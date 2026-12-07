import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { authService, userService } from '@/services';
import { LoginInput, StudentProfile, UserInfo, UserRole } from '@/types';
import { tokenStorage } from '@/utils/storage';
import { useTheme } from './ThemeContext';

interface AuthContextValue {
  user: UserInfo | null;
  profile: StudentProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  activePortal: UserRole;
  availablePortals: UserRole[];
  setActivePortal: (portal: UserRole) => void;
  login: (payload: LoginInput) => Promise<UserRole>;
  logout: () => void;
  refreshMe: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function normalizeRole(role?: string | null, roles?: string[]): UserRole {
  const candidate = (role || roles?.[0] || 'student').toLowerCase();
  if (candidate === 'admin' || candidate === 'superuser') return 'admin';
  if (candidate === 'teacher' || candidate === 'instructor') return 'teacher';
  return 'student';
}

function extractAvailablePortals(user: UserInfo | null): UserRole[] {
  if (!user) return ['student'];
  const set = new Set<UserRole>();
  const primary = normalizeRole(user.role, user.roles);
  set.add(primary);

  for (const r of user.roles || []) {
    set.add(normalizeRole(r));
  }
  // Admin can inspect all 3 dashboards seamlessly
  if (set.has('admin')) {
    set.add('teacher');
    set.add('student');
  }
  return Array.from(set);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activePortal, setActivePortalState] = useState<UserRole>(() => {
    const saved = tokenStorage.getActivePortal();
    if (saved === 'admin' || saved === 'teacher' || saved === 'student') {
      return saved;
    }
    return 'student';
  });

  const { setDarkMode } = useTheme();

  const availablePortals = useMemo(() => extractAvailablePortals(user), [user]);

  const setActivePortal = useCallback((portal: UserRole) => {
    setActivePortalState(portal);
    tokenStorage.setActivePortal(portal);
  }, []);

  const refreshProfile = useCallback(async () => {
    try {
      const p = await userService.getProfile();
      setProfile(p);
    } catch {
      // Non-student accounts may not have a Student profile record
      setProfile(null);
    }
  }, []);

  const syncUserSettings = useCallback(async () => {
    try {
      const s = await userService.getSettings();
      if (typeof s.dark_mode === 'boolean') {
        setDarkMode(s.dark_mode);
      }
    } catch {
      // Optional settings sync
    }
  }, [setDarkMode]);

  const refreshMe = useCallback(async () => {
    const token = tokenStorage.getAccessToken();
    if (!token) {
      setUser(null);
      setProfile(null);
      setIsLoading(false);
      return;
    }

    try {
      const me = await authService.me();
      setUser(me);
      const primary = normalizeRole(me.role, me.roles);
      const portals = extractAvailablePortals(me);
      const savedPortal = tokenStorage.getActivePortal() as UserRole | null;
      const chosen =
        savedPortal && portals.includes(savedPortal) ? savedPortal : primary;
      setActivePortal(chosen);

      await Promise.all([
        primary === 'student' || portals.includes('student')
          ? refreshProfile()
          : Promise.resolve(),
        syncUserSettings(),
      ]);
    } catch {
      tokenStorage.clear();
      setUser(null);
      setProfile(null);
    } finally {
      setIsLoading(false);
    }
  }, [refreshProfile, setActivePortal, syncUserSettings]);

  useEffect(() => {
    void refreshMe();
  }, [refreshMe]);

  useEffect(() => {
    const onExpired = () => {
      setUser(null);
      setProfile(null);
    };
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, []);

  const login = useCallback(
    async (payload: LoginInput): Promise<UserRole> => {
      const res = await authService.login(payload);
      tokenStorage.setTokens(res.access, res.refresh);
      setUser(res.user);
      const primary = normalizeRole(res.user.role, res.user.roles);
      setActivePortal(primary);
      await Promise.all([
        primary === 'student' ? refreshProfile() : Promise.resolve(),
        syncUserSettings(),
      ]);
      return primary;
    },
    [refreshProfile, setActivePortal, syncUserSettings]
  );

  const logout = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
    setProfile(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isAuthenticated: Boolean(user),
        isLoading,
        activePortal,
        availablePortals,
        setActivePortal,
        login,
        logout,
        refreshMe,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
