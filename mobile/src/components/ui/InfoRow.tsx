import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { AppText } from './AppText';

export function InfoRow({
  label,
  value,
  icon,
  last = false,
}: {
  label: string;
  value: string;
  icon?: keyof typeof Ionicons.glyphMap;
  last?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.row, !last && { borderBottomColor: colors.lineSoft, borderBottomWidth: 1 }]}>
      <View style={styles.labelWrap}>
        {icon ? <Ionicons name={icon} size={15} color={colors.muted} /> : null}
        <AppText variant="small" tone="muted">
          {label}
        </AppText>
      </View>
      <AppText variant="small" tone="ink" style={styles.value}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 10 },
  labelWrap: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  value: { flex: 1, textAlign: 'right', fontWeight: '600' },
});
