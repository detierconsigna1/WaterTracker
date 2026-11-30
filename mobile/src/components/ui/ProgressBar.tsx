import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';

export function ProgressBar({
  value,
  tone = 'water',
  height = 8,
}: {
  value: number;
  tone?: 'water' | 'safe' | 'caution' | 'danger';
  height?: number;
}) {
  const { colors } = useTheme();
  const bg = {
    water: colors.water,
    safe: colors.safe,
    caution: colors.caution,
    danger: colors.danger,
  }[tone];
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <View style={[styles.track, { backgroundColor: colors.lineSoft, height, borderRadius: height / 2 }]}>
      <View style={{ width: `${clamped}%`, backgroundColor: bg, height, borderRadius: height / 2 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { width: '100%', overflow: 'hidden' },
});
