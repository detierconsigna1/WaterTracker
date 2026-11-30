import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { AppText } from './AppText';

export type BadgeTone = 'safe' | 'caution' | 'danger' | 'water' | 'neutral';

const toneMap: Record<BadgeTone, { bg: 'safeSoft' | 'cautionSoft' | 'dangerSoft' | 'waterSoft' | 'lineSoft'; fg: 'safe' | 'caution' | 'danger' | 'waterDark' | 'muted' }> = {
  safe: { bg: 'safeSoft', fg: 'safe' },
  caution: { bg: 'cautionSoft', fg: 'caution' },
  danger: { bg: 'dangerSoft', fg: 'danger' },
  water: { bg: 'waterSoft', fg: 'waterDark' },
  neutral: { bg: 'lineSoft', fg: 'muted' },
};

export function Badge({
  label,
  tone = 'neutral',
  icon,
}: {
  label: string;
  tone?: BadgeTone;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  const { colors } = useTheme();
  const map = toneMap[tone];
  return (
    <View style={[styles.badge, { backgroundColor: colors[map.bg] }]}>
      {icon ? <Ionicons name={icon} size={11} color={colors[map.fg]} /> : null}
      <AppText variant="caption" tone={map.fg} style={styles.label}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  label: { fontSize: 10, letterSpacing: 0.4 },
});
