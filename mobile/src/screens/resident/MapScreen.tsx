import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { InfoRow } from '@/components/ui/InfoRow';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { PurokHeatMap } from '@/components/ui/PurokHeatMap';
import { Screen } from '@/components/ui/Screen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import {
  findPurok,
  healthRiskForPurok,
  latestSanitationForPurok,
  pulseForPurok,
  sanitationScoreForPurok,
  sourceStatusForPurok,
  stationForPurok,
} from '@/data/selectors';
import { useApp } from '@/data/store';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { formatDate } from '@/utils/format';
import { sourceStatusLabel } from '@/utils/labels';

function pulseColor(pulse: ReturnType<typeof pulseForPurok>, colors: ReturnType<typeof useTheme>['colors']) {
  if (pulse.tone === 'safe') return colors.safe;
  if (pulse.tone === 'caution') return colors.caution;
  if (pulse.tone === 'danger') return colors.danger;
  return colors.faint;
}

export function MapScreen({ standalone = false }: { standalone?: boolean }) {
  const { colors } = useTheme();
  const { t } = useI18n();
  const router = useRouter();
  const { state, user } = useApp();
  const [selectedId, setSelectedId] = useState<string | null>(user?.purokId ?? state.puroks[0]?.id ?? null);
  const selected = findPurok(state, selectedId);
  const pulse = selected ? pulseForPurok(state, selected) : null;
  const sourceStatus = selected ? sourceStatusForPurok(state, selected.id) : 'unknown';
  const sanitation = selected ? sanitationScoreForPurok(state, selected.id) : 0;
  const latestSanitation = selected ? latestSanitationForPurok(state, selected.id) : undefined;
  const health = selected ? healthRiskForPurok(state, selected.id) : { level: 'low' as const, count: 0, label: 'Low' };
  const sources = selected ? state.sources.filter((source) => source.purokId === selected.id && source.active) : [];
  const stations = selected ? stationForPurok(state, selected.id) : [];

  const lats = state.puroks.map((purok) => purok.lat);
  const lngs = state.puroks.map((purok) => purok.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);

  return (
    <Screen
      title={t('nav.map')}
      subtitle="A stylized view of purok water status, sources, and stations."
      back={standalone}
    >
      <Card padded={false} style={styles.mapCard}>
        <View style={[styles.canvas, { backgroundColor: colors.waterTint, borderColor: colors.line }]}>
          <View style={[styles.road, styles.road1, { backgroundColor: colors.line }]} />
          <View style={[styles.road, styles.road2, { backgroundColor: colors.line }]} />
          <View style={[styles.road, styles.road3, { backgroundColor: colors.line }]} />
          <View style={[styles.waterway, { backgroundColor: colors.waterSoft }]} />
          <View style={styles.mapBadge}>
            <Ionicons name="navigate-outline" size={13} color={colors.water} />
            <AppText variant="caption" tone="water">
              Barangay San Isidro
            </AppText>
          </View>
          {state.puroks.map((purok) => {
            const p = pulseForPurok(state, purok);
            const left = 10 + ((purok.lng - minLng) / (maxLng - minLng || 1)) * 70;
            const top = 12 + ((maxLat - purok.lat) / (maxLat - minLat || 1)) * 62;
            const active = selectedId === purok.id;
            const color = pulseColor(p, colors);
            return (
              <Pressable
                key={purok.id}
                onPress={() => setSelectedId(purok.id)}
                style={({ pressed }) => [
                  styles.pinWrap,
                  { left: `${left}%`, top: `${top}%`, opacity: pressed ? 0.75 : 1 },
                ]}
                accessibilityRole="button"
                accessibilityLabel={`${purok.name}: ${p.label}`}
              >
                <View
                  style={[
                    styles.pin,
                    {
                      backgroundColor: active ? color : colors.paper,
                      borderColor: color,
                      transform: [{ scale: active ? 1.08 : 1 }],
                    },
                  ]}
                >
                  <AppText variant="caption" tone={active ? 'white' : 'ink'} style={styles.pinText}>
                    {purok.code.replace('P', '')}
                  </AppText>
                </View>
                <View style={[styles.pinLabel, { backgroundColor: colors.paper, borderColor: colors.line }]}>
                  <AppText variant="caption" tone="ink" style={styles.pinLabelText} numberOfLines={1}>
                    {purok.name.replace('Purok ', '')}
                  </AppText>
                </View>
              </Pressable>
            );
          })}
          <View style={[styles.legend, { backgroundColor: colors.paper, borderColor: colors.line }]}>
            {[
              { label: t('map.safe'), color: colors.safe },
              { label: t('map.caution'), color: colors.caution },
              { label: t('map.problem'), color: colors.danger },
              { label: t('map.nodata'), color: colors.faint },
            ].map((item) => (
              <View key={item.label} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                <AppText variant="caption" tone="muted">
                  {item.label}
                </AppText>
              </View>
            ))}
          </View>
        </View>
      </Card>

      {selected && pulse ? (
        <Card style={styles.detailCard}>
          <View style={styles.detailTop}>
            <View style={styles.detailTitleWrap}>
              <AppText variant="caption" tone="water">
                {selected.code}
              </AppText>
              <AppText variant="h2" tone="ink">
                {selected.name}
              </AppText>
              <AppText variant="small" tone="muted">
                {selected.description}
              </AppText>
            </View>
            <Badge label={pulse.label} tone={pulse.tone === 'danger' ? 'danger' : pulse.tone === 'caution' ? 'caution' : pulse.tone === 'safe' ? 'safe' : 'neutral'} />
          </View>
          <View style={styles.detailStats}>
            <View style={styles.detailStat}>
              <AppText variant="h3" tone="ink">
                {pulse.total ? `${pulse.score}%` : '—'}
              </AppText>
              <AppText variant="caption" tone="muted">
                Clear today
              </AppText>
            </View>
            <View style={styles.detailStat}>
              <AppText variant="h3" tone="ink">
                {selected.population}
              </AppText>
              <AppText variant="caption" tone="muted">
                Residents
              </AppText>
            </View>
            <View style={styles.detailStat}>
              <AppText variant="h3" tone="ink">
                {sources.length}
              </AppText>
              <AppText variant="caption" tone="muted">
                Sources
              </AppText>
            </View>
            <View style={styles.detailStat}>
              <AppText variant="h3" tone="ink">
                {stations.length}
              </AppText>
              <AppText variant="caption" tone="muted">
                Stations
              </AppText>
            </View>
          </View>
          <ProgressBar value={pulse.score} tone={pulse.tone === 'danger' ? 'danger' : pulse.tone === 'caution' ? 'caution' : 'safe'} />
          <View style={styles.infoList}>
            <InfoRow label="Source status" value={sourceStatusLabel[sourceStatus]} icon="water-outline" />
            <InfoRow label="Sanitation score" value={sanitation ? `${sanitation}/100` : 'No survey yet'} icon="home-outline" />
            <InfoRow label="Health risk" value={`${health.label} · ${health.count} case${health.count === 1 ? '' : 's'}`} icon="medkit-outline" />
            <InfoRow label="Last sanitation survey" value={latestSanitation ? formatDate(latestSanitation.inspectedAt) : 'No survey yet'} icon="calendar-outline" last />
          </View>
          <View style={styles.detailActions}>
            <Button title="Sources" size="sm" icon="water-outline" onPress={() => router.push(`/sources?purokId=${selected.id}`)} />
            <Button title="Stations" size="sm" variant="outline" icon="storefront-outline" onPress={() => router.push(`/stations?purokId=${selected.id}`)} />
            <Button title="Advisories" size="sm" variant="outline" icon="megaphone-outline" onPress={() => router.push('/advisories')} />
          </View>
        </Card>
      ) : null}

      <SectionHeader title={t('map.legend')} subtitle="Tap a purok card to inspect it." />
      <PurokHeatMap onSelect={setSelectedId} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  mapCard: { overflow: 'hidden' },
  canvas: { height: 340, borderWidth: 1, borderRadius: 16, position: 'relative', overflow: 'hidden' },
  road: { position: 'absolute', height: 7, borderRadius: 4, opacity: 0.6 },
  road1: { width: '120%', top: '38%', left: '-10%', transform: [{ rotate: '-12deg' }] },
  road2: { width: '110%', top: '66%', left: '-5%', transform: [{ rotate: '18deg' }] },
  road3: { width: 7, height: '120%', left: '56%', top: '-10%', transform: [{ rotate: '8deg' }] },
  waterway: { position: 'absolute', width: 26, height: '140%', left: '18%', top: '-20%', opacity: 0.8, transform: [{ rotate: '20deg' }] },
  mapBadge: { position: 'absolute', top: 10, left: 10, flexDirection: 'row', alignItems: 'center', gap: 5 },
  pinWrap: { position: 'absolute', alignItems: 'center', gap: 2, width: 72, marginLeft: -36 },
  pin: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  pinText: { fontSize: 10 },
  pinLabel: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 4, paddingVertical: 1, maxWidth: 72 },
  pinLabelText: { fontSize: 8, lineHeight: 10 },
  legend: { position: 'absolute', left: 10, right: 10, bottom: 10, borderWidth: 1, borderRadius: 10, padding: 8, flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  detailCard: { gap: 12 },
  detailTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  detailTitleWrap: { flex: 1, gap: 2 },
  detailStats: { flexDirection: 'row', gap: 8 },
  detailStat: { flex: 1, alignItems: 'center', gap: 1 },
  infoList: { gap: 0 },
  detailActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
