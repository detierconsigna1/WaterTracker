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
import { findPurok } from '@/data/selectors';
import { useApp } from '@/data/store';
import type { Compliance, PermitStatus, SourceStatus } from '@/data/types';
import { useTheme } from '@/theme/ThemeProvider';
import { COMPLIANCE_OPTIONS, PERMIT_OPTIONS, SOURCE_STATUS_OPTIONS } from '@/utils/constants';
import { timeAgo } from '@/utils/format';
import { complianceLabel, permitLabel, sourceStatusLabel } from '@/utils/labels';

export function StationListScreen() {
  const { purokId } = useLocalSearchParams<{ purokId?: string }>();
  const { colors } = useTheme();
  const router = useRouter();
  const { showToast } = useToast();
  const { state, user, addStation } = useApp();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | Compliance>('all');
  const [page, setPage] = useState(1);
  const [addOpen, setAddOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [formPurok, setFormPurok] = useState(user?.purokId ?? state.puroks[0]?.id ?? '');
  const [operator, setOperator] = useState('');
  const [address, setAddress] = useState('');
  const [price, setPrice] = useState('25');
  const [permit, setPermit] = useState<PermitStatus>('pending');
  const [compliance, setCompliance] = useState<Compliance>('for_improvement');
  const [status, setStatus] = useState<SourceStatus>('unknown');
  const [note, setNote] = useState('');

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return state.stations
      .filter((station) => (purokId ? station.purokId === purokId : true))
      .filter((station) => (filter === 'all' ? true : station.compliance === filter))
      .filter(
        (station) =>
          !query ||
          station.name.toLowerCase().includes(query) ||
          station.operator.toLowerCase().includes(query) ||
          station.address.toLowerCase().includes(query),
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [filter, purokId, search, state.stations]);

  const perPage = 8;
  const pages = Math.max(1, Math.ceil(rows.length / perPage));
  const current = Math.min(page, pages);
  const visible = rows.slice((current - 1) * perPage, current * perPage);
  const scopedPurok = purokId ? findPurok(state, purokId) : null;

  const save = async () => {
    if (name.trim().length < 3) return showToast('Enter a station name.', 'error');
    if (!formPurok) return showToast('Choose a purok.', 'error');
    if (operator.trim().length < 2) return showToast('Enter the operator.', 'error');
    if (address.trim().length < 3) return showToast('Enter the station address.', 'error');
    try {
      setSaving(true);
      await addStation({
        name,
        purokId: formPurok,
        operator,
        address,
        price: Number(price) || 0,
        permit,
        compliance,
        status,
        note,
      });
      setAddOpen(false);
      setName('');
      setOperator('');
      setAddress('');
      setNote('');
      showToast('Refilling station added.', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not add the station.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      title="Refilling stations"
      subtitle={scopedPurok ? `${scopedPurok.name} · ${rows.length} stations` : 'Inspect permits, water quality, and compliance.'}
      back
      right={
        user?.role === 'admin' ? (
          <Button title="Add" size="sm" fullWidth={false} icon="add" onPress={() => setAddOpen(true)} />
        ) : undefined
      }
    >
      <SearchBar value={search} onChangeText={(value) => { setSearch(value); setPage(1); }} placeholder="Search station, operator, or address" />
      <View style={styles.filters}>
        <Chip label="All" active={filter === 'all'} onPress={() => { setFilter('all'); setPage(1); }} />
        {COMPLIANCE_OPTIONS.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            active={filter === option.value}
            tone={option.value === 'non_compliant' ? 'danger' : option.value === 'for_improvement' ? 'caution' : 'safe'}
            onPress={() => { setFilter(option.value); setPage(1); }}
          />
        ))}
      </View>
      {visible.length ? (
        <View style={styles.list}>
          {visible.map((station) => {
            const purok = findPurok(state, station.purokId);
            return (
              <Card key={station.id} onPress={() => router.push(`/station/${station.id}`)} style={styles.card}>
                <View style={styles.top}>
                  <View style={styles.titleWrap}>
                    <AppText variant="label" tone="ink" numberOfLines={1}>
                      {station.name}
                    </AppText>
                    <AppText variant="caption" tone="muted">
                      {purok?.name ?? 'Purok'} · {station.operator}
                    </AppText>
                  </View>
                  <StatusBadge label={sourceStatusLabel[station.status]} status={station.status} />
                </View>
                <View style={styles.badges}>
                  <Badge label={`₱${station.price}/5gal`} tone="water" />
                  <Badge label={`Permit: ${permitLabel[station.permit]}`} tone={station.permit === 'valid' ? 'safe' : station.permit === 'expired' ? 'danger' : 'caution'} />
                  <Badge label={complianceLabel[station.compliance]} tone={station.compliance === 'compliant' ? 'safe' : station.compliance === 'non_compliant' ? 'danger' : 'caution'} />
                </View>
                <View style={styles.bottom}>
                  <View style={styles.meta}>
                    <Ionicons name="clipboard-outline" size={14} color={colors.muted} />
                    <AppText variant="caption" tone="muted">
                      {station.lastInspection ? `Inspected ${timeAgo(station.lastInspection)}` : 'No inspection yet'}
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
          <EmptyState icon="storefront-outline" title="No stations match" body="Try another search or compliance filter." />
        </Card>
      )}

      <FormModal
        visible={addOpen}
        title="Add a refilling station"
        subtitle="Register the station before the first inspection."
        submitLabel="Add station"
        loading={saving}
        onSubmit={save}
        onClose={() => setAddOpen(false)}
      >
        <Input label="Station name" value={name} onChangeText={setName} placeholder="e.g. ClearDrop Refilling Station" icon="storefront-outline" />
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
        <Input label="Operator" value={operator} onChangeText={setOperator} placeholder="Business or person" icon="person-outline" />
        <Input label="Address" value={address} onChangeText={setAddress} placeholder="Street or landmark" icon="location-outline" />
        <Input label="Price per 5 gallons (₱)" value={price} onChangeText={setPrice} keyboardType="decimal-pad" />
        <View style={styles.field}>
          <AppText variant="label" tone="ink">
            Permit
          </AppText>
          <View style={styles.chips}>
            {PERMIT_OPTIONS.map((option) => (
              <Chip key={option.value} label={option.label} active={permit === option.value} onPress={() => setPermit(option.value)} />
            ))}
          </View>
        </View>
        <View style={styles.field}>
          <AppText variant="label" tone="ink">
            Compliance
          </AppText>
          <View style={styles.chips}>
            {COMPLIANCE_OPTIONS.map((option) => (
              <Chip
                key={option.value}
                label={option.label}
                active={compliance === option.value}
                tone={option.value === 'non_compliant' ? 'danger' : option.value === 'for_improvement' ? 'caution' : 'safe'}
                onPress={() => setCompliance(option.value)}
              />
            ))}
          </View>
        </View>
        <View style={styles.field}>
          <AppText variant="label" tone="ink">
            Water status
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
        <Input label="Note" value={note} onChangeText={setNote} placeholder="Schedule, contact, or known issues" multiline />
      </FormModal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  list: { gap: 9 },
  card: { gap: 9 },
  top: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  titleWrap: { flex: 1, gap: 2 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  bottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  field: { gap: 7 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
});
