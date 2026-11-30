import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { AppText } from './AppText';

export function BrandMark({ size = 40, withWordmark = false }: { size?: number; withWordmark?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <View
        style={[
          styles.mark,
          {
            width: size,
            height: size,
            borderRadius: size * 0.3,
            backgroundColor: colors.water,
            shadowColor: colors.water,
          },
        ]}
      >
        <Ionicons name="water" size={size * 0.58} color={colors.white} />
      </View>
      {withWordmark ? (
        <View style={styles.wordmark}>
          <AppText variant="h3" tone="ink" style={styles.wordmarkTitle}>
            WaterTrack
          </AppText>
          <AppText variant="caption" tone="muted">
            San Isidro
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  wordmark: { gap: 1 },
  wordmarkTitle: { letterSpacing: -0.3 },
});
