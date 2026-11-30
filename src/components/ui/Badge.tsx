import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type BadgeTone = 'brand' | 'safe' | 'caution' | 'danger' | 'nodata' | 'neutral';

const TONES: Record<BadgeTone, string> = {
  brand: 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200',
  safe: 'bg-safe-soft text-safe-ink dark:bg-safe/15 dark:text-safe',
  caution: 'bg-caution-soft text-caution-ink dark:bg-caution/15 dark:text-caution',
  danger: 'bg-danger-soft text-danger-ink dark:bg-danger/15 dark:text-danger',
  nodata: 'bg-nodata-soft text-nodata-ink dark:bg-nodata/15 dark:text-muted',
  neutral: 'bg-canvas text-muted ring-1 ring-line',
};

export function Badge({
  tone = 'neutral',
  children,
  className,
  dot = false,
}: {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
  dot?: boolean;
}) {
  return (
    <span className={cn('wt-badge', TONES[tone], className)}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}
