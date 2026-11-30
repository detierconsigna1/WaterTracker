import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { Screen } from '@/components/ui/Screen';
import { SearchBar } from '@/components/ui/SearchBar';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { findPurok, findUser, incidentsForUser } from '@/data/selectors';
import { useApp } from '@/data/store';
import type { IncidentStatus } from '@/data/types';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { timeAgo } from '@/utils/format';
import { incidentCategoryLabel, incidentStatusLabel, urgencyLabel } from '@/utils/labels';

type Filter = 'all' | IncidentStatus;

const STATUS_FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'verified', label: 'Verified' },
  { value: 'assigned', label: 'Assigned' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
  { value: 'reopened', label: 'Reopened' },
  { value: 'cancelled', label: 'Cancelled' },
];

export function AdminIncidentsScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const router = useRouter();
  const { state, user } = useApp();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [purokFilter, setPurokFilter] = useState('all');
  const [page, setPage] = useState(1);

  const rows = useMemo(() => {
    if (!user) return [];
    const query = search.trim().toLowerCase();
    return incidentsForUser(state, user)
      .filter((incident) => (filter === 'all' ? true : incident.status === filter))
      .filter((incident) => (purokFilter === 'all' ? true : incident.purokId === purokFilter))
      .filter(
        (incident) =>
          !query ||
          incident.title.toLowerCase().includes(query) ||
          incident.ticketNo.toLowerCase().includes(query) ||
          incident.description.toLowerCase().includes(query),
      );
  }, [filter, purokFilter, search, state, user]);

  const perPage = 7;
  const pages = Math.max(1, Math.ceil(rows.length / perPage));
  const current = Math.min(page, pages);
  const visible = rows.slice((current - 1) * perPage, current * perPage);

  return (
    <Screen title={t('nav.incidents')} subtitle="Verify, assign, and close water and sanitation reports.">
      <SearchBar value={search} onChangeText={(value) => { setSearch(value); setPage(1); }} placeholder="Search ticket, title, or details" />
      <View style={styles.filters}>
        {STATUS_FILTERS.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            active={filter === option.value}
            tone={option.value === 'reopened' ? 'danger' : option.value === 'resolved' || option.value === 'closed' ? 'safe' : 'water'}
            onPress={() => { setFilter(option.value); setPage(1); }}
          />
        ))}
      </View>
      <View style={styles.filters}>
        <Chip label="All puroks" active={purokFilter === 'all'} onPress={() => { setPurokFilter('all'); setPage(1); }} />
        {state.puroks.map((purok) => (
          <Chip key={purok.id} label={purok.code} active={purokFilter === purok.id} onPress={() => { setPurokFilter(purok.id); setPage(1); }} />
        ))}
      </View>
      {visible.length ? (
        <View style={styles.list}>
          {visible.map((incident) => {
            const purok = findPurok(state, incident.purokId);
            const assignee = findUser(state, incident.assignedTo);
            return (
              <Card key={incident.id} onPress={() => router.push(`/incident/${incident.id}`)} style={styles.card}>
                <View style={styles.top}>
                  <View style={styles.titleWrap}>
                    <AppText variant="label" tone="ink" numberOfLines={1}>{incident.title}</AppText>
                    <AppText variant="caption" tone="muted">{incident.ticketNo} · {purok?.name ?? 'Purok'} · {incidentCategoryLabel[incident.category]}</AppText>
                  </View>
                  <StatusBadge label={incidentStatusLabel[incident.status]} status={incident.status} />
                </View>
                <AppText variant="small" tone="muted" numberOfLines={2}>{incident.description}</AppText>
                <View style={styles.bottom}>
                  <View style={styles.meta}>
                    <Badge label={urgencyLabel[incident.urgency]} tone={incident.urgency === 'critical' ? 'danger' : incident.urgency === 'high' ? 'caution' : 'neutral'} />
                    <AppText variant="caption" tone="muted">{assignee ? assignee.fullName : 'Unassigned'} · {timeAgo(incident.updatedAt)}</AppText>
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
          <EmptyState icon="alert-circle-outline" title="No incidents match" body="Try another status, purok, or search term." />
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  list: { gap: 9 },
  card: { gap: 8 },
  top: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  titleWrap: { flex: 1, gap: 2 },
  bottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 7, flexWrap: 'wrap', flex: 1 },
});
