import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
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
import { Pagination } from '@/components/ui/Pagination';
import { Screen } from '@/components/ui/Screen';
import { SearchBar } from '@/components/ui/SearchBar';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useToast } from '@/components/ui/Toast';
import { findPurok, sourcesForUser } from '@/data/selectors';
import { useApp } from '@/data/store';
import type { SourceStatus } from '@/data/types';
import { useTheme } from '@/theme/ThemeProvider';
import { SOURCE_STATUS_OPTIONS, SOURCE_TYPES } from '@/utils/constants';
import { timeAgo } from '@/utils/format';
import { sourceStatusLabel, sourceTypeLabel } from '@/utils/labels';

type StatusFilter = 'all' | SourceStatus;

export function SourceListScreen() {
  const { purokId } = useLocalSearchParams<{ purokId?: string }>();
  const { colors } = useTheme();
  const router = useRouter();
  const { showToast } = useToast();
  const { state, user, addSource } = useApp();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [page, setPage] = useState(1);
  const [addOpen, setAddOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState('deep_well');
  const [formPurok, setFormPurok] = useState(user?.purokId ?? state.puroks[0]?.id ?? '');
  const [location, setLocation] = useState('');
  const [operator, setOperator] = useState('Barangay Water Committee');
  const [status, setStatus] = useState<SourceStatus>('unknown');
  const [note, setNote] = useState('');

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return sourcesForUser(state, user)
      .filter((source) => (purokId ? source.purokId === purokId : true))
      .filter((source) => (filter === 'all' ? true : source.status === filter))
      .filter(
        (source) =>
          !query ||
          source.name.toLowerCase().includes(query) ||
          source.code.toLowerCase().includes(query) ||
          source.location.toLowerCase().includes(query),
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [filter, purokId, search, state, user]);

  const perPage = 8;
  const pages = Math.max(1, Math.ceil(rows.length / perPage));
  const current = Math.min(page, pages);
  const visible = rows.slice((current - 1) * perPage, current * perPage);
  const scopedPurok = purokId ? findPurok(state, purokId) : null;

  const save = async () => {
    if (name.trim().length < 3) return showToast('Enter a source name.', 'error');
    if (!formPurok) return showToast('Choose a purok.', 'error');
    if (location.trim().length < 3) return showToast('Enter the source location.', 'error');
    if (operator.trim().length < 2) return showToast('Enter the operator.', 'error');
    try {
      setSaving(true);
      await addSource({ name, type, purokId: formPurok, location, operator, status, note });
      setAddOpen(false);
      setName('');
      setLocation('');
      setNote('');
      showToast('Water source added.', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not add the source.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      title="Water sources"
      subtitle={scopedPurok ? `${scopedPurok.name} · ${rows.length} sources` : 'Registry of wells, faucets, springs, and tanks.'}
      back
      right={
        user?.role === 'admin' ? (
          <Button title="Add" size="sm" fullWidth={false} icon="add" onPress={() => setAddOpen(true)} />
        ) : undefined
      }
    >
      <SearchBar value={search} onChangeText={(value) => { setSearch(value); setPage(1); }} placeholder="Search name, code, or location" />
      <View style={styles.filters}>
        <Chip label="All" active={filter === 'all'} onPress={() => { setFilter('all'); setPage(1); }} />
        {SOURCE_STATUS_OPTIONS.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            active={filter === option.value}
            tone={option.value === 'unsafe' ? 'danger' : option.value === 'caution' ? 'caution' : option.value === 'safe' ? 'safe' : 'water'}
            onPress={() => { setFilter(option.value); setPage(1); }}
          />
        ))}
      </View>
      {visible.length ? (
        <View style={styles.list}>
          {visible.map((source) => {
            const purok = findPurok(state, source.purokId);
            return (
              <Card key={source.id} onPress={() => router.push(`/source/${source.id}`)} style={styles.card}>
                <View style={styles.top}>
                  <View style={styles.titleWrap}>
                    <View style={styles.codeRow}>
                      <AppText variant="caption" tone="water">
                        {source.code}
                      </AppText>
                      <Badge label={sourceTypeLabel[source.type] ?? source.type} tone="neutral" />
                    </View>
                    <AppText variant="label" tone="ink" numberOfLines={1}>
                      {source.name}
                    </AppText>
                    <AppText variant="caption" tone="muted">
                      {purok?.name ?? 'Purok'} · {source.location}
                    </AppText>
                  </View>
                  <StatusBadge label={sourceStatusLabel[source.status]} status={source.status} />
                </View>
                <View style={styles.bottom}>
                  <View style={styles.meta}>
                    <Ionicons name="flask-outline" size={14} color={colors.muted} />
                    <AppText variant="caption" tone="muted">
                      {source.lastTestDate ? `Tested ${timeAgo(source.lastTestDate)}` : 'No test yet'}
                    </AppText>
                  </View>
                  <Ionicons name="chevron-forward" size={17} color={colors.faint} />
                </View>
              </Card>
            );
          })}
          <Pagination page={current} pages={pages} onChange={setPage} />
        </View>
      ) : (
        <Card>
          <EmptyState icon="water-outline" title="No sources match" body="Try another search or status filter." />
        </Card>
      )}

      <FormModal
        visible={addOpen}
        title="Add a water source"
        subtitle="New sources get a QR token for BHW inspections."
        submitLabel="Add source"
        loading={saving}
        onSubmit={save}
        onClose={() => setAddOpen(false)}
      >
        <Input label="Source name" value={name} onChangeText={setName} placeholder="e.g. Purok 2 Deep Well" icon="water-outline" />
        <View style={styles.field}>
          <AppText variant="label" tone="ink">
            Source type
          </AppText>
          <View style={styles.chips}>
            {SOURCE_TYPES.map((option) => (
              <Chip key={option.value} label={option.label} active={type === option.value} onPress={() => setType(option.value)} />
            ))}
          </View>
        </View>
        <View style={styles.field}>
          <AppText variant="label" tone="ink">
            Purok
          </AppText>
          <View style={styles.chips}>
            {state.puroks.map((purok) => (
              <Chip key={purok.id} label={`${purok.code} · ${purok.name}`} active={formPurok === purok.id} onPress={() => setFormPurok(purok.id)} />
            ))}
          </View>
        </View>
        <Input label="Location" value={location} onChangeText={setLocation} placeholder="Street, landmark, or sitios" icon="location-outline" />
        <Input label="Operator" value={operator} onChangeText={setOperator} placeholder="Barangay Water Committee" icon="people-outline" />
        <View style={styles.field}>
          <AppText variant="label" tone="ink">
            Initial status
          </AppText>
          <View style={styles.chips}>
            {SOURCE_STATUS_OPTIONS.map((option) => (
              <Chip
                key={option.value}
                label={option.label}
                active={status === option.value}
                tone={option.value === 'unsafe' ? 'danger' : option.value === 'caution' ? 'caution' : option.value === 'safe' ? 'safe' : 'water'}
                onPress={() => setStatus(option.value)}
              />
            ))}
          </View>
        </View>
        <Input label="Note" value={note} onChangeText={setNote} placeholder="Access notes, schedule, or known issues" multiline />
      </FormModal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  list: { gap: 9 },
  card: { gap: 9 },
  top: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  titleWrap: { flex: 1, gap: 3 },
  codeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  bottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  field: { gap: 7 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
});
