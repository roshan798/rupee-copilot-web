import type { ReactNode } from 'react';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

type Tone = 'neutral' | 'positive' | 'negative' | 'warning';

const TONE: Record<Tone, string> = {
  neutral: 'text-foreground',
  positive: 'text-success',
  negative: 'text-destructive',
  warning: 'text-warning',
};

interface StatCardProps {
  title: string;
  value: string;
  icon?: ReactNode;
  hint?: ReactNode;
  tone?: Tone;
  loading?: boolean;
  className?: string;
  /** Larger figure for the one number that matters most. */
  emphasis?: boolean;
}

export function StatCard({ title, value, icon, hint, tone = 'neutral', loading, className, emphasis }: StatCardProps) {
  return (
    <Card className={cn('relative overflow-hidden p-5 sm:p-6', emphasis && 'border-primary/20 bg-gradient-to-br from-card via-card to-primary/[0.06]', className)}>
      {emphasis && <span aria-hidden className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-primary/[0.06] blur-2xl" />}
      <div className="relative flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        {icon && (
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary [&_svg]:h-[1.125rem] [&_svg]:w-[1.125rem]">
            {icon}
          </span>
        )}
      </div>
      {loading ? (
        <Skeleton className="relative mt-4 h-9 w-36" />
      ) : (
        <p className={cn('relative tabular mt-3 font-display font-bold tracking-tight', emphasis ? 'text-4xl sm:text-[2.5rem]' : 'text-2xl', TONE[tone])}>{value}</p>
      )}
      {hint && <div className="relative mt-2 text-xs leading-relaxed text-muted-foreground">{hint}</div>}
    </Card>
  );
}
