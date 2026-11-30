import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Screen } from '@/components/ui/Screen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StatTile } from '@/components/ui/StatTile';
import { StatusBadge } from '@/components/ui/StatusBadge';
import {
  findPurok,
  healthRiskForPurok,
  incidentsForUser,
  pulseForPurok,
  sanitationScoreForPurok,
  sourcesForUser,
} from '@/data/selectors';
import { useApp } from '@/data/store';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { greeting, timeAgo } from '@/utils/format';
import { incidentStatusLabel, sourceStatusLabel } from '@/utils/labels';

const QUICK_ACTIONS: { label: string; note: string; icon: keyof typeof Ionicons.glyphMap; href: string }[] = [
  { label: 'Scan source QR', note: 'Open a source fast', icon: 'qr-code-outline', href: '/scan' },
  { label: 'Log a test', note: 'Water quality', icon: 'flask-outline', href: '/sources' },
  { label: 'Inspect station', note: 'Compliance check', icon: 'clipboard-outline', href: '/stations' },
  { label: 'Sanitation survey', note: 'Household check', icon: 'home-outline', href: '/sanitation-survey' },
  { label: 'Health watch', note: 'Log illness cases', icon: 'medkit-outline', href: '/health' },
  { label: 'Outages', note: 'Interruption board', icon: 'time-outline', href: '/outages' },
];

