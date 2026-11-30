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
import { QRCodeCard } from '@/components/ui/QRCodeCard';
import { Screen } from '@/components/ui/Screen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { findPurok, findSource, findUser } from '@/data/selectors';
import { useApp } from '@/data/store';
import { useTheme } from '@/theme/ThemeProvider';
import { formatDate, formatDateTime, timeAgo } from '@/utils/format';
import { sourceStatusLabel, sourceTypeLabel } from '@/utils/labels';

export function SourceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const router = useRouter();
  const { state, user } = useApp();
  const source = findSource(state, id);

  if (!source) {
    return (
      <Screen title="Source detail" back>
        <Card>
          <EmptyState icon="water-outline" title="Source not found" body="The source may have been removed." actionLabel="Back to sources" onAction={() => router.replace('/sources')} />
        </Card>
      </Screen>
    );
  }

  const purok = findPurok(state, source.purokId);
  const tests = state.tests
    .filter((test) => test.sourceId === source.id)
    .sort((a, b) => new Date(b.testedAt).getTime() - new Date(a.testedAt).getTime());
  const latest = tests[0];
  const canTest = user?.role === 'bhw' || user?.role === 'admin';

  const openMaps = () => {
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${source.lat},${source.lng}`).catch(() => undefined);
  };

  return (
    <Screen title="Source detail" subtitle={source.code} back>
      <Card style={styles.hero}>
        <View style={styles.heroTop}>
          <View style={styles.heroTitle}>
            <View style={styles.codeRow}>
              <AppText variant="caption" tone="water">
                {source.code}
              </AppText>
              <Badge label={source.active ? 'Active' : 'Inactive'} tone={source.active ? 'safe' : 'neutral'} />
            </View>
            <AppText variant="h2" tone="ink">
              {source.name}
            </AppText>
            <AppText variant="small" tone="muted">
              {sourceTypeLabel[source.type] ?? source.type} · {purok?.name ?? 'Purok'}
            </AppText>
          </View>
          <StatusBadge label={sourceStatusLabel[source.status]} status={source.status} />
        </View>
        <View style={styles.infoList}>
          <InfoRow label="Location" value={source.location} icon="location-outline" />
          <InfoRow label="Operator" value={source.operator} icon="people-outline" />
          <InfoRow label="Last test" value={source.lastTestDate ? formatDate(source.lastTestDate) : 'No test yet'} icon="flask-outline" />
          <InfoRow label="Coordinates" value={`${source.lat.toFixed(5)}, ${source.lng.toFixed(5)}`} icon="navigate-outline" last />
        </View>
        {source.note ? (
          <View style={[styles.note, { backgroundColor: colors.waterTint, borderColor: colors.line }]}>
            <Ionicons name="information-circle-outline" size={16} color={colors.water} />
            <AppText variant="small" tone="muted" style={styles.noteText}>
              {source.note}
            </AppText>
          </View>
        ) : null}
        <View style={styles.actions}>
          {canTest ? (
            <Button title="Log a test" size="sm" icon="flask-outline" onPress={() => router.push(`/source-test?sourceId=${source.id}`)} />
          ) : (
            <Button title="Report an issue" size="sm" icon="add-circle-outline" onPress={() => router.push('/report')} />
          )}
          <Button title="Open in Maps" size="sm" variant="outline" icon="map-outline" onPress={openMaps} />
        </View>
      </Card>

      <QRCodeCard value={source.qrToken} code={source.code} caption="BHW responders can scan this code to open the source and log a test." />

      <SectionHeader title="Test history" subtitle={latest ? `Latest result ${timeAgo(latest.testedAt)}` : 'No tests have been logged yet.'} />
      {tests.length ? (
        <Card style={styles.testsCard}>
          {tests.slice(0, 8).map((test, index) => {
            const tester = findUser(state, test.testedBy);
            return (
              <View key={test.id} style={[styles.testRow, index < Math.min(tests.length, 8) - 1 && { borderBottomColor: colors.lineSoft, borderBottomWidth: 1 }]}>
                <View style={styles.testTop}>
                  <View style={styles.testTitle}>
                    <AppText variant="label" tone="ink">
                      pH {test.ph} · Turbidity {test.turbidity} NTU
                    </AppText>
                    <AppText variant="caption" tone="muted">
                      Chlorine {test.chlorine} mg/L · Bacteria {test.bacteria}
                    </AppText>
                  </View>
                  <StatusBadge label={sourceStatusLabel[test.status]} status={test.status} />
                </View>
                <AppText variant="small" tone="muted">
                  {test.remarks || 'No remarks.'}
                </AppText>
                <AppText variant="caption" tone="muted">
                  {tester?.fullName ?? 'Tester'} · {formatDateTime(test.testedAt)}
                </AppText>
              </View>
            );
          })}
        </Card>
      ) : (
        <Card>
          <EmptyState icon="flask-outline" title="No tests yet" body="A BHW or admin can log the first water quality test." />
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { gap: 13 },
  heroTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  heroTitle: { flex: 1, gap: 3 },
  codeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  infoList: { gap: 0 },
  note: { flexDirection: 'row', gap: 7, alignItems: 'flex-start', borderWidth: 1, borderRadius: 10, padding: 10 },
  noteText: { flex: 1 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  testsCard: { padding: 0, overflow: 'hidden' },
  testRow: { padding: 13, gap: 4 },
  testTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  testTitle: { flex: 1, gap: 1 },
});
