import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StatTile } from '@/components/ui/StatTile';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { accountForUser, announcementsForUser, serviceStatusForUser } from '@/data/billing';
import { activeOutageForUser, findPurok, incidentsForUser } from '@/data/selectors';
import { useApp } from '@/data/store';
import type { Announcement, ServiceStatusLevel } from '@/data/types';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { formatDate, greeting, timeAgo } from '@/utils/format';
import { incidentCategoryLabel, incidentStatusLabel } from '@/utils/labels';

const QUICK_ACTIONS: { label: string; note: string; icon: keyof typeof Ionicons.glyphMap; href: string }[] = [
  { label: 'Report an Issue', note: 'Photo + landmark', icon: 'add-circle-outline', href: '/report' },
  { label: 'My Reports', note: 'Track your tickets', icon: 'document-text-outline', href: '/my-reports' },
  { label: 'Water map', note: 'Purok supply overview', icon: 'map-outline', href: '/purok-map' },
  { label: 'Rate water', note: 'Daily household pulse', icon: 'pulse-outline', href: '/rate-water' },
];

const SERVICE_LABEL: Record<ServiceStatusLevel, string> = {
  normal: 'Normal operation',
  maintenance: 'Scheduled maintenance',
  interruption: 'Temporary interruption',
  emergency: 'Emergency repair',
};

const SERVICE_TONE: Record<ServiceStatusLevel, 'safe' | 'caution' | 'danger'> = {
  normal: 'safe',
  maintenance: 'caution',
  interruption: 'danger',
  emergency: 'danger',
};

const SERVICE_SHORT: Record<ServiceStatusLevel, string> = {
  normal: 'Normal',
  maintenance: 'Maintenance',
  interruption: 'Interruption',
  emergency: 'Emergency',
};

const ANNOUNCEMENT_ICON: Record<Announcement['type'], keyof typeof Ionicons.glyphMap> = {
  interruption: 'water-outline',
  maintenance: 'construct-outline',
  restoration: 'checkmark-circle-outline',
  payment_reminder: 'card-outline',
  emergency: 'warning-outline',
  general: 'megaphone-outline',
};

const ANNOUNCEMENT_TONE: Record<Announcement['type'], 'water' | 'safe' | 'caution' | 'danger'> = {
  interruption: 'water',
  maintenance: 'caution',
  restoration: 'safe',
  payment_reminder: 'caution',
  emergency: 'danger',
  general: 'water',
};

