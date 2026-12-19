import type { ReactNode } from 'react';
import { Logo } from '@/components/layout/Sidebar';
import { ThemeToggle } from '@/components/shared/ThemeToggle';

export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden flex-col justify-between bg-primary p-10 text-primary-foreground lg:flex">
        <div className="flex items-center gap-2.5 font-display text-lg font-bold">RupeeCopilot</div>
        <div>
          <p className="font-display text-4xl font-bold leading-tight">
            Every rupee,
            <br />
            accounted for.
          </p>
          <p className="mt-4 max-w-sm text-sm opacity-80">
            Log spending and income, set monthly budgets, and see where your money actually goes.
          </p>
        </div>
        <p className="text-xs opacity-60">Amounts shown in ₹ with Indian digit grouping.</p>
      </div>

      <div className="flex flex-col">
        <div className="flex items-center justify-between p-4 lg:justify-end">
          <div className="lg:hidden">
            <Logo />
          </div>
          <ThemeToggle />
        </div>
        <div className="flex flex-1 items-center justify-center px-4 pb-12">
          <div className="w-full max-w-sm">
            <h1 className="text-2xl font-bold">{title}</h1>
            <p className="mb-6 mt-1 text-sm text-muted-foreground">{subtitle}</p>
            {children}
            <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
