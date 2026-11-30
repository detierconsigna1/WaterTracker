import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';

export const unstable_settings = { initialRouteName: 'admin' };

export default function AdminTabsLayout() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.water,
        tabBarInactiveTintColor: colors.muted,
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          backgroundColor: colors.paper,
          borderTopColor: colors.line,
          height: 58 + insets.bottom,
          paddingTop: 6,
          paddingBottom: Math.max(insets.bottom, 8),
        },
        tabBarLabelStyle: { fontSize: 9, fontWeight: '700' },
      }}
    >
      <Tabs.Screen
        name="admin"
        options={{
          title: t('nav.overview'),
          tabBarIcon: ({ color, size }) => <Ionicons name="grid-outline" size={size} color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: t('nav.explore'),
          tabBarIcon: ({ color, size }) => <Ionicons name="search-outline" size={size} color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="admin-incidents"
        options={{
          title: t('nav.incidents'),
          tabBarIcon: ({ color, size }) => <Ionicons name="alert-circle-outline" size={size} color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="admin-reports"
        options={{
          title: t('nav.reports'),
          tabBarIcon: ({ color, size }) => <Ionicons name="bar-chart-outline" size={size} color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="admin-users"
        options={{
          title: t('nav.users'),
          tabBarIcon: ({ color, size }) => <Ionicons name="people-outline" size={size} color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="admin-more"
        options={{
          title: t('nav.more'),
          tabBarIcon: ({ color, size }) => <Ionicons name="menu-outline" size={size} color={color as string} />,
        }}
      />
    </Tabs>
  );
}
