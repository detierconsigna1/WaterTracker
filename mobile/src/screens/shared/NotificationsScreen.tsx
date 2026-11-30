import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';
import { useToast } from '@/components/ui/Toast';
import { notificationsForUser } from '@/data/selectors';
import { useApp } from '@/data/store';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { timeAgo } from '@/utils/format';
import { notificationTypeLabel } from '@/utils/labels';

const ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  incident_update: 'alert-circle-outline',
  advisory: 'megaphone-outline',
  outage: 'water-outline',
  test_result: 'flask-outline',
  assignment: 'clipboard-outline',
  system: 'information-circle-outline',
};

export function NotificationsScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const router = useRouter();
  const { showToast } = useToast();
  const { state, user, toggleNotification, markAllRead } = useApp();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const rows = useMemo(() => {
    const all = notificationsForUser(state, user);
    return filter === 'unread' ? all.filter((row) => !row.read) : all;
  }, [filter, state, user]);

  const unread = notificationsForUser(state, user).filter((row) => !row.read).length;

  const open = async (id: string, read: boolean, linkType?: string, linkId?: string) => {
    if (!read) await toggleNotification(id);
    if (!linkType) return;
    if (linkType === 'incident' && linkId) router.push(`/incident/${linkId}`);
    else if (linkType === 'source' && linkId) router.push(`/source/${linkId}`);
    else if (linkType === 'station' && linkId) router.push(`/station/${linkId}`);
    else if (linkType === 'outage') router.push('/outages');
    else if (linkType === 'advisory') router.push('/advisories');
    else if (linkType === 'bill' || linkType === 'payment') router.push('/my-bills');
    else if (linkType === 'sync') router.push('/sync');
  };

  return (
    <Screen
      title={t('resident.notifications')}
      subtitle={
        !state.settings.notifications
          ? 'Notifications are muted in your settings.'
          : unread
            ? `${unread} unread update${unread === 1 ? '' : 's'}`
            : 'You are all caught up.'
      }
      back
      right={
        unread ? (
          <Button
            title={t('notifications.markAll')}
            size="sm"
            variant="ghost"
            fullWidth={false}
            onPress={async () => {
              await markAllRead();
              showToast('All notifications marked read.', 'success');
            }}
          />
        ) : undefined
      }
    >
      <View style={styles.filters}>
        <Chip label={`All (${notificationsForUser(state, user).length})`} active={filter === 'all'} onPress={() => setFilter('all')} />
        <Chip label={`Unread (${unread})`} active={filter === 'unread'} onPress={() => setFilter('unread')} />
      </View>
      {!state.settings.notifications ? (
        <View style={[styles.notice, { backgroundColor: colors.waterTint, borderColor: colors.line }]}>
          <Ionicons name="notifications-off-outline" size={16} color={colors.water} />
          <AppText variant="small" tone="muted" style={styles.noticeText}>
            In-app alerts are turned off. Open Profile → Notifications to turn them back on.
          </AppText>
        </View>
      ) : null}
      {rows.length ? (
        <View style={styles.list}>
          {rows.map((notification) => (
            <Pressable
              key={notification.id}
              onPress={() => open(notification.id, notification.read, notification.linkType, notification.linkId)}
              style={({ pressed }) => [
                styles.row,
                {
                  backgroundColor: notification.read ? colors.paper : colors.waterTint,
                  borderColor: notification.read ? colors.line : colors.water,
                  opacity: pressed ? 0.78 : 1,
                },
              ]}
            >
              <View style={[styles.icon, { backgroundColor: notification.read ? colors.lineSoft : colors.waterSoft }]}>
                <Ionicons name={ICONS[notification.type] ?? 'notifications-outline'} size={19} color={notification.read ? colors.muted : colors.water} />
              </View>
              <View style={styles.body}>
                <View style={styles.top}>
                  <AppText variant="label" tone="ink" style={styles.title} numberOfLines={2}>
                    {notification.title}
                  </AppText>
                  {!notification.read ? <View style={[styles.dot, { backgroundColor: colors.water }]} /> : null}
                </View>
                <AppText variant="small" tone="muted" numberOfLines={2}>
                  {notification.body}
                </AppText>
                <View style={styles.meta}>
                  <Badge label={notificationTypeLabel[notification.type]} tone={notification.read ? 'neutral' : 'water'} />
                  <AppText variant="caption" tone="muted">
                    {timeAgo(notification.createdAt)}
                  </AppText>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={17} color={colors.faint} />
            </Pressable>
          ))}
        </View>
      ) : (
        <Card>
          <EmptyState
            icon="notifications-outline"
            title={filter === 'unread' ? t('shared.allCaughtUp') : t('notifications.empty')}
            body={filter === 'unread' ? 'There are no unread notifications.' : 'Advisories, incident updates, and test results will appear here.'}
          />
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', gap: 7, flexWrap: 'wrap' },
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: 7, borderWidth: 1, borderRadius: 10, padding: 10 },
  noticeText: { flex: 1 },
  list: { gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: 14, padding: 12 },
  icon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, gap: 3 },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: 7 },
  title: { flex: 1 },
  dot: { width: 8, height: 8, borderRadius: 4, marginTop: 5 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 7, flexWrap: 'wrap', marginTop: 2 },
});
