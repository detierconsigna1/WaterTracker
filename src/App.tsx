import { I18nProvider } from '@/i18n';
import { AuthProvider } from '@/providers/AuthProvider';
import { NetworkProvider } from '@/providers/NetworkProvider';
import { ThemeProvider } from '@/providers/ThemeProvider';
import { ToastProvider } from '@/providers/ToastProvider';
import { AppRouter } from '@/routes/AppRouter';

/**
 * WaterTrack — Module 2 shell.
 *
 * Provider order matters:
 *   i18n → theme → toast → network → auth → router
 * Every screen below the router can assume a language, a theme, a toast queue,
 * a connectivity state and a session.
 */
export default function App() {
  return (
    <I18nProvider>
      <ThemeProvider>
        <ToastProvider>
          <NetworkProvider>
            <AuthProvider>
              <AppRouter />
            </AuthProvider>
          </NetworkProvider>
        </ToastProvider>
      </ThemeProvider>
    </I18nProvider>
  );
}
