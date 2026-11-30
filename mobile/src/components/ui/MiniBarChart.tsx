import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { AppText } from './AppText';

export function MiniBarChart({
  data,
  height = 92,
  tone = 'water',
}: {
  data: { label: string; count: number }[];
  height?: number;
  tone?: 'water' | 'safe' | 'caution' | 'danger';
}) {
  const { colors } = useTheme();
  const max = Math.max(1, ...data.map((item) => item.count));
  const color = {
    water: colors.water,
    safe: colors.safe,
    caution: colors.caution,
    danger: colors.danger,
  }[tone];

  return (
    <View style={styles.wrap}>
      <View style={[styles.chart, { height }]}>
        {data.map((item, index) => {
          const barHeight = Math.max(4, Math.round((item.count / max) * (height - 22)));
          return (
            <View key={`${item.label}-${index}`} style={styles.column}>
              <AppText variant="caption" tone="muted" style={styles.count}>
                {item.count}
              </AppText>
              <View style={[styles.bar, { height: barHeight, backgroundColor: color, opacity: item.count ? 1 : 0.28 }]} />
              <AppText variant="caption" tone="muted" style={styles.label}>
                {item.label}
              </AppText>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%' },
  chart: { flexDirection: 'row', alignItems: 'flex-end', gap: 5 },
  column: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 3 },
  count: { fontSize: 9 },
  bar: { width: '72%', maxWidth: 34, borderRadius: 5 },
  label: { fontSize: 9 },
});
