import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { AppText } from './AppText';
import { BrandMark } from './BrandMark';

export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.wrap}>
      <ActivityIndicator color={colors.water} size="large" />
      <AppText variant="small" tone="muted">
        {label}
      </AppText>
    </View>
  );
}

export function FullScreenLoader({ label = 'Preparing your barangay dashboard…' }: { label?: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.full, { backgroundColor: colors.bg }]}>
      <BrandMark size={64} />
      <View style={styles.launchText}>
        <AppText variant="h1" tone="ink">
          WaterTrack
        </AppText>
        <AppText variant="small" tone="muted" style={styles.center}>
          {label}
        </AppText>
      </View>
      <ActivityIndicator color={colors.water} size="small" />
      <AppText variant="caption" tone="faint">
        Barangay water monitoring
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', paddingVertical: 40, gap: 10 },
  full: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 32 },
  launchText: { alignItems: 'center', gap: 4 },
  center: { textAlign: 'center' },
});
