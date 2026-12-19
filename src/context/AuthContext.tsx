import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { authService, clearApiCache, userService } from '@/services';
import { LoginInput, StudentProfile, UserInfo, UserRole } from '@/types';
import { tokenStorage } from '@/utils/storage';

interface AuthContextValue {
  user: UserInfo | null;
  setUser: React.Dispatch<React.SetStateAction<UserInfo | null>>;
  profile: StudentProfile | null;
  setProfile: React.Dispatch<React.SetStateAction<StudentProfile | null>>;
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

const globalForAuth = globalThis as unknown as {
  __politexAuthContext?: React.Context<AuthContextValue | undefined>;
};

const AuthContext =
  globalForAuth.__politexAuthContext ??
  createContext<AuthContextValue | undefined>(undefined);

if (!globalForAuth.__politexAuthContext) {
  globalForAuth.__politexAuthContext = AuthContext;
}

function normalizeRole(user: Partial<UserInfo>): UserRole {
  if (user.is_superuser || user.is_admin || user.is_staff) return 'admin';
  if (user.is_teacher) return 'teacher';
  if (user.is_student) return 'student';

  const candidates = [user.role, user.user_type, ...(user.roles || [])]
    .filter(Boolean)
    .map((value) => String(value).trim().toLowerCase());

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
      setProfile(null);
    }
  }, []);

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
      if (primary !== 'student') {
        setProfile(null);
      }
    } catch {
      clearApiCache();
      tokenStorage.clear();
      setUser(null);
      setProfile(null);
    } finally {
      setIsLoading(false);
    }
  }, [setActivePortal]);

  useEffect(() => {
    void refreshMe();
  }, [refreshMe]);

  useEffect(() => {
    const onExpired = () => {
      clearApiCache();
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
      setProfile(null);
      return primary;
    },
    [setActivePortal]
  );

  const logout = useCallback(() => {
    clearApiCache();
    tokenStorage.clear();
    setUser(null);
    setProfile(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      setUser,
      profile,
      setProfile,
      isAuthenticated: Boolean(user),
      isLoading,
      activePortal,
      availablePortals,
      setActivePortal,
      login,
      logout,
      refreshMe,
      refreshProfile,
    }),
    [
      user,
      profile,
      isLoading,
      activePortal,
      availablePortals,
      setActivePortal,
      login,
      logout,
      refreshMe,
      refreshProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

const NOOP_AUTH: AuthContextValue = {
  user: null,
  setUser: () => {},
  profile: null,
  setProfile: () => {},
  isAuthenticated: false,
  isLoading: true,
  activePortal: 'student',
  availablePortals: ['student'],
  setActivePortal: () => {},
  login: async () => 'student',
  logout: () => {},
  refreshMe: async () => {},
  refreshProfile: async () => {},
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  return ctx ?? NOOP_AUTH;
}