export function BhwDashboardScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const router = useRouter();
  const { state, user } = useApp();
  const [now] = useState(() => Date.now());
  if (!user) return null;
  const purok = findPurok(state, user.purokId);
  const pulse = purok ? pulseForPurok(state, purok) : null;
  const incidents = incidentsForUser(state, user);
  const openIncidents = incidents.filter((incident) => ['submitted', 'verified', 'assigned', 'in_progress', 'reopened'].includes(incident.status));
  const assigned = incidents.filter((incident) => incident.assignedTo === user.id && !['resolved', 'closed'].includes(incident.status));
  const sources = sourcesForUser(state, user);
  const dueTests = sources.filter((source) => !source.lastTestDate || now - new Date(source.lastTestDate).getTime() > 30 * 86_400_000);
  const sanitation = user.purokId ? sanitationScoreForPurok(state, user.purokId) : 0;
  const health = user.purokId ? healthRiskForPurok(state, user.purokId) : { level: 'low' as const, count: 0, label: 'Low' };

  return (
    <Screen title={t('bhw.dashboard')} subtitle={`${purok?.name ?? 'Barangay'} · ${greeting()}, ${user.fullName.split(' ')[0]}`}>
      <Card style={[styles.hero, { backgroundColor: colors.water, borderColor: colors.water }]}>
        <View style={styles.heroTop}>
          <View style={styles.heroText}>
            <AppText variant="caption" tone="white" style={styles.heroKicker}>
              Today’s field work
            </AppText>
            <AppText variant="h2" tone="white">
              {openIncidents.length} open task{openIncidents.length === 1 ? '' : 's'} in your area
            </AppText>
            <AppText variant="small" tone="white" style={styles.heroSub}>
              {dueTests.length} source test{dueTests.length === 1 ? '' : 's'} due · {purok?.population ?? 0} residents served
            </AppText>
          </View>
          <View style={styles.heroIcon}>
            <Ionicons name="medkit-outline" size={26} color={colors.white} />
          </View>
        </View>
        <View style={styles.heroActions}>
          <Button title="My tasks" size="sm" variant="secondary" icon="clipboard-outline" onPress={() => router.push('/tasks')} />
          <Button title="Scan QR" size="sm" variant="secondary" icon="qr-code-outline" onPress={() => router.push('/scan')} />
        </View>
      </Card>

      <View style={styles.stats}>
        <StatTile label={t('bhw.assigned')} value={assigned.length} note="Open tasks assigned to you" icon="clipboard-outline" tone={assigned.length ? 'caution' : 'safe'} onPress={() => router.push('/tasks')} />
        <StatTile label={t('bhw.dueTests')} value={dueTests.length} note="Sources without a test in 30 days" icon="flask-outline" tone={dueTests.length ? 'caution' : 'safe'} onPress={() => router.push('/sources')} />
      </View>
      <View style={styles.stats}>
        <StatTile label={t('admin.sanitationScore')} value={sanitation || '—'} note={`${purok?.name ?? 'Purok'} latest survey`} icon="home-outline" tone={sanitation >= 80 ? 'safe' : sanitation >= 60 ? 'caution' : 'danger'} onPress={() => router.push('/sanitation')} />
        <StatTile label={t('bhw.healthWatch')} value={health.count} note={`${health.label} risk in the last 14 days`} icon="medkit-outline" tone={health.level === 'high' ? 'danger' : health.level === 'watch' ? 'caution' : 'safe'} onPress={() => router.push('/health')} />
      </View>

      {pulse ? (
        <Card style={styles.pulseCard}>
          <View style={styles.pulseTop}>
            <View style={styles.pulseText}>
              <AppText variant="caption" tone="water">
                {t('resident.purokPulse')}
              </AppText>
              <AppText variant="h3" tone="ink">
                {purok?.name ?? 'Purok'}
              </AppText>
            </View>
            <Badge label={pulse.label} tone={pulse.tone === 'danger' ? 'danger' : pulse.tone === 'caution' ? 'caution' : pulse.tone === 'safe' ? 'safe' : 'neutral'} />
          </View>
          <View style={styles.pulseStats}>
            <View style={styles.pulseStat}>
              <AppText variant="h2" tone="ink">
                {pulse.total ? `${pulse.score}%` : '—'}
              </AppText>
              <AppText variant="caption" tone="muted">
                Clear today
              </AppText>
            </View>
            <View style={styles.pulseStat}>
              <AppText variant="h2" tone="ink">
                {pulse.total}
              </AppText>
              <AppText variant="caption" tone="muted">
                Responses
              </AppText>
            </View>
            <View style={styles.pulseStat}>
              <AppText variant="h2" tone={pulse.noSupply ? 'danger' : 'ink'}>
                {pulse.noSupply}
              </AppText>
              <AppText variant="caption" tone="muted">
                No water
              </AppText>
            </View>
          </View>
          <ProgressBar value={pulse.score} tone={pulse.tone === 'danger' ? 'danger' : pulse.tone === 'caution' ? 'caution' : 'safe'} />
        </Card>
      ) : null}

      <SectionHeader title={t('resident.quickActions')} />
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
              <AppText variant="label" tone="ink">
                {action.label}
              </AppText>
              <AppText variant="caption" tone="muted">
                {action.note}
              </AppText>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.faint} />
          </Pressable>
        ))}
      </View>

      <SectionHeader title="Source tests due" subtitle={`${dueTests.length} source${dueTests.length === 1 ? '' : 's'} need attention.`} action={dueTests.length ? 'All sources' : undefined} onAction={() => router.push('/sources')} />
      {dueTests.length ? (
        <View style={styles.list}>
          {dueTests.slice(0, 4).map((source) => (
            <Card key={source.id} style={styles.dueCard}>
              <View style={styles.dueTop}>
                <View style={styles.dueText}>
                  <AppText variant="label" tone="ink">
                    {source.name}
                  </AppText>
                  <AppText variant="caption" tone="muted">
                    {source.code} · {source.lastTestDate ? `Last tested ${timeAgo(source.lastTestDate)}` : 'Never tested'}
                  </AppText>
                </View>
                <StatusBadge label={sourceStatusLabel[source.status]} status={source.status} />
              </View>
              <Button title="Log test" size="sm" icon="flask-outline" onPress={() => router.push(`/source-test?sourceId=${source.id}`)} />
            </Card>
          ))}
        </View>
      ) : (
        <Card>
          <View style={styles.emptyRow}>
            <Ionicons name="checkmark-circle-outline" size={22} color={colors.safe} />
            <AppText variant="small" tone="muted">
              All your purok sources have a recent test.
            </AppText>
          </View>
        </Card>
      )}

      <SectionHeader title="Assigned to you" subtitle={assigned.length ? 'Tasks that need a responder.' : 'No open tasks assigned to you.'} action={assigned.length ? 'My tasks' : undefined} onAction={() => router.push('/tasks')} />
      {assigned.length ? (
        <View style={styles.list}>
          {assigned.slice(0, 3).map((incident) => (
            <Card key={incident.id} onPress={() => router.push(`/incident/${incident.id}`)} style={styles.taskCard}>
              <View style={styles.dueTop}>
                <View style={styles.dueText}>
                  <AppText variant="label" tone="ink" numberOfLines={1}>
                    {incident.title}
                  </AppText>
                  <AppText variant="caption" tone="muted">
                    {incident.ticketNo} · updated {timeAgo(incident.updatedAt)}
                  </AppText>
                </View>
                <StatusBadge label={incidentStatusLabel[incident.status]} status={incident.status} />
              </View>
            </Card>
          ))}
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { gap: 13 },
  heroTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  heroText: { flex: 1, gap: 3 },
  heroKicker: { opacity: 0.8, fontSize: 10 },
  heroSub: { opacity: 0.9 },
  heroIcon: { width: 48, height: 48, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  heroActions: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  stats: { flexDirection: 'row', gap: 9 },
  pulseCard: { gap: 11 },
  pulseTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  pulseText: { flex: 1, gap: 1 },
  pulseStats: { flexDirection: 'row', gap: 8 },
  pulseStat: { flex: 1, alignItems: 'center', gap: 1 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  quickTile: { flexBasis: '47%', flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: 9, borderWidth: 1, borderRadius: 13, padding: 10 },
  quickIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  quickText: { flex: 1, gap: 1 },
  list: { gap: 8 },
  dueCard: { gap: 9 },
  dueTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  dueText: { flex: 1, gap: 2 },
  emptyRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  taskCard: { gap: 6 },
});
