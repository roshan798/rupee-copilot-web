import type { ReactNode } from 'react';
import { Logo } from '@/components/layout/Sidebar';
import { ThemeToggle } from '@/components/shared/ThemeToggle';

export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="app-canvas grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <div className="auth-hero relative hidden flex-col justify-between overflow-hidden p-10 text-primary-foreground lg:flex xl:p-14">
        <div className="relative z-10"><Logo inverse /></div>
        <div className="relative z-10 max-w-xl">
          <p className="mb-5 inline-flex rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-3 py-1 text-xs font-semibold tracking-wide text-primary-foreground/90">
            Personal finance, with clarity
          </p>
          <p className="font-display text-4xl font-bold leading-tight">
            Every rupee,
            <br />
            accounted for.
          </p>
          <p className="mt-4 max-w-sm text-sm opacity-80">
            Log spending and income, set monthly budgets, and see where your money actually goes.
          </p>
        </div>
        <p className="relative z-10 text-xs opacity-70">Amounts shown in ₹ with Indian digit grouping.</p>
        <div aria-hidden className="absolute -bottom-36 -right-24 h-[26rem] w-[26rem] rounded-full border border-primary-foreground/10" />
        <div aria-hidden className="absolute -bottom-24 -right-12 h-[19rem] w-[19rem] rounded-full border border-primary-foreground/10" />
      </div>

      <div className="flex flex-col">
        <div className="flex items-center justify-between p-4 sm:p-6 lg:justify-end">
          <div className="lg:hidden">
            <Logo />
          </div>
          <ThemeToggle />
        </div>
        <div className="flex flex-1 items-center justify-center px-4 pb-12">
          <div className="w-full max-w-md rounded-3xl border border-border/70 bg-card/90 p-6 shadow-xl shadow-foreground/[0.04] sm:p-8">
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
