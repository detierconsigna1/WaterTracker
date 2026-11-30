import { Link } from 'react-router-dom';
import { Droplets, Home } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useI18n } from '@/i18n';
import { useAuth } from '@/providers/AuthProvider';
import { homePathFor, paths } from '@/routes/paths';

export function NotFoundScreen() {
  const { t } = useI18n();
  const { user } = useAuth();

  return (
    <div className="wt-grain grid min-h-dvh place-items-center bg-canvas px-6">
      <div className="w-full max-w-app text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-brand-50 text-brand-500 dark:bg-brand-900/40 dark:text-brand-200">
          <Droplets size={30} />
        </span>
        <p className="mt-5 text-5xl font-bold tracking-tight text-brand-500">404</p>
        <h1 className="mt-1 text-xl">{t('common.notFound')}</h1>
        <p className="mx-auto mt-2 max-w-[32ch] text-sm text-muted">{t('error.notFound')}</p>
        <Link to={user ? homePathFor(user.role) : paths.login} className="mt-5 block">
          <Button fullWidth icon={<Home size={17} />}>
            {t('common.goHome')}
          </Button>
        </Link>
      </div>
    </div>
  );
}
