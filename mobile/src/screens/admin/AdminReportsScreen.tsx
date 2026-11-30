import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { MiniBarChart } from '@/components/ui/MiniBarChart';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Screen } from '@/components/ui/Screen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StatTile } from '@/components/ui/StatTile';
import { useToast } from '@/components/ui/Toast';
import {
  averageSanitationScore,
  healthCasesByPurok,
  incidentTrend,
  incidentsByCategory,
  openIncidentCount,
  populationServed,
  sanitationScoreForPurok,
  sourceCounts,
  todayPulseSummary,
  unsafeSourceCount,
} from '@/data/selectors';
import { useApp } from '@/data/store';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { reportHtml, shareCsv, sharePdf } from '@/utils/export';
import { formatDate, formatDateTime } from '@/utils/format';
import { incidentCategoryLabel, incidentStatusLabel, sourceStatusLabel, titleCase } from '@/utils/labels';

export function AdminReportsScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const { state, user } = useApp();
  const { showToast } = useToast();
  const [days, setDays] = useState(7);
  const trend = useMemo(() => incidentTrend(state, days), [days, state]);
  const categories = incidentsByCategory(state);
  const counts = sourceCounts(state);
  const sanitation = averageSanitationScore(state);
  const health = healthCasesByPurok(state);
  const pulse = todayPulseSummary(state);
  const open = openIncidentCount(state);
  const unsafe = unsafeSourceCount(state);

  const exportIncidents = async () => {
    showToast('Opening share sheet…', 'info');
    await shareCsv('watertrack-incidents.csv', [
      ['Ticket', 'Created', 'Purok', 'Category', 'Urgency', 'Status', 'Assigned to', 'Title'],
      ...state.incidents.map((incident) => [
        incident.ticketNo,
        formatDateTime(incident.createdAt),
        state.puroks.find((purok) => purok.id === incident.purokId)?.name ?? '',
        incidentCategoryLabel[incident.category],
        incident.urgency,
        incidentStatusLabel[incident.status],
        state.users.find((row) => row.id === incident.assignedTo)?.fullName ?? 'Unassigned',
        incident.title,
      ]),
    ]);
  };

  const exportSanitation = async () => {
    showToast('Opening share sheet…', 'info');
    await shareCsv('watertrack-sanitation.csv', [
      ['Inspected at', 'Purok', 'Household', 'Score', 'Toilet', 'Septic', 'Inspector', 'Notes'],
      ...state.sanitation.map((record) => [
        formatDateTime(record.inspectedAt),
        state.puroks.find((purok) => purok.id === record.purokId)?.name ?? '',
        record.householdCode ?? '',
        record.score,
        record.toilet,
        record.septic,
        state.users.find((row) => row.id === record.inspectedBy)?.fullName ?? '',
        record.notes,
      ]),
    ]);
  };

  const exportPdf = async () => {
    showToast('Creating PDF…', 'info');
    const html = reportHtml({
      title: `${state.settings.barangayName} Water & Sanitation Report`,
      subtitle: `${state.settings.city} · ${days}-day incident window`,
      generatedAt: formatDateTime(new Date().toISOString()),
      sections: [
        {
          heading: 'Overview',
          rows: [
            { label: 'Population served', value: populationServed(state).toLocaleString() },
            { label: 'Open incidents', value: open },
            { label: 'Unsafe water sources', value: unsafe },
            { label: 'Average sanitation score', value: sanitation ? `${sanitation}/100` : 'No data' },
            { label: 'Today’s clear-water pulse', value: `${pulse.percent}% (${pulse.total} responses)` },
          ],
        },
        {
          heading: 'Source status',
          rows: [
            { label: 'Safe', value: counts.safe },
            { label: 'Caution', value: counts.caution },
            { label: 'Unsafe', value: counts.unsafe },
            { label: 'No data', value: counts.unknown },
          ],
        },
        {
          heading: 'Sanitation by purok',
          rows: state.puroks.map((purok) => ({
            label: purok.name,
            value: sanitationScoreForPurok(state, purok.id) ? `${sanitationScoreForPurok(state, purok.id)}/100` : 'No survey',
          })),
        },
        {
          heading: 'Health watch (14 days)',
          rows: health.map((row) => ({ label: row.purok.name, value: `${row.count} cases · ${row.risk} risk` })),
        },
        {
          heading: 'Recent incidents',
          rows: state.incidents.slice(0, 12).map((incident) => ({
            label: `${incident.ticketNo} · ${incident.title}`,
            value: `${incidentStatusLabel[incident.status]} · ${formatDate(incident.createdAt)}`,
          })),
        },
      ],
    });
    await sharePdf('WaterTrack report', html);
  };

  return (
    <Screen title={t('nav.reports')} subtitle="Analytics, trends, and exportable barangay reports.">
      <Card style={[styles.hero, { backgroundColor: colors.waterTint, borderColor: colors.line }]}>
        <View style={styles.heroTop}>
          <View style={styles.heroText}>
            <AppText variant="caption" tone="water">Reporting period</AppText>
            <AppText variant="h2" tone="ink">{days} days</AppText>
            <AppText variant="small" tone="muted">Incident trend and export window. All-time totals remain below.</AppText>
          </View>
          <Ionicons name="bar-chart-outline" size={30} color={colors.water} />
        </View>
        <View style={styles.chips}>
          {[7, 30, 90].map((value) => (
            <Chip key={value} label={`${value} days`} active={days === value} onPress={() => setDays(value)} />
          ))}
        </View>
      </Card>

      <View style={styles.stats}>
        <StatTile label="Open incidents" value={open} note="All-time open reports" icon="alert-circle-outline" tone={open ? 'caution' : 'safe'} />
        <StatTile label="Unsafe sources" value={unsafe} note="All-time source status" icon="water-outline" tone={unsafe ? 'danger' : 'safe'} />
      </View>
      <View style={styles.stats}>
        <StatTile label="Sanitation average" value={sanitation || '—'} note="Across surveyed puroks" icon="home-outline" tone={sanitation >= 80 ? 'safe' : sanitation >= 60 ? 'caution' : 'danger'} />
        <StatTile label="Clear water today" value={`${pulse.percent}%`} note={`${pulse.total} pulse responses`} icon="pulse-outline" tone={pulse.percent >= 80 ? 'safe' : pulse.percent >= 60 ? 'caution' : 'danger'} />
      </View>

      <Card style={styles.chartCard}>
        <View style={styles.chartHead}>
          <View style={styles.chartText}>
            <AppText variant="h3" tone="ink">Incident trend</AppText>
            <AppText variant="small" tone="muted">Reports created per day.</AppText>
          </View>
          <Badge label={`${trend.reduce((sum, row) => sum + row.count, 0)} in ${days}d`} tone="water" />
        </View>
        <MiniBarChart data={trend} height={120} />
      </Card>

      <SectionHeader title="Incidents by category" subtitle="All-time distribution." />
      <Card style={styles.categoryCard}>
        {categories.length ? categories.map((category, index) => {
          const max = Math.max(...categories.map((row) => row.count), 1);
          return (
            <View key={category.key} style={[styles.categoryRow, index < categories.length - 1 && { borderBottomColor: colors.lineSoft, borderBottomWidth: 1 }]}>
              <View style={styles.categoryTop}>
                <AppText variant="small" tone="ink">{incidentCategoryLabel[category.key as keyof typeof incidentCategoryLabel] ?? titleCase(category.key)}</AppText>
                <AppText variant="caption" tone="muted">{category.count}</AppText>
              </View>
              <ProgressBar value={(category.count / max) * 100} tone={index === 0 ? 'danger' : 'water'} height={6} />
            </View>
          );
        }) : (
          <AppText variant="small" tone="muted">No incidents yet.</AppText>
        )}
      </Card>

      <SectionHeader title="Source status" subtitle="All registered sources." />
      <Card style={styles.sourceStats}>
        {(['safe', 'caution', 'unsafe', 'unknown'] as const).map((status) => (
          <View key={status} style={[styles.sourceStat, { backgroundColor: status === 'safe' ? colors.safeSoft : status === 'caution' ? colors.cautionSoft : status === 'unsafe' ? colors.dangerSoft : colors.lineSoft }]}>
            <AppText variant="h3" tone={status === 'safe' ? 'safe' : status === 'caution' ? 'caution' : status === 'unsafe' ? 'danger' : 'ink'}>{counts[status]}</AppText>
            <AppText variant="caption" tone="muted">{sourceStatusLabel[status]}</AppText>
          </View>
        ))}
      </Card>

      <SectionHeader title="Health watch" subtitle="Cases in the last 14 days by purok." />
      <Card style={styles.categoryCard}>
        {health.map((row, index) => (
          <View key={row.purok.id} style={[styles.categoryRow, index < health.length - 1 && { borderBottomColor: colors.lineSoft, borderBottomWidth: 1 }]}>
            <View style={styles.categoryTop}>
              <AppText variant="small" tone="ink">{row.purok.name}</AppText>
              <Badge label={`${row.count} cases · ${row.risk}`} tone={row.risk === 'High' ? 'danger' : row.risk === 'Watch' ? 'caution' : 'safe'} />
            </View>
          </View>
        ))}
      </Card>

      <SectionHeader title="Export" subtitle="Share a CSV or branded PDF with the barangay health office." />
      <View style={styles.exportGrid}>
        <Button title="Incidents CSV" variant="outline" icon="document-text-outline" onPress={exportIncidents} />
        <Button title="Sanitation CSV" variant="outline" icon="home-outline" onPress={exportSanitation} />
        <Button title="Summary PDF" icon="document-outline" onPress={exportPdf} />
      </View>
      <AppText variant="caption" tone="muted" style={styles.footer}>
        Exports use the demo data stored on this device. {user ? `Prepared for ${user.fullName}.` : ''}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { borderWidth: 1, gap: 10 },
  heroTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  heroText: { flex: 1, gap: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  stats: { flexDirection: 'row', gap: 9 },
  chartCard: { gap: 10 },
  chartHead: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  chartText: { flex: 1, gap: 1 },
  categoryCard: { gap: 11 },
  categoryRow: { gap: 5, paddingBottom: 9 },
  categoryTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  sourceStats: { flexDirection: 'row', gap: 7 },
  sourceStat: { flex: 1, borderRadius: 11, padding: 9, alignItems: 'center', gap: 1 },
  exportGrid: { gap: 8 },
  footer: { textAlign: 'center' },
});
