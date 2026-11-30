import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { newId } from '@/lib/id';

export type ToastTone = 'info' | 'success' | 'error';

interface ToastItem {
  id: string;
  tone: ToastTone;
  message: string;
}

interface ToastValue {
  push: (message: string, tone?: ToastTone) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastValue | null>(null);

const TONE_STYLE: Record<ToastTone, { icon: typeof Info; wrap: string; dot: string }> = {
  info: { icon: Info, wrap: 'border-line bg-surface text-ink', dot: 'bg-brand-500 text-white' },
  success: { icon: CheckCircle2, wrap: 'border-safe/30 bg-safe-soft text-safe-ink', dot: 'bg-safe text-white' },
  error: { icon: AlertTriangle, wrap: 'border-danger/30 bg-danger-soft text-danger-ink', dot: 'bg-danger text-white' },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timers.current.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const push = useCallback(
    (message: string, tone: ToastTone = 'info') => {
      const id = newId();
      setToasts((current) => [...current.slice(-2), { id, tone, message }]);
      const timer = window.setTimeout(() => dismiss(id), 4500);
      timers.current.push(timer);
    },
    [dismiss],
  );

  const value = useMemo<ToastValue>(() => ({ push, dismiss }), [push, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        role="status"
        className="pointer-events-none fixed inset-x-0 bottom-[88px] z-[120] flex flex-col items-center gap-2 px-3 md:bottom-6"
      >
        {toasts.map((toast) => {
          const style = TONE_STYLE[toast.tone];
          const Icon = style.icon;
          return (
            <div
              key={toast.id}
              className={cn(
                'pointer-events-auto flex w-full max-w-app animate-fade-up items-start gap-2.5 rounded-2xl border px-3 py-2.5 shadow-float',
                style.wrap,
              )}
            >
              <span className={cn('mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full', style.dot)}>
                <Icon size={14} />
              </span>
              <p className="min-w-0 flex-1 text-sm font-medium leading-snug">{toast.message}</p>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss"
                className="grid h-6 w-6 shrink-0 place-items-center rounded-full opacity-60 hover:opacity-100"
              >
                <X size={14} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside <ToastProvider>');
  return context;
}
