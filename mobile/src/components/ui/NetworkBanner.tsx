import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useApp } from '../../data/store';
import { useTheme } from '../../theme/ThemeProvider';
import { useI18n } from '../../i18n';
import { AppText } from './AppText';

export function NetworkBanner() {
  const { colors } = useTheme();
  const { online, state } = useApp();
  const { t } = useI18n();
  const router = useRouter();
  const pending = state.outbox.length;

  if (online && pending === 0) return null;

  const offline = !online;
  const bg = offline ? colors.cautionSoft : colors.waterSoft;
  const fg = offline ? colors.caution : colors.waterDark;

  return (
    <Pressable
      onPress={() => router.push('/sync')}
      style={({ pressed }) => [
        styles.banner,
        { backgroundColor: bg, borderBottomColor: colors.line, opacity: pressed ? 0.85 : 1 },
      ]}
      accessibilityRole="button"
      accessibilityLabel={offline ? 'Offline mode' : 'Pending sync'}
    >
      <Ionicons name={offline ? 'cloud-offline-outline' : 'cloud-upload-outline'} size={16} color={fg} />
      <AppText variant="small" style={{ color: fg, flex: 1 }}>
        {offline ? t('common.offline') : t('common.pendingSync', { count: pending })}
      </AppText>
      <Ionicons name="chevron-forward" size={16} color={fg} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
