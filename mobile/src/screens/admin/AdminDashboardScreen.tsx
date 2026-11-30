import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { MiniBarChart } from '@/components/ui/MiniBarChart';
import { PurokHeatMap } from '@/components/ui/PurokHeatMap';
import { Screen } from '@/components/ui/Screen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StatTile } from '@/components/ui/StatTile';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useToast } from '@/components/ui/Toast';
import {
  averageSanitationScore,
  incidentTrend,
  incidentsForUser,
  openIncidentCount,
  pendingUserCount,
  populationServed,
  sourceCounts,
  todayPulseSummary,
  unsafeSourceCount,
} from '@/data/selectors';
import { useApp } from '@/data/store';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { timeAgo } from '@/utils/format';
import { incidentCategoryLabel, incidentStatusLabel } from '@/utils/labels';

const QUICK_ACTIONS: { label: string; note: string; icon: keyof typeof Ionicons.glyphMap; href: string }[] = [
  { label: 'Incidents', note: 'Verify and assign', icon: 'alert-circle-outline', href: '/admin-incidents' },
  { label: 'Analytics', note: 'Export CSV / PDF', icon: 'bar-chart-outline', href: '/admin-reports' },
  { label: 'Users', note: 'Approvals and roles', icon: 'people-outline', href: '/admin-users' },
  { label: 'Settings', note: 'Thresholds and identity', icon: 'settings-outline', href: '/admin-settings' },
  { label: 'Advisories', note: 'Publish alerts', icon: 'megaphone-outline', href: '/advisories' },
  { label: 'Sources', note: 'Registry and QR', icon: 'water-outline', href: '/sources' },
  { label: 'Stations', note: 'Inspection records', icon: 'storefront-outline', href: '/stations' },
  { label: 'Outages', note: 'Interruption board', icon: 'time-outline', href: '/outages' },
];

