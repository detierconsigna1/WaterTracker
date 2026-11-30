import { Droplets } from 'lucide-react';
import { cn } from '@/lib/cn';
import { APP } from '@/lib/env';

export function BrandMark({
  inverse = false,
  compact = false,
  className,
}: {
  inverse?: boolean;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <span
        className={cn(
          'grid shrink-0 place-items-center rounded-2xl',
          compact ? 'h-9 w-9' : 'h-11 w-11',
          inverse
            ? 'bg-white/15 text-white ring-1 ring-white/30'
            : 'bg-brand-500 text-white shadow-card',
        )}
      >
        <Droplets size={compact ? 18 : 23} strokeWidth={2.2} />
      </span>
      <div className="min-w-0 leading-tight">
        <p className={cn('font-bold tracking-tight', compact ? 'text-sm' : 'text-lg', inverse ? 'text-white' : 'text-ink')}>
          WaterTrack
        </p>
        {!compact && (
          <p className={cn('truncate text-[11px]', inverse ? 'text-white/75' : 'text-faint')}>
            {APP.barangayName} · {APP.barangayCity}
          </p>
        )}
      </div>
    </div>
  );
}
