import { cn } from '@/lib/cn';
import { initials } from '@/lib/format';
import type { UserRole } from '@/data/types';

const ROLE_TONE: Record<UserRole, string> = {
  resident: 'bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-100',
  bhw: 'bg-safe-soft text-safe-ink dark:bg-safe/15 dark:text-safe',
  admin: 'bg-caution-soft text-caution-ink dark:bg-caution/15 dark:text-caution',
};

const SIZES = {
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-16 w-16 text-xl',
} as const;

export function Avatar({
  name,
  role = 'resident',
  size = 'md',
  className,
}: {
  name: string;
  role?: UserRole;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid shrink-0 place-items-center rounded-full font-bold ring-1 ring-inset ring-black/5',
        ROLE_TONE[role],
        SIZES[size],
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
