import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

const TONES = {
  brand: 'bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200',
  safe: 'bg-safe-soft text-safe dark:bg-safe/15',
  caution: 'bg-caution-soft text-caution-ink dark:bg-caution/15 dark:text-caution',
  danger: 'bg-danger-soft text-danger dark:bg-danger/15',
  nodata: 'bg-nodata-soft text-nodata-ink dark:bg-nodata/15 dark:text-muted',
} as const;

export function StatTile({
  icon,
  label,
  value,
  hint,
  tone = 'brand',
  className,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: keyof typeof TONES;
  className?: string;
}) {
  return (
    <div className={cn('wt-card p-3.5', className)}>
      <div className="flex items-start justify-between gap-2">
        <span className={cn('grid h-8 w-8 place-items-center rounded-xl', TONES[tone])}>{icon}</span>
        {hint && <span className="pt-0.5 text-[10px] font-medium uppercase tracking-wide text-faint">{hint}</span>}
      </div>
      <p className="mt-2.5 text-2xl font-bold leading-none text-ink">{value}</p>
      <p className="mt-1 text-xs font-medium leading-snug text-muted">{label}</p>
    </div>
  );
}
