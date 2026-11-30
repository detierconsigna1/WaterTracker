import type { CSSProperties, ReactNode } from 'react';
import { Card, SectionHeader } from '@/components/ui/Card';
import { cn } from '@/lib/cn';

export const CHART_COLORS = {
  brand: '#0288D1',
  brandLight: '#7CC7EC',
  safe: '#0FA36B',
  safeLight: '#7BD7B3',
  caution: '#E39A02',
  cautionLight: '#F2C86B',
  danger: '#D8382B',
  dangerLight: '#EE8A82',
  nodata: '#8A9BA6',
  nodataLight: '#C4D1D8',
  ink: '#0A2A3B',
} as const;

export const CHART_TOOLTIP: {
  contentStyle: CSSProperties;
  labelStyle: CSSProperties;
  itemStyle: CSSProperties;
} = {
  contentStyle: {
    background: 'var(--wt-surface)',
    border: '1px solid var(--wt-line)',
    borderRadius: 12,
    boxShadow: '0 10px 30px rgba(10, 42, 59, 0.12)',
    color: 'var(--wt-ink)',
    fontSize: 12,
    padding: '8px 10px',
  },
  labelStyle: { color: 'var(--wt-muted)', fontSize: 11, marginBottom: 4 },
  itemStyle: { color: 'var(--wt-ink)', fontSize: 12, padding: 0 },
};

export const CHART_AXIS_TICK = { fill: 'var(--wt-muted)', fontSize: 11 };
export const CHART_GRID_STROKE = 'var(--wt-line)';

export function ChartCard({
  title,
  subtitle,
  action,
  children,
  empty,
  emptyLabel,
  className,
  heightClass = 'h-56 sm:h-64',
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children?: ReactNode;
  empty?: boolean;
  emptyLabel?: string;
  className?: string;
  heightClass?: string;
}) {
  return (
    <Card className={cn('p-4', className)}>
      <SectionHeader title={title} subtitle={subtitle} action={action} />
      {empty ? (
        <div
          className={cn(
            'grid place-items-center rounded-xl border border-dashed border-line bg-canvas px-4 text-center text-xs text-muted',
            heightClass,
          )}
        >
          {emptyLabel}
        </div>
      ) : (
        <div className={cn('w-full', heightClass)}>{children}</div>
      )}
    </Card>
  );
}
