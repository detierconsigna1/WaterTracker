import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { InfoRow } from '@/components/ui/InfoRow';
import { Screen } from '@/components/ui/Screen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { incidentsForUser, purokName } from '@/data/selectors';
import { useApp } from '@/data/store';
import { useTheme } from '@/theme/ThemeProvider';
import { formatDateTime } from '@/utils/format';
import { incidentCategoryLabel, incidentStatusLabel } from '@/utils/labels';
import { roleHomePath } from '@/utils/navigation';

export function ReportSuccessScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { colors } = useTheme();
  const router = useRouter();
  const { state, user, online } = useApp();

  if (!user) return null;

  const incident = incidentsForUser(state, user).find((row) => row.id === id);
  const goHome = () => router.replace(roleHomePath(user.role));

  if (!id || !incident) {
    return (
      <Screen title="Report submitted" showNotifications={false}>
        <Card>
          <EmptyState
            icon="document-text-outline"
            title="Report not found"
            body="This confirmation may have expired or the report is not available to your account."
            actionLabel="Back to Home"
            onAction={goHome}
          />
        </Card>
      </Screen>
    );
  }

  return (
    <Screen title="Report submitted" showNotifications={false}>
      <Card style={[styles.hero, { backgroundColor: colors.safeSoft, borderColor: colors.safe }]}>
        <View style={[styles.checkBubble, { backgroundColor: colors.safe }]}>
          <Ionicons name="checkmark" size={34} color={colors.white} />
        </View>
        <AppText variant="h2" tone="ink" style={styles.center}>
          Report submitted successfully
        </AppText>
        <AppText variant="small" tone="muted" style={styles.center}>
          {online
            ? 'Barangay staff have received your report and will review it.'
            : 'Your report is saved on this device and will sync when you reconnect.'}
        </AppText>
        <View style={[styles.ticket, { backgroundColor: colors.paper, borderColor: colors.line }]}>
          <AppText variant="caption" tone="muted">
            Reference number
          </AppText>
          <AppText variant="h2" tone="waterDark" style={styles.ticketNo}>
            {incident.ticketNo}
          </AppText>
        </View>
        {!online ? <Badge label="Saved offline" tone="caution" icon="cloud-offline-outline" /> : null}
      </Card>

      <SectionHeader title="Submission details" subtitle="Keep the reference number for follow-ups." />
      <Card style={styles.detailCard}>
        <InfoRow label="Date & time" value={formatDateTime(incident.createdAt)} icon="calendar-outline" />
        <InfoRow label="Status" value={incidentStatusLabel[incident.status]} icon="pulse-outline" />
        <InfoRow label="Category" value={incidentCategoryLabel[incident.category]} icon="pricetag-outline" />
        <InfoRow label="Purok" value={purokName(state, incident.purokId)} icon="map-outline" />
        <InfoRow label="Landmark" value={incident.location} icon="location-outline" />
        <InfoRow label="Submitted by" value={user.fullName} icon="person-outline" last />
      </Card>

      <Card style={styles.summaryCard}>
        <View style={styles.summaryTop}>
          <AppText variant="h3" tone="ink" style={styles.summaryTitle}>
            {incident.title}
          </AppText>
          <StatusBadge label={incidentStatusLabel[incident.status]} status={incident.status} />
        </View>
        <AppText variant="small" tone="muted">
          {incident.description}
        </AppText>
        {incident.photoUri ? (
          <Image source={{ uri: incident.photoUri }} style={styles.photo} resizeMode="cover" accessibilityLabel="Report photo" />
        ) : null}
      </Card>

      <Button
        title="View report details"
        icon="open-outline"
        onPress={() => router.replace(`/incident/${incident.id}`)}
      />
      <Button title="Back to Home" variant="outline" icon="home-outline" onPress={goHome} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 10, borderWidth: 1, paddingVertical: 24 },
  checkBubble: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
  ticket: { width: '100%', alignItems: 'center', gap: 2, borderWidth: 1, borderRadius: 12, paddingVertical: 12, marginTop: 4 },
  ticketNo: { letterSpacing: 1.2 },
  detailCard: { gap: 0 },
  summaryCard: { gap: 10 },
  summaryTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  summaryTitle: { flex: 1 },
  photo: { width: '100%', height: 190, borderRadius: 12 },
});
