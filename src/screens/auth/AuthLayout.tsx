import type { ReactNode } from 'react';
import { BrandMark } from '@/components/BrandMark';
import { LanguagePills } from '@/components/LanguagePills';

export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-canvas">
      <div className="wt-grain bg-brand-600 px-5 pb-14 pt-6 text-white">
        <div className="mx-auto w-full max-w-app">
          <div className="flex items-start justify-between gap-3">
            <BrandMark inverse />
            <LanguagePills inverse />
          </div>
          <h1 className="mt-7 text-2xl font-bold leading-tight text-white">{title}</h1>
          {subtitle && (
            <p className="mt-1.5 max-w-[38ch] text-sm leading-relaxed text-white/80">{subtitle}</p>
          )}
        </div>
      </div>

      <main className="mx-auto -mt-8 w-full max-w-app px-4 pb-10">
        <div className="wt-card p-5">{children}</div>
        {footer && <div className="mt-5 text-center text-sm text-muted">{footer}</div>}
        <p className="mt-6 text-center text-[11px] leading-relaxed text-faint">
          Data Privacy Act (RA 10173) aligned · Works offline
        </p>
      </main>
    </div>
  );
}
