import { useId } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '@/features/auth/AuthContext';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { NAV_ITEMS } from './navigation';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';

export function Logo({ inverse = false, compact = false }: { inverse?: boolean; compact?: boolean } = {}) {
  return (
    <div className={cn('flex items-center gap-3', compact && 'justify-center')}>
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
      <span className={cn('font-display text-lg font-bold tracking-tight', inverse && 'text-primary-foreground', compact && 'sr-only')}>
        Rupee<span className={inverse ? 'opacity-75' : 'text-primary'}>Copilot</span>
      </span>
    </div>
  );
}

interface SidebarContentProps {
  onNavigate?: () => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function SidebarContent({ onNavigate, collapsed = false, onToggleCollapse }: SidebarContentProps) {
  const { isAdmin, user } = useAuth();
  const items = NAV_ITEMS.filter((i) => !i.adminOnly || isAdmin);
  const navigationId = useId();

  return (
    <div className={cn('flex h-full flex-col', collapsed ? 'py-4' : 'py-6')}>
      <div
        className={cn(
          'mb-8',
          collapsed ? 'flex flex-col items-center gap-3 px-1' : 'flex items-center justify-between px-3',
        )}
      >
        <div>
          <Logo compact={collapsed} />
          {!collapsed && (
            <p className="ml-[3.75rem] mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Personal finance
            </p>
          )}
        </div>
        {onToggleCollapse && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-11 w-11 shrink-0"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand main navigation' : 'Collapse main navigation'}
            aria-expanded={!collapsed}
            aria-controls={navigationId}
            title={collapsed ? 'Expand navigation' : 'Collapse navigation'}
          >
            {collapsed ? <PanelLeftOpen aria-hidden /> : <PanelLeftClose aria-hidden />}
          </Button>
        )}
      </div>
      <nav
        id={navigationId}
        aria-label="Main"
        className={cn('flex flex-1 flex-col gap-1', collapsed ? 'px-2' : 'px-3')}
      >
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              cn(
                'relative flex min-h-11 items-center rounded-xl text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                collapsed ? 'justify-center px-2' : 'gap-3 px-3.5 py-3',
                isActive
                  ? `bg-primary/10 text-primary ${collapsed ? 'before:absolute before:inset-x-2 before:bottom-0 before:h-0.5 before:rounded-full before:bg-primary' : 'before:absolute before:inset-y-2.5 before:left-0 before:w-1 before:rounded-full before:bg-primary'}`
                  : 'text-muted-foreground hover:bg-secondary/80 hover:text-foreground',
              )
            }
          >
            <Icon className="h-[1.125rem] w-[1.125rem] shrink-0" aria-hidden />
            <span className={collapsed ? 'sr-only' : undefined}>{label}</span>
          </NavLink>
        ))}
      </nav>
      {user && (
        <div
          className={cn(
            'mt-6 rounded-2xl border border-border/70 bg-background/80',
            collapsed ? 'mx-2 flex justify-center p-2' : 'mx-3 p-3',
          )}
        >
          <div className={cn('flex items-center', collapsed ? 'justify-center' : 'gap-3')}>
            <span
              title={collapsed ? user.fullName : undefined}
              aria-label={collapsed ? user.fullName : undefined}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-xs font-bold text-primary-foreground"
            >
              {user.fullName
                .split(' ')
                .filter(Boolean)
                .slice(0, 2)
                .map((part) => part[0]?.toUpperCase())
                .join('')}
            </span>
            <span className={cn('min-w-0', collapsed && 'sr-only')}>
              <span className="block truncate text-sm font-semibold">{user.fullName}</span>
              <span className="block truncate text-xs text-muted-foreground">Your money, in focus</span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
