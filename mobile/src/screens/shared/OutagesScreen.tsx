import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { FormModal } from '@/components/ui/FormModal';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useToast } from '@/components/ui/Toast';
import { findPurok, outagesForUser } from '@/data/selectors';
import { useApp } from '@/data/store';
import type { OutageStatus, OutageType } from '@/data/types';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { formatDateTime, timeAgo } from '@/utils/format';
import { outageStatusLabel, outageTypeLabel } from '@/utils/labels';

function localInput(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function parseLocal(value: string): string {
  const normalized = value.trim().replace(' ', 'T');
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
}

export function OutagesScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const { state, user, addOutage, confirmOutage, setOutageStatus } = useApp();
  const { showToast } = useToast();
  const [filter, setFilter] = useState<'all' | OutageStatus>('all');
  const [postOpen, setPostOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [purokId, setPurokId] = useState(user?.purokId ?? state.puroks[0]?.id ?? '');
  const [type, setType] = useState<OutageType>('scheduled');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startAt, setStartAt] = useState(() => localInput(new Date()));
  const [endAt, setEndAt] = useState(() => localInput(new Date(Date.now() + 4 * 3_600_000)));

  const rows = useMemo(() => {
    const all = outagesForUser(state, user);
    return filter === 'all' ? all : all.filter((outage) => outage.status === filter);
  }, [filter, state, user]);

  const save = async () => {
    if (!purokId) return showToast('Choose a purok.', 'error');
    if (title.trim().length < 4) return showToast('Enter an outage title.', 'error');
    const start = parseLocal(startAt);
    const end = parseLocal(endAt);
    if (!start) return showToast('Use a valid start date and time.', 'error');
    if (!end) return showToast('Use a valid end date and time.', 'error');
    if (new Date(end).getTime() <= new Date(start).getTime()) return showToast('End time must be after start time.', 'error');
    try {
      setSaving(true);
      await addOutage({ purokId, type, title, description, startAt: start, endAt: end });
      setPostOpen(false);
      setTitle('');
      setDescription('');
      showToast(t('settings.outagePosted'), 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not post the outage.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const useNow = () => {
    const start = new Date();
    setStartAt(localInput(start));
    setEndAt(localInput(new Date(start.getTime() + 4 * 3_600_000)));
  };

  const confirm = async (id: string, waterBack: boolean) => {
    try {
      await confirmOutage(id, waterBack);
      showToast(waterBack ? 'Thanks. Water is back in your household.' : 'Thanks. The barangay can see you still have no water.', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not save your confirmation.', 'error');
    }
  };

  const updateStatus = async (id: string, status: OutageStatus) => {
    try {
      await setOutageStatus(id, status);
      showToast(`Outage marked ${status}.`, 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not update the outage.', 'error');
    }
  };

  return (
    <Screen
      title={t('resident.outages')}
      subtitle="Scheduled and unscheduled water interruptions."
      back
      right={
        user?.role === 'admin' ? (
          <Button title="Post" size="sm" fullWidth={false} icon="add" onPress={() => setPostOpen(true)} />
        ) : undefined
      }
    >
      <View style={styles.filters}>
        <Chip label="All" active={filter === 'all'} onPress={() => setFilter('all')} />
        {(['ongoing', 'upcoming', 'restored', 'cancelled'] as OutageStatus[]).map((status) => (
          <Chip
            key={status}
            label={outageStatusLabel[status]}
            active={filter === status}
            tone={status === 'ongoing' ? 'danger' : status === 'upcoming' ? 'caution' : 'water'}
            onPress={() => setFilter(status)}
          />
        ))}
      </View>
      {rows.length ? (
        <View style={styles.list}>
          {rows.map((outage) => {
            const purok = findPurok(state, outage.purokId);
            const isResident = user?.role === 'resident';
            return (
              <Card key={outage.id} style={styles.card}>
                <View style={styles.top}>
                  <View style={styles.titleWrap}>
                    <View style={styles.badges}>
                      <Badge label={outageTypeLabel[outage.type]} tone={outage.type === 'scheduled' ? 'water' : 'caution'} />
                      <Badge label={purok?.name ?? 'Purok'} tone="neutral" />
                    </View>
                    <AppText variant="h3" tone="ink">
                      {outage.title}
                    </AppText>
                    <AppText variant="small" tone="muted">
                      {outage.description}
                    </AppText>
                  </View>
                  <StatusBadge label={outageStatusLabel[outage.status]} status={outage.status} />
                </View>
                <View style={styles.timeGrid}>
                  <View style={styles.timeItem}>
                    <AppText variant="caption" tone="muted">
                      {t('outage.start')}
                    </AppText>
                    <AppText variant="small" tone="ink">
                      {formatDateTime(outage.startAt)}
                    </AppText>
                  </View>
                  <View style={styles.timeItem}>
                    <AppText variant="caption" tone="muted">
                      {t('outage.end')}
                    </AppText>
                    <AppText variant="small" tone="ink">
                      {formatDateTime(outage.endAt)}
                    </AppText>
                  </View>
                </View>
                <View style={styles.counts}>
                  <View style={[styles.countBox, { backgroundColor: colors.safeSoft }]}>
                    <AppText variant="h3" tone="safe">
                      {outage.waterBack}
                    </AppText>
                    <AppText variant="caption" tone="muted">
                      {t('outage.waterBack')}
                    </AppText>
                  </View>
                  <View style={[styles.countBox, { backgroundColor: colors.dangerSoft }]}>
                    <AppText variant="h3" tone="danger">
                      {outage.stillNoWater}
                    </AppText>
                    <AppText variant="caption" tone="muted">
                      {t('outage.stillNoWater')}
                    </AppText>
                  </View>
                  <View style={[styles.countBox, { backgroundColor: colors.lineSoft }]}>
                    <AppText variant="h3" tone="ink">
                      {timeAgo(outage.startAt)}
                    </AppText>
                    <AppText variant="caption" tone="muted">
                      Started
                    </AppText>
                  </View>
                </View>
                {isResident && outage.status === 'ongoing' ? (
                  <View style={styles.actions}>
                    <Button title={t('outage.waterBack')} size="sm" variant="success" icon="checkmark-circle-outline" onPress={() => confirm(outage.id, true)} />
                    <Button title={t('outage.stillNoWater')} size="sm" variant="danger" icon="close-circle-outline" onPress={() => confirm(outage.id, false)} />
                  </View>
                ) : null}
                {user?.role === 'admin' && outage.status !== 'restored' && outage.status !== 'cancelled' ? (
                  <View style={styles.actions}>
                    <Button title="Mark restored" size="sm" variant="success" icon="checkmark-done-outline" onPress={() => updateStatus(outage.id, 'restored')} />
                    <Button title="Cancel" size="sm" variant="outline" icon="close-outline" onPress={() => updateStatus(outage.id, 'cancelled')} />
                  </View>
                ) : null}
              </Card>
            );
          })}
        </View>
      ) : (
        <Card>
          <EmptyState icon="time-outline" title="No outages match" body="Try another status filter." />
        </Card>
      )}

      <FormModal
        visible={postOpen}
        title={t('settings.newOutage')}
        subtitle="Residents in the selected purok get an in-app alert."
        submitLabel={t('settings.post')}
        loading={saving}
        onSubmit={save}
        onClose={() => setPostOpen(false)}
      >
        <View style={styles.field}>
          <AppText variant="label" tone="ink">
            Purok
          </AppText>
          <View style={styles.chips}>
            {state.puroks.map((purok) => (
              <Chip key={purok.id} label={`${purok.code} · ${purok.name}`} active={purokId === purok.id} onPress={() => setPurokId(purok.id)} />
            ))}
          </View>
        </View>
        <View style={styles.field}>
          <AppText variant="label" tone="ink">
            {t('settings.outageType')}
          </AppText>
          <View style={styles.chips}>
            <Chip label={t('settings.scheduled')} active={type === 'scheduled'} onPress={() => setType('scheduled')} />
            <Chip label={t('settings.unscheduled')} active={type === 'unscheduled'} tone="caution" onPress={() => setType('unscheduled')} />
          </View>
        </View>
        <Input label={t('settings.outageTitle')} value={title} onChangeText={setTitle} placeholder="e.g. Main line repair in Purok 3" icon="create-outline" />
        <Input label={t('settings.outageBody')} value={description} onChangeText={setDescription} placeholder="What residents should expect" multiline />
        <Button title="Use now + 4 hours" size="sm" variant="ghost" icon="time-outline" onPress={useNow} />
        <Input label={`${t('settings.startTime')} (YYYY-MM-DD HH:mm)`} value={startAt} onChangeText={setStartAt} placeholder="2026-10-30 08:00" icon="calendar-outline" />
        <Input label={`${t('settings.endTime')} (YYYY-MM-DD HH:mm)`} value={endAt} onChangeText={setEndAt} placeholder="2026-10-30 12:00" icon="calendar-outline" />
      </FormModal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  list: { gap: 9 },
  card: { gap: 10 },
  top: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  titleWrap: { flex: 1, gap: 3 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  timeGrid: { flexDirection: 'row', gap: 10 },
  timeItem: { flex: 1, gap: 1 },
  counts: { flexDirection: 'row', gap: 8 },
  countBox: { flex: 1, borderRadius: 11, padding: 9, alignItems: 'center', gap: 1 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  field: { gap: 7 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
});
