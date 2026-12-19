import { NavLink } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/features/auth/AuthContext';
import { cn } from '@/lib/utils';
import { NAV_ITEMS } from './navigation';

export function Logo({ inverse = false }: { inverse?: boolean } = {}) {
  return (
    <div className="flex items-center gap-3 px-3">
      <svg viewBox="0 0 32 32" className="h-9 w-9 shrink-0 drop-shadow-sm" aria-hidden>
        <rect width="32" height="32" rx="10" className={inverse ? 'fill-primary-foreground' : 'fill-primary'} />
        <path
          d="M9 9h13M9 14h13M12 9c6 0 6 8 0 8h-2l8 7"
          fill="none"
          className={inverse ? 'stroke-primary' : 'stroke-primary-foreground'}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className={cn('font-display text-lg font-bold tracking-tight', inverse && 'text-primary-foreground')}>
        Rupee<span className={inverse ? 'opacity-75' : 'text-primary'}>Copilot</span>
      </span>
    </div>
  );
}

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { isAdmin, user } = useAuth();
  const items = NAV_ITEMS.filter((i) => !i.adminOnly || isAdmin);

  return (
    <div className="flex h-full flex-col py-6">
      <div className="mb-9">
        <Logo />
        <p className="ml-[3.75rem] mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Personal finance
        </p>
      </div>
      <nav aria-label="Main" className="flex flex-1 flex-col gap-1 px-3">
        {items.map(({ to, label, icon: Icon, comingSoon }) =>
          comingSoon ? (
            <span
              key={to}
              aria-disabled
              className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3.5 py-3 text-sm text-muted-foreground/70"
            >
              <Icon className="h-4 w-4" />
              {label}
              <Badge variant="outline" className="ml-auto px-1.5 py-0 text-[10px]">
                Soon
              </Badge>
            </span>
          ) : (
            <NavLink
              key={to}
              to={to}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'relative flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  isActive
                    ? 'bg-primary/10 text-primary before:absolute before:inset-y-2.5 before:left-0 before:w-1 before:rounded-full before:bg-primary'
                    : 'text-muted-foreground hover:bg-secondary/80 hover:text-foreground',
                )
              }
            >
              <Icon className="h-[1.125rem] w-[1.125rem]" />
              {label}
            </NavLink>
          ),
        )}
      </nav>
      {user && (
        <div className="mx-3 mt-6 rounded-2xl border border-border/70 bg-background/80 p-3">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-xs font-bold text-primary-foreground">
              {user.fullName
                .split(' ')
                .filter(Boolean)
                .slice(0, 2)
                .map((part) => part[0]?.toUpperCase())
                .join('')}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">{user.fullName}</span>
              <span className="block truncate text-xs text-muted-foreground">Your money, in focus</span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
