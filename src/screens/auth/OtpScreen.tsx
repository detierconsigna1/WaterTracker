import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent as ReactClipboardEvent,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ArrowRight, KeyRound, ShieldCheck } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { Button } from '@/components/ui/Button';
import { authRepo } from '@/data/repositories/auth';
import { translate, useI18n } from '@/i18n';
import { APP } from '@/lib/env';
import { messageForError } from '@/lib/errors';
import { cn } from '@/lib/cn';
import { useToast } from '@/providers/ToastProvider';
import { useAuth } from '@/providers/AuthProvider';
import { homePathFor, paths } from '@/routes/paths';

const LENGTH = 6;

export function OtpScreen() {
  const { t, setLanguage } = useI18n();
  const { push } = useToast();
  const { refresh } = useAuth();
  const navigate = useNavigate();

  const pending = useMemo(() => authRepo.pendingRegistration(), []);
  const [digits, setDigits] = useState<string[]>(Array(LENGTH).fill(''));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState(30);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    inputs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = window.setTimeout(() => setSeconds((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);

  if (!pending) return <Navigate to={paths.register} replace />;

  const code = digits.join('');

  const setDigit = (index: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, '');
    if (!cleaned) {
      setDigits((current) => current.map((digit, i) => (i === index ? '' : digit)));
      return;
    }
    setDigits((current) => {
      const next = [...current];
      cleaned.split('').forEach((char, offset) => {
        if (index + offset < LENGTH) next[index + offset] = char;
      });
      return next;
    });
    const target = Math.min(index + cleaned.length, LENGTH - 1);
    inputs.current[target]?.focus();
  };

  const onKeyDown = (index: number, event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      event.preventDefault();
      setDigits((current) => current.map((digit, i) => (i === index - 1 ? '' : digit)));
      inputs.current[index - 1]?.focus();
    }
    if (event.key === 'ArrowLeft' && index > 0) inputs.current[index - 1]?.focus();
    if (event.key === 'ArrowRight' && index < LENGTH - 1) inputs.current[index + 1]?.focus();
  };

  const onPaste = (event: ReactClipboardEvent<HTMLInputElement>) => {
    const text = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, LENGTH);
    if (!text) return;
    event.preventDefault();
    setDigits(Array.from({ length: LENGTH }, (_, index) => text[index] ?? ''));
    inputs.current[Math.min(text.length, LENGTH) - 1]?.focus();
  };

  const submit = async (event?: FormEvent) => {
    event?.preventDefault();
    setError(null);
    if (code.length !== LENGTH) {
      setError(t('auth.otpInvalid'));
      return;
    }
    setBusy(true);
    try {
      const session = await authRepo.verifyRegistration(code);
      await refresh();
      setLanguage(session.language);
      push(translate(session.language, 'auth.registered'), 'success');
      navigate(homePathFor(session.role), { replace: true });
    } catch (cause) {
      setError(messageForError(cause, t));
    } finally {
      setBusy(false);
    }
  };

  const resend = () => {
    try {
      authRepo.resendOtp();
      setSeconds(30);
      setDigits(Array(LENGTH).fill(''));
      setError(null);
      inputs.current[0]?.focus();
      push(t('auth.otpDemo', { code: APP.demoOtp }), 'info');
    } catch (cause) {
      setError(messageForError(cause, t));
    }
  };

  const changeNumber = () => {
    authRepo.cancelRegistration();
    navigate(paths.register, { replace: true });
  };

  return (
    <AuthLayout
      title={t('auth.otpTitle')}
      subtitle={t('auth.otpSubtitle', { phone: pending.mobile })}
      footer={
        <button
          type="button"
          onClick={changeNumber}
          className="inline-flex items-center gap-1.5 font-semibold text-brand-600 hover:underline"
        >
          <ArrowLeft size={14} />
          {t('auth.changeNumber')}
        </button>
      }
    >
      <div className="mb-5 flex items-center gap-2.5">
        <span className="grid h-10 w-10 place-items-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200">
          <ShieldCheck size={20} />
        </span>
        <div>
          <p className="text-sm font-semibold">{t('auth.otpTitle')}</p>
          <p className="text-xs text-muted">{t('auth.otpSubtitle', { phone: pending.mobile })}</p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-xl border border-danger/30 bg-danger-soft px-3 py-2.5 text-sm text-danger-ink dark:bg-danger/10 dark:text-danger"
        >
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          <p className="leading-snug">{error}</p>
        </div>
      )}

      <form onSubmit={submit}>
        <div className="grid grid-cols-6 gap-1.5" role="group" aria-label={t('auth.otpTitle')}>
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(element) => {
                inputs.current[index] = element;
              }}
              value={digit}
              onChange={(event) => setDigit(index, event.target.value)}
              onKeyDown={(event) => onKeyDown(index, event)}
              onPaste={onPaste}
              inputMode="numeric"
              autoComplete={index === 0 ? 'one-time-code' : 'off'}
              maxLength={1}
              aria-label={`Digit ${index + 1}`}
              className={cn(
                'h-14 w-full rounded-xl border bg-raised text-center text-xl font-bold text-ink transition',
                'focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15',
                digit ? 'border-brand-300' : 'border-line',
              )}
            />
          ))}
        </div>

        <p className="mt-3 flex items-center gap-1.5 rounded-xl bg-caution-soft px-3 py-2 text-[11px] font-medium text-caution-ink dark:bg-caution/10 dark:text-caution">
          <KeyRound size={13} className="shrink-0" />
          {t('auth.otpDemo', { code: APP.demoOtp })}
        </p>

        <div className="mt-4">
          <Button type="submit" fullWidth loading={busy} iconRight={<ArrowRight size={18} />}>
            {t('auth.verify')}
          </Button>
        </div>
      </form>

      <div className="mt-4 text-center">
        {seconds > 0 ? (
          <p className="text-xs text-faint">{t('auth.resendIn', { seconds })}</p>
        ) : (
          <button
            type="button"
            onClick={resend}
            className="text-xs font-semibold text-brand-600 hover:underline"
          >
            {t('auth.resend')}
          </button>
        )}
      </div>
    </AuthLayout>
  );
}
