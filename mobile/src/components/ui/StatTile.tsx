import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { AppText } from './AppText';
import { Card } from './Card';

type Tone = 'water' | 'safe' | 'caution' | 'danger';

export function StatTile({
  label,
  value,
  note,
  icon,
  tone = 'water',
  onPress,
}: {
  label: string;
  value: string | number;
  note?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  tone?: Tone;
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  const palette = {
    water: { bg: colors.waterSoft, fg: colors.waterDark },
    safe: { bg: colors.safeSoft, fg: colors.safe },
    caution: { bg: colors.cautionSoft, fg: colors.caution },
    danger: { bg: colors.dangerSoft, fg: colors.danger },
  }[tone];

  return (
    <Card onPress={onPress} style={styles.card}>
      <View style={styles.top}>
        <AppText variant="caption" tone="muted" numberOfLines={2} style={styles.label}>
          {label}
        </AppText>
        {icon ? (
          <View style={[styles.icon, { backgroundColor: palette.bg }]}>
            <Ionicons name={icon} size={16} color={palette.fg} />
          </View>
        ) : null}
      </View>
      <AppText variant="h1" tone="ink" style={styles.value}>
        {value}
      </AppText>
      {note ? (
        <AppText variant="small" tone="muted" numberOfLines={2}>
          {note}
        </AppText>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, minWidth: 140, gap: 6 },
  top: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  label: { flex: 1, fontSize: 10 },
  icon: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  value: { fontSize: 27, lineHeight: 32 },
});
