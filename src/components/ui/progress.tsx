import { cn } from '@/lib/utils';

interface ProgressProps {
  /** 0..100+ (values above 100 are clamped visually) */
  value: number;
  indicatorClassName?: string;
  className?: string;
  label: string;
}

export function Progress({ value, indicatorClassName, className, label }: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      className={cn('h-2 w-full overflow-hidden rounded-full bg-secondary', className)}
    >
      <div className={cn('h-full rounded-full transition-all', indicatorClassName)} style={{ width: `${clamped}%` }} />
    </div>
  );
}
