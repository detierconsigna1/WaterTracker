import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FullScreenLoader } from '@/components/ui/LoadingState';
import { ToastProvider } from '@/components/ui/Toast';
import { AppProvider, useApp } from '@/data/store';
import { I18nProvider } from '@/i18n';
import { ThemeProvider, useTheme } from '@/theme/ThemeProvider';

SplashScreen.setOptions({ duration: 500, fade: true });

function RootNavigator() {
  const { ready, user } = useApp();
  const { colors, isDark } = useTheme();

  if (!ready) return <FullScreenLoader />;

  const active = user?.status === 'active';

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen name="index" options={{ animation: 'fade' }} />
        <Stack.Protected guard={!user} redirectTo="/">
          <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
        </Stack.Protected>
        <Stack.Protected guard={Boolean(user && user.status !== 'active')} redirectTo="/">
          <Stack.Screen name="(pending)" options={{ animation: 'fade' }} />
        </Stack.Protected>
        <Stack.Protected guard={Boolean(active && user?.role === 'resident')} redirectTo="/">
          <Stack.Screen name="(resident)" />
        </Stack.Protected>
        <Stack.Protected guard={Boolean(active && user?.role === 'bhw')} redirectTo="/">
          <Stack.Screen name="(bhw)" />
        </Stack.Protected>
        <Stack.Protected guard={Boolean(active && user?.role === 'admin')} redirectTo="/">
          <Stack.Screen name="(admin)" />
        </Stack.Protected>
        <Stack.Protected guard={Boolean(active)} redirectTo="/">
          <Stack.Screen name="(shared)" />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <I18nProvider>
          <AppProvider>
            <ToastProvider>
              <RootNavigator />
            </ToastProvider>
          </AppProvider>
        </I18nProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
