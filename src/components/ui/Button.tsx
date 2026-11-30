import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: ReactNode;
  iconRight?: ReactNode;
}

const VARIANTS: Record<Variant, string> = {
  primary: 'wt-btn-primary',
  secondary: 'wt-btn-secondary',
  ghost: 'wt-btn-ghost',
  danger: 'wt-btn bg-danger text-white hover:bg-danger/90',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', loading, fullWidth, icon, iconRight, className, children, disabled, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      disabled={disabled || loading}
      className={cn(VARIANTS[variant], fullWidth && 'w-full', className)}
      {...rest}
    >
      {loading ? <Loader2 size={18} className="animate-spin" /> : icon}
      {children}
      {!loading && iconRight}
    </button>
  );
});

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  children: ReactNode;
  tone?: 'default' | 'brand';
}

export function IconButton({ label, children, className, tone = 'default', ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        'relative grid h-10 w-10 shrink-0 place-items-center rounded-full transition active:scale-95',
        tone === 'brand'
          ? 'bg-brand-500 text-white hover:bg-brand-600'
          : 'bg-raised text-muted ring-1 ring-line hover:text-ink',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
