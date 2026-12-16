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

function normalizeRole(user: Partial<UserInfo>): UserRole {
  // Prefer explicit permission flags when the backend provides them. This
  // prevents a stale/incorrect `role` label from routing an account into the
  // other portal.
  if (user.is_superuser || user.is_admin || user.is_staff) return 'admin';
  if (user.is_teacher) return 'teacher';
  if (user.is_student) return 'student';

  const candidates = [user.role, user.user_type, ...(user.roles || [])]
    .filter(Boolean)
    .map((value) => String(value).trim().toLowerCase());

  // `roles` order is not guaranteed, so resolve the strongest role first.
  if (candidates.some((value) => ['admin', 'administrator', 'superuser'].includes(value))) {
    return 'admin';
  }
  if (candidates.some((value) => ['teacher', 'instructor'].includes(value))) {
    return 'teacher';
  }
  return 'student';
}

function extractAvailablePortals(user: UserInfo | null): UserRole[] {
  if (!user) return ['student'];

  // Each account must stay inside its own portal.  Adding other portals here
  // makes an admin account pass the student/teacher route guards and causes
  // role-specific data to appear under the wrong dashboard.
  return [normalizeRole(user)];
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
      const primary = normalizeRole(me);
      const portals = extractAvailablePortals(me);
      const savedPortal = tokenStorage.getActivePortal() as UserRole | null;
      const chosen =
        savedPortal && portals.includes(savedPortal) ? savedPortal : primary;
      setActivePortal(chosen);

      await Promise.all([
        primary === 'student' ? refreshProfile() : Promise.resolve(),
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
      const primary = normalizeRole(res.user);
      setActivePortal(primary);
      if (primary !== 'student') {
        setProfile(null);
      }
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
