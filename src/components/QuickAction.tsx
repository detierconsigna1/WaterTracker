import { Link } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/cn';

const TONES = {
  brand: 'bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200',
  safe: 'bg-safe-soft text-safe dark:bg-safe/15',
  caution: 'bg-caution-soft text-caution-ink dark:bg-caution/15 dark:text-caution',
  danger: 'bg-danger-soft text-danger dark:bg-danger/15',
  nodata: 'bg-nodata-soft text-nodata-ink dark:bg-nodata/15 dark:text-muted',
} as const;

export function QuickAction({
  to,
  icon: Icon,
  label,
  tone = 'brand',
}: {
  to: string;
  icon: LucideIcon;
  label: string;
  tone?: keyof typeof TONES;
}) {
  return (
    <Link
      to={to}
      className="group flex min-h-[76px] flex-col justify-between rounded-2xl border border-line bg-surface p-3 shadow-card transition active:scale-[0.985] hover:border-brand-200 hover:bg-brand-50/40 dark:hover:bg-brand-900/20"
    >
      <span className={cn('grid h-9 w-9 place-items-center rounded-xl', TONES[tone])}>
        <Icon size={18} />
      </span>
      <span className="mt-2 flex items-center justify-between gap-1">
        <span className="text-xs font-semibold leading-tight text-ink">{label}</span>
        <ChevronRight size={14} className="shrink-0 text-faint transition group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