export function HomeScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const router = useRouter();
  const { state, user } = useApp();

  if (!user) return null;
  const purok = findPurok(state, user.purokId);
  const outage = activeOutageForUser(state, user);
  const allReports = incidentsForUser(state, user);
  const reports = allReports.slice(0, 3);
  const openReports = allReports.filter((incident) =>
    ['submitted', 'verified', 'assigned', 'in_progress', 'reopened'].includes(incident.status),
  ).length;
  const resolvedReports = allReports.filter((incident) =>
    ['resolved', 'closed'].includes(incident.status),
  ).length;
  const firstName = user.fullName.split(' ')[0];

  const account = accountForUser(state, user);
  const service = serviceStatusForUser(state, user);
  const announcements = announcementsForUser(state, user)
    .filter((announcement) => announcement.type !== 'payment_reminder')
    .slice(0, 3);
  const source = state.sources.find((row) => row.id === account?.sourceId);

  const toneColor = {
    water: colors.water,
    safe: colors.safe,
    caution: colors.caution,
    danger: colors.danger,
    neutral: colors.muted,
  };
  const toneBackground = {
    water: colors.waterSoft,
    safe: colors.safeSoft,
    caution: colors.cautionSoft,
    danger: colors.dangerSoft,
    neutral: colors.lineSoft,
  };

  return (
    <Screen
      title={`${greeting()}, ${firstName}`}
      subtitle={new Date().toLocaleDateString('en-PH', { weekday: 'long', month: 'short', day: 'numeric' })}
      showNotifications={false}
    >
      <Card style={styles.welcomeCard}>
        <Avatar name={user.fullName} size={52} />
        <View style={styles.welcomeText}>
          <AppText variant="caption" tone="water">
            Welcome back
          </AppText>
          <AppText variant="h2" tone="ink">
            {user.fullName}
          </AppText>
          <AppText variant="small" tone="muted">
            {purok?.name ?? 'Unassigned purok'} · {state.settings.barangayName}
          </AppText>
        </View>
      </Card>

      <SectionHeader title="Your activity" subtitle="Reports you sent to barangay staff." />
      <View style={styles.statsGrid}>
        <StatTile
          label="Total reports"
          value={allReports.length}
          icon="document-text-outline"
          onPress={() => router.push('/my-reports')}
        />
        <StatTile
          label="Open"
          value={openReports}
          icon="time-outline"
          tone="caution"
          onPress={() => router.push('/my-reports')}
        />
        <StatTile
          label="Resolved"
          value={resolvedReports}
          icon="checkmark-done-outline"
          tone="safe"
          onPress={() => router.push('/my-reports')}
        />
      </View>

      {outage ? (
        <Card
          onPress={() => router.push('/outages')}
          style={[styles.bannerCard, { backgroundColor: colors.cautionSoft, borderColor: colors.caution }]}
        >
          <View style={styles.bannerTop}>
            <View style={styles.bannerTitleRow}>
              <Ionicons name="water-outline" size={18} color={colors.caution} />
              <AppText variant="label" tone="caution" style={styles.bannerTitle}>
                {outage.title}
              </AppText>
            </View>
            <Badge label="Ongoing" tone="caution" />
          </View>
          <AppText variant="small" tone="muted" numberOfLines={2}>
            {outage.description}
          </AppText>
          <View style={styles.bannerFooter}>
            <AppText variant="caption" tone="muted">
              Started {timeAgo(outage.startAt)}
            </AppText>
            <AppText variant="label" tone="caution">
              Outage board
            </AppText>
          </View>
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
            accessibilityRole="button"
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

      <SectionHeader title="Water service status" subtitle="Supply availability and scheduled work." />
      <Card style={styles.sectionCard}>
        {service ? (
          <>
            <View style={styles.sectionTop}>
              <View style={styles.sectionTitleRow}>
                <View
                  style={[
                    styles.iconBubble,
                    { backgroundColor: toneBackground[SERVICE_TONE[service.status]] },
                  ]}
                >
                  <Ionicons
                    name={service.status === 'normal' ? 'checkmark-circle-outline' : 'construct-outline'}
                    size={18}
                    color={toneColor[SERVICE_TONE[service.status]]}
                  />
                </View>
                <View style={styles.sectionTitleText}>
                  <AppText variant="label" tone="ink">
                    {SERVICE_LABEL[service.status]}
                  </AppText>
                  <AppText variant="caption" tone="muted">
                    Updated {timeAgo(service.updatedAt)}
                  </AppText>
                </View>
              </View>
              <StatusBadge label={SERVICE_SHORT[service.status]} tone={SERVICE_TONE[service.status]} />
            </View>
            <View style={[styles.serviceRow, { borderTopColor: colors.lineSoft }]}>
              <AppText variant="caption" tone="muted">
                Supply availability
              </AppText>
              <AppText variant="small" tone="ink">
                {service.supplyAvailability}
              </AppText>
            </View>
            <View style={[styles.serviceRow, { borderTopColor: colors.lineSoft }]}>
              <AppText variant="caption" tone="muted">
                Scheduled maintenance
              </AppText>
              <AppText variant="small" tone="ink">
                {service.scheduledMaintenance ?? 'None scheduled'}
              </AppText>
            </View>
            <View style={[styles.serviceRow, { borderTopColor: colors.lineSoft }]}>
              <AppText variant="caption" tone="muted">
                Current interruption
              </AppText>
              <AppText
                variant="small"
                tone={service.currentInterruption ? 'danger' : 'ink'}
              >
                {service.currentInterruption ?? 'None reported'}
              </AppText>
            </View>
            <Button
              title="View outage board"
              variant="outline"
              size="sm"
              icon="time-outline"
              onPress={() => router.push('/outages')}
            />
          </>
        ) : (
          <AppText variant="small" tone="muted">
            Service status is unavailable for your purok right now.
          </AppText>
        )}
      </Card>

      <SectionHeader
        title="Announcements"
        subtitle="Barangay water service updates."
        action={announcements.length ? 'Advisories' : undefined}
        onAction={() => router.push('/advisories')}
      />
      {announcements.length ? (
        <View style={styles.announcementList}>
          {announcements.map((announcement) => {
            const tone = ANNOUNCEMENT_TONE[announcement.type];
            return (
              <Card key={announcement.id} style={styles.announcementCard}>
                <View style={styles.announcementTop}>
                  <View style={[styles.iconBubble, { backgroundColor: toneBackground[tone] }]}>
                    <Ionicons name={ANNOUNCEMENT_ICON[announcement.type]} size={18} color={toneColor[tone]} />
                  </View>
                  <View style={styles.announcementText}>
                    <AppText variant="label" tone="ink">
                      {announcement.title}
                    </AppText>
                    <AppText variant="caption" tone="muted">
                      {formatDate(announcement.publishedAt)} · {announcement.status}
                    </AppText>
                  </View>
                  <Badge label={announcement.type.replace(/_/g, ' ')} tone={tone} />
                </View>
                <AppText variant="small" tone="muted" numberOfLines={3}>
                  {announcement.body}
                </AppText>
              </Card>
            );
          })}
        </View>
      ) : (
        <Card>
          <EmptyState icon="megaphone-outline" title="No announcements" body="New water service updates will appear here." />
        </Card>
      )}

      <SectionHeader title="Water account" subtitle="Your service connection." />
      <Card style={styles.sectionCard}>
        {account ? (
          <>
            <View style={styles.sectionTop}>
              <View style={styles.sectionTitleRow}>
                <View style={[styles.iconBubble, { backgroundColor: colors.waterSoft }]}>
                  <Ionicons name="water-outline" size={18} color={colors.water} />
                </View>
                <View style={styles.sectionTitleText}>
                  <AppText variant="label" tone="ink">
                    {account.accountNo}
                  </AppText>
                  <AppText variant="caption" tone="muted">
                    {account.holderName}
                  </AppText>
                </View>
              </View>
              <Badge
                label={account.status === 'active' ? 'Active' : 'Inactive'}
                tone={account.status === 'active' ? 'safe' : 'danger'}
              />
            </View>
            <View style={[styles.detailRow, { borderTopColor: colors.lineSoft }]}>
              <AppText variant="caption" tone="muted">
                Service connection
              </AppText>
              <AppText variant="small" tone="ink">
                {account.connectionStatus === 'connected'
                  ? 'Connected'
                  : account.connectionStatus === 'suspended'
                    ? 'Suspended'
                    : 'Disconnected'}
              </AppText>
            </View>
            <View style={[styles.detailRow, { borderTopColor: colors.lineSoft }]}>
              <AppText variant="caption" tone="muted">
                Water source
              </AppText>
              <AppText variant="small" tone="ink" style={styles.detailValue}>
                {source?.name ?? 'Not assigned'}
              </AppText>
            </View>
          </>
        ) : (
          <EmptyState
            icon="water-outline"
            title="No water account yet"
            body="Your account will appear here once the barangay approves your service connection."
            actionLabel="Report an issue"
            onAction={() => router.push('/report')}
          />
        )}
      </Card>

      <SectionHeader
        title={t('resident.recentReports')}
        action={reports.length ? t('common.viewAll') : undefined}
        onAction={() => router.push('/my-reports')}
      />
      {reports.length ? (
        <View style={styles.reportList}>
          {reports.map((incident) => (
            <Card key={incident.id} onPress={() => router.push(`/incident/${incident.id}`)} style={styles.reportCard}>
              <View style={styles.reportTop}>
                <View style={styles.reportTitleWrap}>
                  <AppText variant="label" tone="ink" numberOfLines={1}>
                    {incident.title}
                  </AppText>
                  <AppText variant="caption" tone="muted">
                    {incident.ticketNo} · {incidentCategoryLabel[incident.category]}
                  </AppText>
                </View>
                <StatusBadge label={incidentStatusLabel[incident.status]} status={incident.status} />
              </View>
              <View style={styles.reportBottom}>
                <AppText variant="caption" tone="muted">
                  {timeAgo(incident.updatedAt)}
                </AppText>
                <AppText variant="label" tone="water">
                  View
                </AppText>
              </View>
            </Card>
          ))}
        </View>
      ) : (
        <Card>
          <EmptyState
            icon="document-text-outline"
            title={t('resident.noReports')}
            body="If you see a leak, dirty water, or no supply, send a report with a photo."
            actionLabel={t('resident.submitReport')}
            onAction={() => router.push('/report')}
          />
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  welcomeCard: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  welcomeText: { flex: 1, gap: 1 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  bannerCard: { borderWidth: 1, gap: 7 },
  bannerTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  bannerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 7, flex: 1 },
  bannerTitle: { flex: 1 },
  bannerFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 2 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  quickTile: {
    flexBasis: '47%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    borderWidth: 1,
    borderRadius: 13,
    padding: 10,
  },
  quickIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  quickText: { flex: 1, gap: 1 },
  sectionCard: { gap: 11 },
  sectionTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 9, flex: 1 },
  sectionTitleText: { flex: 1, gap: 1 },
  iconBubble: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  detailRow: { borderTopWidth: 1, paddingTop: 9, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  detailValue: { flexShrink: 1, textAlign: 'right' },
  serviceRow: { borderTopWidth: 1, paddingTop: 9, gap: 2 },
  announcementList: { gap: 8 },
  announcementCard: { gap: 8 },
  announcementTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  announcementText: { flex: 1, gap: 1 },
  reportList: { gap: 8 },
  reportCard: { gap: 9, paddingVertical: 12 },
  reportTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  reportTitleWrap: { flex: 1, gap: 2 },
  reportBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
