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
    <Card className={cn('p-5', className)}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{title}</p>
        {icon && <span className="text-muted-foreground [&_svg]:h-4 [&_svg]:w-4">{icon}</span>}
      </div>
      {loading ? (
        <Skeleton className="mt-3 h-8 w-32" />
      ) : (
        <p className={cn('tabular mt-2 font-display font-bold', emphasis ? 'text-4xl' : 'text-2xl', TONE[tone])}>{value}</p>
      )}
      {hint && <div className="mt-1.5 text-xs text-muted-foreground">{hint}</div>}
    </Card>
  );
}
