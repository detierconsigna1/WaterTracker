import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../../data/store';
import { useTheme } from '../../theme/ThemeProvider';
import { roleHomePath, roleProfilePath } from '../../utils/navigation';
import { AppText } from './AppText';
import { Avatar } from './Avatar';
import { BrandMark } from './BrandMark';

export function AppHeader({
  title,
  subtitle,
  back = false,
  showBrand = true,
  showNotifications = true,
  right,
}: {
  title: string;
  subtitle?: string;
  back?: boolean;
  showBrand?: boolean;
  showNotifications?: boolean;
  right?: ReactNode;
}) {
  const { colors } = useTheme();
  const { user, unreadCount } = useApp();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else if (user) {
      router.replace(roleHomePath(user.role));
    }
  };

  return (
    <View
      style={[
        styles.header,
        {
          paddingTop: Math.max(insets.top, 10) + 6,
          backgroundColor: colors.paper,
          borderBottomColor: colors.line,
        },
      ]}
    >
      <View style={styles.row}>
        {back ? (
          <Pressable
            onPress={goBack}
            style={({ pressed }) => [
              styles.iconButton,
              { backgroundColor: colors.lineSoft, opacity: pressed ? 0.7 : 1 },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={8}
          >
            <Ionicons name="chevron-back" size={22} color={colors.ink} />
          </Pressable>
        ) : showBrand ? (
          <BrandMark size={36} />
        ) : null}

        <View style={styles.titleWrap}>
          <AppText variant="h3" tone="ink" numberOfLines={1} style={styles.title}>
            {title}
          </AppText>
          {subtitle ? (
            <AppText variant="small" tone="muted" numberOfLines={1}>
              {subtitle}
            </AppText>
          ) : null}
        </View>

        {right ?? (
          <View style={styles.actions}>
            {showNotifications ? (
              <Pressable
                onPress={() => router.push('/notifications')}
                style={({ pressed }) => [
                  styles.iconButton,
                  { backgroundColor: colors.lineSoft, opacity: pressed ? 0.7 : 1 },
                ]}
                accessibilityRole="button"
                accessibilityLabel="Notifications"
                hitSlop={8}
              >
                <Ionicons name="notifications-outline" size={20} color={colors.ink} />
                {unreadCount > 0 ? (
                  <View style={[styles.badge, { backgroundColor: colors.danger }]}>
                    <AppText variant="caption" tone="white" style={styles.badgeText}>
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </AppText>
                  </View>
                ) : null}
              </Pressable>
            ) : null}
            {user ? (
              <Pressable
                onPress={() => router.push(roleProfilePath(user.role))}
                accessibilityRole="button"
                accessibilityLabel="Profile"
                hitSlop={6}
              >
                <Avatar name={user.fullName} size={36} />
              </Pressable>
            ) : null}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  titleWrap: { flex: 1, minWidth: 0 },
  title: { letterSpacing: -0.2 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  badgeText: { fontSize: 9, lineHeight: 11, letterSpacing: 0 },
});
