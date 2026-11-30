import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { InfoRow } from '@/components/ui/InfoRow';
import { Screen } from '@/components/ui/Screen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { findPurok, findStation, findUser } from '@/data/selectors';
import { useApp } from '@/data/store';
import { useTheme } from '@/theme/ThemeProvider';
import { formatDate, formatDateTime } from '@/utils/format';
import { complianceLabel, permitLabel, sourceStatusLabel } from '@/utils/labels';

export function StationDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const router = useRouter();
  const { state, user } = useApp();
  const station = findStation(state, id);

  if (!station) {
    return (
      <Screen title="Station detail" back>
        <Card>
          <EmptyState icon="storefront-outline" title="Station not found" body="The station may have been removed." actionLabel="Back to stations" onAction={() => router.replace('/stations')} />
        </Card>
      </Screen>
    );
  }

  const purok = findPurok(state, station.purokId);
  const inspections = state.stationInspections
    .filter((inspection) => inspection.stationId === station.id)
    .sort((a, b) => new Date(b.inspectedAt).getTime() - new Date(a.inspectedAt).getTime());
  const canInspect = user?.role === 'bhw' || user?.role === 'admin';

  const openMaps = () => {
    const p = purok;
    if (!p) return;
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${station.name} ${p.name} San Isidro`)}`).catch(() => undefined);
  };

  return (
    <Screen title="Station detail" subtitle={station.name} back>
      <Card style={styles.hero}>
        <View style={styles.heroTop}>
          <View style={styles.heroTitle}>
            <AppText variant="caption" tone="water">
              Refilling station
            </AppText>
            <AppText variant="h2" tone="ink">
              {station.name}
            </AppText>
            <AppText variant="small" tone="muted">
              {purok?.name ?? 'Purok'} · {station.address}
            </AppText>
          </View>
          <StatusBadge label={sourceStatusLabel[station.status]} status={station.status} />
        </View>
        <View style={styles.badges}>
          <Badge label={`₱${station.price} / 5 gal`} tone="water" />
          <Badge label={`Permit: ${permitLabel[station.permit]}`} tone={station.permit === 'valid' ? 'safe' : station.permit === 'expired' ? 'danger' : 'caution'} />
          <Badge label={complianceLabel[station.compliance]} tone={station.compliance === 'compliant' ? 'safe' : station.compliance === 'non_compliant' ? 'danger' : 'caution'} />
        </View>
        <View style={styles.infoList}>
          <InfoRow label="Operator" value={station.operator} icon="person-outline" />
          <InfoRow label="Address" value={station.address} icon="location-outline" />
          <InfoRow label="Last inspection" value={station.lastInspection ? formatDate(station.lastInspection) : 'No inspection yet'} icon="clipboard-outline" />
          <InfoRow label="Inspections" value={`${inspections.length} on record`} icon="document-text-outline" last />
        </View>
        {station.note ? (
          <View style={[styles.note, { backgroundColor: colors.waterTint, borderColor: colors.line }]}>
            <Ionicons name="information-circle-outline" size={16} color={colors.water} />
            <AppText variant="small" tone="muted" style={styles.noteText}>
              {station.note}
            </AppText>
          </View>
        ) : null}
        <View style={styles.actions}>
          {canInspect ? (
            <Button title="Inspect station" size="sm" icon="clipboard-outline" onPress={() => router.push(`/station-inspect?stationId=${station.id}`)} />
          ) : (
            <Button title="Report an issue" size="sm" icon="add-circle-outline" onPress={() => router.push('/report')} />
          )}
          <Button title="Open in Maps" size="sm" variant="outline" icon="map-outline" onPress={openMaps} />
        </View>
      </Card>

      <SectionHeader title="Inspection history" subtitle={inspections.length ? 'Latest inspection first.' : 'No inspections have been logged yet.'} />
      {inspections.length ? (
        <View style={styles.historyList}>
          {inspections.map((inspection) => {
            const inspector = findUser(state, inspection.inspectedBy);
            const passed = Object.values(inspection.checklist).filter(Boolean).length;
            const total = Object.keys(inspection.checklist).length;
            return (
              <Card key={inspection.id} style={styles.historyCard}>
                <View style={styles.historyTop}>
                  <View style={styles.historyTitle}>
                    <AppText variant="label" tone="ink">
                      {passed}/{total} checklist items passed
                    </AppText>
                    <AppText variant="caption" tone="muted">
                      {inspector?.fullName ?? 'Inspector'} · {formatDateTime(inspection.inspectedAt)}
                    </AppText>
                  </View>
                  <Badge label={passed === total ? 'Compliant' : passed >= total - 2 ? 'For improvement' : 'Non-compliant'} tone={passed === total ? 'safe' : passed >= total - 2 ? 'caution' : 'danger'} />
                </View>
                <AppText variant="small" tone="muted">
                  {inspection.note || 'No inspection note.'}
                </AppText>
              </Card>
            );
          })}
        </View>
      ) : (
        <Card>
          <EmptyState icon="clipboard-outline" title="No inspections yet" body="A BHW or admin can inspect this station." />
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { gap: 13 },
  heroTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  heroTitle: { flex: 1, gap: 2 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  infoList: { gap: 0 },
  note: { flexDirection: 'row', gap: 7, alignItems: 'flex-start', borderWidth: 1, borderRadius: 10, padding: 10 },
  noteText: { flex: 1 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  historyList: { gap: 8 },
  historyCard: { gap: 6 },
  historyTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  historyTitle: { flex: 1, gap: 1 },
});
