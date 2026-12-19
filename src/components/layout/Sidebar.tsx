import { NavLink } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/features/auth/AuthContext';
import { cn } from '@/lib/utils';
import { NAV_ITEMS } from './navigation';

export function Logo() {
  return (
    <div className="flex items-center gap-2.5 px-2">
      <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden>
        <rect width="32" height="32" rx="7" className="fill-primary" />
        <path
          d="M9 9h13M9 14h13M12 9c6 0 6 8 0 8h-2l8 7"
          fill="none"
          className="stroke-primary-foreground"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-display text-lg font-bold tracking-tight">RupeeCopilot</span>
    </div>
  );
}

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { isAdmin } = useAuth();
  const items = NAV_ITEMS.filter((i) => !i.adminOnly || isAdmin);

  return (
    <div className="flex h-full flex-col gap-6 py-5">
      <Logo />
      <nav aria-label="Main" className="flex flex-1 flex-col gap-0.5 px-3">
        {items.map(({ to, label, icon: Icon, comingSoon }) =>
          comingSoon ? (
            <span
              key={to}
              aria-disabled
              className="flex cursor-not-allowed items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground/70"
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
                  'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  isActive ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                )
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ),
        )}
      </nav>
    </div>
  );
}
