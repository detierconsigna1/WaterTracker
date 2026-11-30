import type { ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn('animate-spin text-brand-500', className)} size={20} />;
}

export function LoadingBlock({ label = 'Loading…', rows = 3 }: { label?: string; rows?: number }) {
  return (
    <div className="space-y-2.5" aria-busy="true" aria-label={label}>
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="wt-card flex items-center gap-3 p-4">
          <div className="wt-skeleton h-10 w-10 rounded-full" />
          <div className="flex-1 space-y-2">
            <div className="wt-skeleton h-3 w-2/3" />
            <div className="wt-skeleton h-3 w-1/3" />
          </div>
        </div>
      ))}
      <p className="pt-1 text-center text-xs text-faint">{label}</p>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  body,
  action,
  className,
}: {
  icon: ReactNode;
  title: string;
  body?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col items-center px-5 py-8 text-center', className)}>
      <span className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-900/40 dark:text-brand-200">
        {icon}
      </span>
      <h3 className="text-base">{title}</h3>
      {body && <p className="mt-1 max-w-[34ch] text-sm leading-relaxed text-muted">{body}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
