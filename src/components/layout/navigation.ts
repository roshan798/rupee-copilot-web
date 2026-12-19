import { CalendarDays, LayoutDashboard, PiggyBank, ReceiptText, Repeat2, Sparkles, Tags, UserCircle, Users, type LucideIcon } from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  adminOnly?: boolean;
  /** Not wired to the backend yet. */
  comingSoon?: boolean;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', icon: ReceiptText },
  { to: '/recurring', label: 'Recurring', icon: Repeat2 },
  { to: '/budgets', label: 'Budgets', icon: PiggyBank },
  { to: '/snapshots', label: 'Snapshots', icon: CalendarDays },
  { to: '/categories', label: 'Categories', icon: Tags },
  { to: '/profile', label: 'Profile & security', icon: UserCircle },
  { to: '/admin/users', label: 'Users', icon: Users, adminOnly: true },
  { to: '/copilot', label: 'AI Copilot', icon: Sparkles, comingSoon: true },
];
