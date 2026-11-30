import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';
import { useToast } from '@/components/ui/Toast';
import { useApp } from '@/data/store';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { timeAgo } from '@/utils/format';

export function SyncScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const { state, online, syncNow } = useApp();
  const { showToast } = useToast();
  const [syncing, setSyncing] = useState(false);
  const pending = state.outbox;

  const sync = async () => {
    if (!online) {
      showToast('You are offline. Connect to the internet to sync.', 'error');
      return;
    }
    try {
      setSyncing(true);
      const count = await syncNow();
      showToast(count ? `${count} change${count === 1 ? '' : 's'} synced.` : 'Everything is already synced.', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not sync.', 'error');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <Screen title="Offline & sync" subtitle="Offline-first demo data and pending changes." back>
      <Card style={[styles.statusCard, { backgroundColor: online ? colors.safeSoft : colors.cautionSoft, borderColor: online ? colors.safe : colors.caution }]}>
        <View style={[styles.statusIcon, { backgroundColor: online ? colors.safe : colors.caution }]}>
          <Ionicons name={online ? 'cloud-done-outline' : 'cloud-offline-outline'} size={26} color={colors.white} />
        </View>
        <View style={styles.statusText}>
          <AppText variant="h3" tone="ink">{online ? 'Online' : 'Offline mode'}</AppText>
          <AppText variant="small" tone="muted">
            {online
              ? pending.length
                ? `${pending.length} local change${pending.length === 1 ? '' : 's'} waiting to sync.`
                : 'All local changes are synced.'
              : 'Reports, tests, and surveys are saved on this device and queued for sync.'}
          </AppText>
        </View>
      </Card>

      <Button
        title={online ? (pending.length ? t('shared.syncNow') : 'Everything synced') : 'Connect to sync'}
        onPress={sync}
        loading={syncing}
        disabled={!online || pending.length === 0}
        icon="cloud-upload-outline"
      />

      <View style={styles.summary}>
        <View style={[styles.summaryTile, { backgroundColor: colors.paper, borderColor: colors.line }]}>
          <AppText variant="h2" tone="ink">{pending.length}</AppText>
          <AppText variant="caption" tone="muted">Pending changes</AppText>
        </View>
        <View style={[styles.summaryTile, { backgroundColor: colors.paper, borderColor: colors.line }]}>
          <AppText variant="h2" tone="ink">{state.incidents.length}</AppText>
          <AppText variant="caption" tone="muted">Reports on device</AppText>
        </View>
        <View style={[styles.summaryTile, { backgroundColor: colors.paper, borderColor: colors.line }]}>
          <AppText variant="h2" tone="ink">{state.tests.length + state.sanitation.length}</AppText>
          <AppText variant="caption" tone="muted">Tests & surveys</AppText>
        </View>
      </View>

      <Card style={styles.queueCard}>
        <View style={styles.queueHead}>
          <AppText variant="h3" tone="ink">{t('shared.offlineQueue')}</AppText>
          <Badge label={`${pending.length} item${pending.length === 1 ? '' : 's'}`} tone={pending.length ? 'caution' : 'safe'} />
        </View>
        {pending.length ? (
          <View style={styles.queueList}>
            {pending.map((item, index) => (
              <View key={item.id} style={[styles.queueRow, index < pending.length - 1 && { borderBottomColor: colors.lineSoft, borderBottomWidth: 1 }]}>
                <View style={[styles.queueIcon, { backgroundColor: colors.waterSoft }]}>
                  <Ionicons name="cloud-upload-outline" size={17} color={colors.water} />
                </View>
                <View style={styles.queueText}>
                  <AppText variant="label" tone="ink">{item.label}</AppText>
                  <AppText variant="caption" tone="muted">{item.kind.replace(/_/g, ' ')} · {timeAgo(item.createdAt)}</AppText>
                </View>
                <Badge label={item.status} tone={item.status === 'pending' ? 'caution' : 'safe'} />
              </View>
            ))}
          </View>
        ) : (
          <EmptyState icon="cloud-done-outline" title={t('shared.allCaughtUp')} body="New offline reports and field records will appear here until they sync." />
        )}
      </Card>

      <Card style={[styles.note, { backgroundColor: colors.waterTint, borderColor: colors.line }]}>
        <Ionicons name="information-circle-outline" size={18} color={colors.water} />
        <AppText variant="small" tone="muted" style={styles.noteText}>
          This demo stores everything in AsyncStorage on your phone. In production, the same queue would sync to Supabase when connectivity returns.
        </AppText>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  statusCard: { flexDirection: 'row', alignItems: 'center', gap: 11, borderWidth: 1 },
  statusIcon: { width: 50, height: 50, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  statusText: { flex: 1, gap: 2 },
  summary: { flexDirection: 'row', gap: 8 },
  summaryTile: { flex: 1, borderWidth: 1, borderRadius: 13, padding: 12, alignItems: 'center', gap: 1 },
  queueCard: { gap: 10 },
  queueHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  queueList: { gap: 0 },
  queueRow: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingVertical: 10 },
  queueIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  queueText: { flex: 1, gap: 1 },
  note: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', borderWidth: 1 },
  noteText: { flex: 1 },
});
