import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { allPurokPulses, type PurokPulse } from '../../data/selectors';
import { useApp } from '../../data/store';
import { useTheme } from '../../theme/ThemeProvider';
import { AppText } from './AppText';
import { Badge } from './Badge';

function toneForPulse(pulse: PurokPulse): 'safe' | 'caution' | 'danger' | 'neutral' {
  if (pulse.tone === 'safe') return 'safe';
  if (pulse.tone === 'caution') return 'caution';
  if (pulse.tone === 'danger') return 'danger';
  return 'neutral';
}

export function PurokHeatMap({
  onSelect,
  compact = false,
}: {
  onSelect?: (purokId: string) => void;
  compact?: boolean;
}) {
  const { colors } = useTheme();
  const { state } = useApp();
  const pulses = allPurokPulses(state);

  return (
    <View style={styles.grid}>
      {pulses.map((pulse) => (
        <Pressable
          key={pulse.purok.id}
          onPress={() => onSelect?.(pulse.purok.id)}
          style={({ pressed }) => [
            styles.tile,
            {
              backgroundColor: colors.paper,
              borderColor: colors.line,
              opacity: pressed && onSelect ? 0.8 : 1,
              minHeight: compact ? 104 : 128,
            },
          ]}
        >
          <View style={styles.top}>
            <View style={styles.nameWrap}>
              <AppText variant="caption" tone="water" style={styles.code}>
                {pulse.purok.code}
              </AppText>
              <AppText variant="label" tone="ink" numberOfLines={1}>
                {pulse.purok.name}
              </AppText>
            </View>
            <Badge label={pulse.label} tone={toneForPulse(pulse)} />
          </View>
          <AppText variant="h2" tone="ink" style={styles.score}>
            {pulse.total ? `${pulse.score}%` : '—'}
          </AppText>
          <AppText variant="caption" tone="muted">
            {pulse.total ? `${pulse.total} responses today` : 'No responses today'}
          </AppText>
          {!compact ? (
            <View style={styles.counts}>
              <AppText variant="caption" tone="safe">
                {pulse.clear} clear
              </AppText>
              <AppText variant="caption" tone="caution">
                {pulse.cloudy + pulse.bad} issue
              </AppText>
              <AppText variant="caption" tone="danger">
                {pulse.noSupply} no water
              </AppText>
            </View>
          ) : null}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { flexBasis: '48%', flexGrow: 1, borderRadius: 15, borderWidth: 1, padding: 12, gap: 5 },
  top: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 6 },
  nameWrap: { flex: 1, minWidth: 0, gap: 1 },
  code: { fontSize: 9 },
  score: { fontSize: 24, lineHeight: 29, marginTop: 2 },
  counts: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 2 },
});