export function AdminDashboardScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const router = useRouter();
  const { showToast } = useToast();
  const { state, user, approveUser } = useApp();
  if (!user) return null;
  const open = openIncidentCount(state);
  const unsafe = unsafeSourceCount(state);
  const pending = pendingUserCount(state);
  const population = populationServed(state);
  const pulse = todayPulseSummary(state);
  const trend = incidentTrend(state, 7);
  const counts = sourceCounts(state);
  const sanitation = averageSanitationScore(state);
  const recent = incidentsForUser(state, user).slice(0, 4);
  const pendingUsers = state.users.filter((row) => row.status === 'pending').slice(0, 3);

  return (
    <Screen title={t('admin.overview')} subtitle={`${state.settings.barangayName} · ${state.settings.city}`}>
      <Card style={[styles.hero, { backgroundColor: colors.ink, borderColor: colors.ink }]}>
        <View style={styles.heroTop}>
          <View style={styles.heroText}>
            <AppText variant="caption" tone="white" style={styles.heroKicker}>Barangay command center</AppText>
            <AppText variant="h2" tone="white">{state.settings.barangayName}</AppText>
            <AppText variant="small" tone="white" style={styles.heroSub}>
              {population.toLocaleString()} residents · {state.puroks.length} puroks · {state.sources.length} water sources
            </AppText>
          </View>
          <View style={styles.heroIcon}>
            <Ionicons name="shield-checkmark-outline" size={28} color={colors.white} />
          </View>
        </View>
        <View style={styles.heroStats}>
          <View style={styles.heroStat}>
            <AppText variant="h2" tone="white">{open}</AppText>
            <AppText variant="caption" tone="white" style={styles.heroStatLabel}>Open incidents</AppText>
          </View>
          <View style={styles.heroStat}>
            <AppText variant="h2" tone="white">{pending}</AppText>
            <AppText variant="caption" tone="white" style={styles.heroStatLabel}>Pending users</AppText>
          </View>
          <View style={styles.heroStat}>
            <AppText variant="h2" tone="white">{pulse.percent}%</AppText>
            <AppText variant="caption" tone="white" style={styles.heroStatLabel}>Clear water today</AppText>
          </View>
        </View>
        <View style={styles.heroActions}>
          <Button title="Review incidents" size="sm" variant="secondary" icon="alert-circle-outline" onPress={() => router.push('/admin-incidents')} />
          <Button title="Approve users" size="sm" variant="secondary" icon="person-add-outline" onPress={() => router.push('/admin-users')} />
        </View>
      </Card>

      <View style={styles.stats}>
        <StatTile label="Open incidents" value={open} note="Submitted, assigned, or in progress" icon="alert-circle-outline" tone={open ? 'caution' : 'safe'} onPress={() => router.push('/admin-incidents')} />
        <StatTile label="Unsafe sources" value={unsafe} note="Needs immediate follow-up" icon="water-outline" tone={unsafe ? 'danger' : 'safe'} onPress={() => router.push('/sources')} />
      </View>
      <View style={styles.stats}>
        <StatTile label="Pending approvals" value={pending} note="Residents and BHW accounts" icon="people-outline" tone={pending ? 'caution' : 'safe'} onPress={() => router.push('/admin-users')} />
        <StatTile label={t('admin.sanitationScore')} value={sanitation || '—'} note="Average across surveyed puroks" icon="home-outline" tone={sanitation >= 80 ? 'safe' : sanitation >= 60 ? 'caution' : 'danger'} onPress={() => router.push('/sanitation')} />
      </View>

      <SectionHeader title={t('admin.tools')} />
      <View style={styles.quickGrid}>
        {QUICK_ACTIONS.map((action) => (
          <Pressable
            key={action.label}
            onPress={() => router.push(action.href as never)}
            style={({ pressed }) => [
              styles.quickTile,
              { backgroundColor: colors.paper, borderColor: colors.line, opacity: pressed ? 0.78 : 1 },
            ]}
          >
            <View style={[styles.quickIcon, { backgroundColor: colors.waterSoft }]}>
              <Ionicons name={action.icon} size={19} color={colors.water} />
            </View>
            <View style={styles.quickText}>
              <AppText variant="label" tone="ink">{action.label}</AppText>
              <AppText variant="caption" tone="muted">{action.note}</AppText>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.faint} />
          </Pressable>
        ))}
      </View>

      <Card style={styles.chartCard}>
        <View style={styles.chartHead}>
          <View style={styles.chartText}>
            <AppText variant="h3" tone="ink">Incident trend</AppText>
            <AppText variant="small" tone="muted">Reports created in the last 7 days.</AppText>
          </View>
          <Badge label={`${trend.reduce((sum, row) => sum + row.count, 0)} total`} tone="water" />
        </View>
        <MiniBarChart data={trend} height={104} />
      </Card>

      <Card style={styles.sourceCard}>
        <View style={styles.chartHead}>
          <View style={styles.chartText}>
            <AppText variant="h3" tone="ink">Source status</AppText>
            <AppText variant="small" tone="muted">All registered water sources.</AppText>
          </View>
          <Button title="View" size="sm" variant="ghost" fullWidth={false} onPress={() => router.push('/sources')} />
        </View>
        <View style={styles.sourceStats}>
          <View style={[styles.sourceStat, { backgroundColor: colors.safeSoft }]}>
            <AppText variant="h3" tone="safe">{counts.safe}</AppText>
            <AppText variant="caption" tone="muted">Safe</AppText>
          </View>
          <View style={[styles.sourceStat, { backgroundColor: colors.cautionSoft }]}>
            <AppText variant="h3" tone="caution">{counts.caution}</AppText>
            <AppText variant="caption" tone="muted">Caution</AppText>
          </View>
          <View style={[styles.sourceStat, { backgroundColor: colors.dangerSoft }]}>
            <AppText variant="h3" tone="danger">{counts.unsafe}</AppText>
            <AppText variant="caption" tone="muted">Unsafe</AppText>
          </View>
          <View style={[styles.sourceStat, { backgroundColor: colors.lineSoft }]}>
            <AppText variant="h3" tone="ink">{counts.unknown}</AppText>
            <AppText variant="caption" tone="muted">No data</AppText>
          </View>
        </View>
      </Card>

      {pendingUsers.length ? (
        <>
          <SectionHeader title="Pending approvals" subtitle="New accounts waiting for activation." action="All users" onAction={() => router.push('/admin-users')} />
          <View style={styles.list}>
            {pendingUsers.map((row) => (
              <Card key={row.id} style={styles.pendingCard}>
                <View style={styles.pendingTop}>
                  <View style={styles.pendingText}>
                    <AppText variant="label" tone="ink">{row.fullName}</AppText>
                    <AppText variant="caption" tone="muted">{row.email ?? row.mobile} · {row.role}</AppText>
                  </View>
                  <Button
                    title="Approve"
                    size="sm"
                    fullWidth={false}
                    icon="checkmark"
                    onPress={async () => {
                      await approveUser(row.id);
                      showToast(`${row.fullName} approved.`, 'success');
                    }}
                  />
                </View>
              </Card>
            ))}
          </View>
        </>
      ) : null}

      <SectionHeader title="Recent incidents" subtitle="Newest updates across the barangay." action="All incidents" onAction={() => router.push('/admin-incidents')} />
      <View style={styles.list}>
        {recent.map((incident) => (
          <Card key={incident.id} onPress={() => router.push(`/incident/${incident.id}`)} style={styles.incidentCard}>
            <View style={styles.incidentTop}>
              <View style={styles.incidentText}>
                <AppText variant="label" tone="ink" numberOfLines={1}>{incident.title}</AppText>
                <AppText variant="caption" tone="muted">{incident.ticketNo} · {incidentCategoryLabel[incident.category]} · {timeAgo(incident.updatedAt)}</AppText>
              </View>
              <StatusBadge label={incidentStatusLabel[incident.status]} status={incident.status} />
            </View>
          </Card>
        ))}
      </View>

      <SectionHeader title="Purok status" subtitle="Tap a purok to inspect it." action="Open map" onAction={() => router.push('/purok-map')} />
      <PurokHeatMap compact onSelect={() => router.push('/purok-map')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { gap: 14 },
  heroTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  heroText: { flex: 1, gap: 3 },
  heroKicker: { opacity: 0.72, fontSize: 10, letterSpacing: 0.8 },
  heroSub: { opacity: 0.8 },
  heroIcon: { width: 52, height: 52, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  heroStats: { flexDirection: 'row', gap: 8 },
  heroStat: { flex: 1, alignItems: 'center', gap: 1 },
  heroStatLabel: { opacity: 0.75, fontSize: 9 },
  heroActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  stats: { flexDirection: 'row', gap: 9 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  quickTile: { flexBasis: '47%', flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: 9, borderWidth: 1, borderRadius: 13, padding: 10 },
  quickIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  quickText: { flex: 1, gap: 1 },
  chartCard: { gap: 10 },
  chartHead: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  chartText: { flex: 1, gap: 1 },
  sourceCard: { gap: 11 },
  sourceStats: { flexDirection: 'row', gap: 7 },
  sourceStat: { flex: 1, borderRadius: 11, padding: 9, alignItems: 'center', gap: 1 },
  list: { gap: 8 },
  pendingCard: { gap: 7 },
  pendingTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  pendingText: { flex: 1, gap: 1 },
  incidentCard: { gap: 5 },
  incidentTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  incidentText: { flex: 1, gap: 2 },
});
