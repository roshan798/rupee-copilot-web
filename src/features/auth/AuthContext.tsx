import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ensureCsrf, onAuthExpired } from '@/api/client';
import { authApi } from '@/api/endpoints/auth';
import { usersApi } from '@/api/endpoints/users';
import { qk } from '@/api/queryKeys';
import type { LoginRequest, SignupRequest, UserResponse } from '@/api/types';
import { createLogger } from '@/lib/logger';

const log = createLogger('auth');

interface AuthContextValue {
  user: UserResponse | null;
  isLoading: boolean;
  /** Set when the session check itself failed (network/5xx) — not when simply signed out. */
  bootError: unknown;
  retryBoot: () => void;
  isAdmin: boolean;
  login: (body: LoginRequest) => Promise<UserResponse>;
  signup: (body: SignupRequest) => Promise<UserResponse>;
  logout: () => Promise<void>;
  /** Drops the cached session and all user data (used after deactivation). */
  clearSession: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const meQuery = useQuery({
    queryKey: qk.me,
    queryFn: usersApi.getMeOrNull,
    staleTime: 5 * 60_000,
    retry: false,
  });

  const clearSession = useCallback(() => {
    queryClient.setQueryData(qk.me, null);
    queryClient.removeQueries({ predicate: (q) => q.queryKey[0] !== 'me' });
  }, [queryClient]);

  // CSRF bootstrap — the cookie must exist before the first mutation.
  useEffect(() => {
    ensureCsrf().catch((error: unknown) => log.warn('csrf bootstrap failed', { error }));
  }, []);

  // Unrecoverable 401 (refresh failed) → drop the session; route guards redirect to /login.
  useEffect(
    () =>
      onAuthExpired(() => {
        clearSession();
        toast.info('Your session has expired. Please sign in again.', { id: 'session-expired' });
      }),
    [clearSession],
  );

  const login = useCallback(
    async (body: LoginRequest) => {
      const user = await authApi.login(body);
      queryClient.setQueryData(qk.me, user);
      return user;
    },
    [queryClient],
  );

  const signup = useCallback((body: SignupRequest) => authApi.signup(body), []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch (error) {
      log.warn('logout request failed; clearing local session anyway', { error });
    }
    navigate('/login', { replace: true });
    clearSession();
  }, [clearSession, navigate]);

  const { data: meData, isPending: mePending, error: meError, refetch: refetchMe } = meQuery;

  const value = useMemo<AuthContextValue>(() => {
    const user = meData ?? null;
    return {
      user,
      isLoading: mePending,
      bootError: meError,
      retryBoot: () => void refetchMe(),
      isAdmin: user?.role === 'ADMIN',
      login,
      signup,
      logout,
      clearSession,
    };
  }, [meData, mePending, meError, refetchMe, login, signup, logout, clearSession]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
