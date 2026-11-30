import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Droplets, HeartHandshake, Megaphone, ShieldCheck } from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { LanguagePills } from '@/components/LanguagePills';
import { Button } from '@/components/ui/Button';
import { useI18n, type TranslationKey } from '@/i18n';
import { cn } from '@/lib/cn';
import { ONBOARDED_KEY, paths } from '@/routes/paths';

const SLIDES: Array<{
  icon: typeof Droplets;
  title: TranslationKey;
  body: TranslationKey;
  tone: string;
  chip: string;
}> = [
  {
    icon: Droplets,
    title: 'onboarding.1.title',
    body: 'onboarding.1.body',
    tone: 'from-brand-500 to-brand-700',
    chip: 'bg-brand-500',
  },
  {
    icon: Megaphone,
    title: 'onboarding.2.title',
    body: 'onboarding.2.body',
    tone: 'from-safe to-brand-700',
    chip: 'bg-safe',
  },
  {
    icon: HeartHandshake,
    title: 'onboarding.3.title',
    body: 'onboarding.3.body',
    tone: 'from-caution to-brand-700',
    chip: 'bg-caution',
  },
];

export function OnboardingScreen() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);

  const finish = () => {
    localStorage.setItem(ONBOARDED_KEY, '1');
    navigate(paths.login, { replace: true });
  };

  const slide = SLIDES[index];
  const Icon = slide.icon;
  const last = index === SLIDES.length - 1;

  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <header className="mx-auto flex w-full max-w-app items-center justify-between px-5 pt-6">
        <BrandMark compact />
        <button
          type="button"
          onClick={finish}
          className="min-h-tap rounded-xl px-3 text-sm font-semibold text-muted hover:text-ink"
        >
          {t('common.skip')}
        </button>
      </header>

      <main className="mx-auto flex w-full max-w-app flex-1 flex-col px-5">
        <div className="relative mt-8 flex flex-1 items-center justify-center">
          <div className="absolute h-64 w-64 rounded-full bg-brand-50 dark:bg-brand-900/30" />
          <div className="absolute h-48 w-48 rounded-full bg-brand-100/70 dark:bg-brand-900/50" />
          <div
            className={cn(
              'relative grid h-36 w-36 place-items-center rounded-[2.5rem] bg-gradient-to-br text-white shadow-float',
              slide.tone,
            )}
          >
            <Icon size={62} strokeWidth={1.8} />
          </div>
          <span className="absolute left-6 top-6 grid h-11 w-11 place-items-center rounded-2xl bg-surface text-brand-500 shadow-card">
            <ShieldCheck size={20} />
          </span>
          <span className="absolute bottom-8 right-7 grid h-10 w-10 place-items-center rounded-2xl bg-surface text-safe shadow-card">
            <Droplets size={18} />
          </span>
        </div>

        <div className="pb-2 text-center">
          <div className="mb-3 flex justify-center gap-1.5">
            {SLIDES.map((item, dot) => (
              <button
                key={item.title}
                type="button"
                aria-label={`Slide ${dot + 1}`}
                onClick={() => setIndex(dot)}
                className={cn(
                  'h-1.5 rounded-full transition-all',
                  dot === index ? 'w-6 bg-brand-500' : 'w-1.5 bg-line',
                )}
              />
            ))}
          </div>
          <h1 className="text-2xl leading-tight">{t(slide.title)}</h1>
          <p className="mx-auto mt-2.5 max-w-[36ch] text-sm leading-relaxed text-muted">
            {t(slide.body)}
          </p>
        </div>
      </main>

      <footer className="mx-auto w-full max-w-app px-5 pb-8 pt-4">
        <div className="mb-4 flex justify-center">
          <LanguagePills full />
        </div>
        <Button
          fullWidth
          onClick={() => (last ? finish() : setIndex((value) => value + 1))}
          iconRight={<ArrowRight size={18} />}
        >
          {last ? t('onboarding.getStarted') : t('common.next')}
        </Button>
        <button
          type="button"
          onClick={finish}
          className="mt-2 min-h-tap w-full text-sm font-medium text-faint hover:text-muted"
        >
          {t('auth.haveAccount')} {t('auth.signIn')}
        </button>
      </footer>
    </div>
  );
}
