import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ErrorState } from '@/components/shared/ErrorState';
import { FullPageSpinner } from '@/components/shared/FullPageSpinner';
import { AuthProvider, useAuth } from '@/features/auth/AuthContext';
import { ForbiddenPage } from '@/pages/ForbiddenPage';

/** Root route element: mounts the auth session once for the whole route tree. */
export function RootShell() {
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  );
}

export function ProtectedRoute() {
  const { user, isLoading, bootError, retryBoot } = useAuth();
  const location = useLocation();

  if (isLoading) return <FullPageSpinner label="Checking your session…" />;
  if (bootError) return <ErrorState error={bootError} onRetry={retryBoot} title="We couldn't verify your session" />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return <Outlet />;
}

export function PublicOnlyRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;

  if (isLoading) return <FullPageSpinner />;
  if (user) return <Navigate to={from ?? '/dashboard'} replace />;
  return <Outlet />;
}

export function AdminRoute() {
  const { isAdmin } = useAuth();
  return isAdmin ? <Outlet /> : <ForbiddenPage />;
}
