import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { Screen } from '@/components/ui/Screen';
import { SearchBar } from '@/components/ui/SearchBar';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import {
  advisoriesForUser,
  incidentsForUser,
  outagesForUser,
  purokName,
  sourcesForUser,
} from '@/data/selectors';
import { useApp } from '@/data/store';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { timeAgo } from '@/utils/format';
import {
  advisorySeverityLabel,
  advisoryTypeLabel,
  incidentCategoryLabel,
  incidentStatusLabel,
  outageStatusLabel,
  outageTypeLabel,
  roleLabel,
  sourceStatusLabel,
  sourceTypeLabel,
  userStatusLabel,
} from '@/utils/labels';

type Category = 'all' | 'reports' | 'tasks' | 'sources' | 'stations' | 'advisories' | 'outages' | 'people';

interface ExploreItem {
  id: string;
  title: string;
  subtitle: string;
  meta: string;
  icon: keyof typeof Ionicons.glyphMap;
  href: string;
  badgeLabel: string;
  status?: string;
  tone?: BadgeTone;
}

interface ExploreGroup {
  value: Exclude<Category, 'all'>;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  items: ExploreItem[];
}

const GROUP_LIMIT = 4;
const PAGE_SIZE = 10;
const CLOSED_STATUSES = ['resolved', 'closed', 'cancelled'];

export function ExploreScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const router = useRouter();
  const { state, user } = useApp();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category>('all');
  const [page, setPage] = useState(1);

  const groups = useMemo<ExploreGroup[]>(() => {
    if (!user) return [];
    const needle = query.trim().toLowerCase();
    const matches = (...values: (string | null | undefined)[]) =>
      !needle || values.some((value) => (value ?? '').toLowerCase().includes(needle));

    const incidents = incidentsForUser(state, user);
    const reports: ExploreItem[] = incidents
      .filter((incident) => matches(incident.title, incident.ticketNo, incident.location, incident.description))
      .map((incident) => ({
        id: incident.id,
        title: incident.title,
        subtitle: `${incident.ticketNo} · ${purokName(state, incident.purokId)}`,
        meta: `${incidentCategoryLabel[incident.category]} · Updated ${timeAgo(incident.updatedAt)}`,
        icon: 'document-text-outline',
        href: `/incident/${incident.id}`,
        badgeLabel: incidentStatusLabel[incident.status],
        status: incident.status,
      }));

    const tasks: ExploreItem[] =
      user.role === 'resident'
        ? []
        : incidents
            .filter(
              (incident) =>
                !CLOSED_STATUSES.includes(incident.status) &&
                matches(incident.title, incident.ticketNo, incident.location),
            )
            .map((incident) => ({
              id: incident.id,
              title: incident.title,
              subtitle: `${incident.ticketNo} · ${purokName(state, incident.purokId)}`,
              meta: incident.assignedTo === user.id ? 'Assigned to you' : 'Unassigned · open task',
              icon: 'clipboard-outline',
              href: `/incident/${incident.id}`,
              badgeLabel: incidentStatusLabel[incident.status],
              status: incident.status,
            }));

    const sources: ExploreItem[] = sourcesForUser(state, user)
      .filter((source) => matches(source.name, source.code, source.location, source.operator))
      .map((source) => ({
        id: source.id,
        title: source.name,
        subtitle: `${source.code} · ${purokName(state, source.purokId)}`,
        meta: `${sourceTypeLabel[source.type] ?? source.type} · ${source.location}`,
        icon: 'water-outline',
        href: `/source/${source.id}`,
        badgeLabel: sourceStatusLabel[source.status],
        status: source.status,
      }));

    const stations: ExploreItem[] = state.stations
      .filter((station) => user.role === 'admin' || station.purokId === user.purokId)
      .filter((station) => matches(station.name, station.operator, station.address))
      .map((station) => ({
        id: station.id,
        title: station.name,
        subtitle: `${station.operator} · ${purokName(state, station.purokId)}`,
        meta: station.address,
        icon: 'storefront-outline',
        href: `/station/${station.id}`,
        badgeLabel: sourceStatusLabel[station.status],
        status: station.status,
      }));

    const advisories: ExploreItem[] = advisoriesForUser(state, user)
      .filter((advisory) => matches(advisory.title, advisory.body))
      .map((advisory) => ({
        id: advisory.id,
        title: advisory.title,
        subtitle: advisory.body,
        meta: `${advisoryTypeLabel[advisory.type]} · ${timeAgo(advisory.createdAt)}`,
        icon: 'megaphone-outline',
        href: '/advisories',
        badgeLabel: advisorySeverityLabel[advisory.severity],
        tone: advisory.severity === 'critical' ? 'danger' : advisory.severity === 'warning' ? 'caution' : 'water',
      }));

    const outages: ExploreItem[] = outagesForUser(state, user)
      .filter((outage) => matches(outage.title, outage.description))
      .map((outage) => ({
        id: outage.id,
        title: outage.title,
        subtitle: outage.description,
        meta: `${outageTypeLabel[outage.type]} · ${purokName(state, outage.purokId)}`,
        icon: 'time-outline',
        href: '/outages',
        badgeLabel: outageStatusLabel[outage.status],
        status: outage.status,
      }));

    const people: ExploreItem[] =
      user.role !== 'admin'
        ? []
        : state.users
            .filter((row) => matches(row.fullName, row.email, row.mobile))
            .map((row) => ({
              id: row.id,
              title: row.fullName,
              subtitle: `${roleLabel[row.role]} · ${row.email ?? row.mobile}`,
              meta: row.purokId ? purokName(state, row.purokId) : 'Barangay-wide',
              icon: row.role === 'admin' ? 'shield-outline' : row.role === 'bhw' ? 'medkit-outline' : 'person-outline',
              href: `/admin-users?q=${encodeURIComponent(row.fullName)}`,
              badgeLabel: userStatusLabel[row.status],
              status: row.status,
            }));

    const allGroups: ExploreGroup[] = [
      { value: 'reports', label: 'Reports', icon: 'document-text-outline', items: reports },
      { value: 'tasks', label: user.role === 'admin' ? 'Open tasks' : 'My tasks', icon: 'clipboard-outline', items: tasks },
      { value: 'sources', label: 'Water sources', icon: 'water-outline', items: sources },
      { value: 'stations', label: 'Refilling stations', icon: 'storefront-outline', items: stations },
      { value: 'advisories', label: 'Advisories', icon: 'megaphone-outline', items: advisories },
      { value: 'outages', label: 'Outages', icon: 'time-outline', items: outages },
      { value: 'people', label: 'People', icon: 'people-outline', items: people },
    ];
    return allGroups.filter((group) => group.items.length > 0 || category === group.value);
  }, [category, query, state, user]);

  const categories = useMemo(
    () =>
      [
        { value: 'all' as Category, label: 'All', icon: 'apps-outline' as const },
        { value: 'reports' as Category, label: 'Reports', icon: 'document-text-outline' as const },
        ...(user && user.role !== 'resident'
          ? [{ value: 'tasks' as Category, label: 'Tasks', icon: 'clipboard-outline' as const }]
          : []),
        { value: 'sources' as Category, label: 'Sources', icon: 'water-outline' as const },
        { value: 'stations' as Category, label: 'Stations', icon: 'storefront-outline' as const },
        { value: 'advisories' as Category, label: 'Advisories', icon: 'megaphone-outline' as const },
        { value: 'outages' as Category, label: 'Outages', icon: 'time-outline' as const },
        ...(user && user.role === 'admin'
          ? [{ value: 'people' as Category, label: 'People', icon: 'people-outline' as const }]
          : []),
      ],
    [user],
  );

  if (!user) return null;

  const total = groups.reduce((sum, group) => sum + group.items.length, 0);
  const isFiltered = query.trim().length > 0 || category !== 'all';
  const activeGroup = category === 'all' ? null : groups[0];
  const pageCount = activeGroup ? Math.max(1, Math.ceil(activeGroup.items.length / PAGE_SIZE)) : 1;
  const currentPage = Math.min(page, pageCount);
  const visibleItems = activeGroup
    ? activeGroup.items.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
    : [];

  const selectCategory = (next: Category) => {
    setCategory(next);
    setPage(1);
  };

  const renderItem = (item: ExploreItem) => (
    <Pressable
      key={`${item.href}-${item.id}`}
      onPress={() => router.push(item.href as never)}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.row,
        { borderTopColor: colors.lineSoft, opacity: pressed ? 0.72 : 1 },
      ]}
    >
      <View style={[styles.rowIcon, { backgroundColor: colors.waterSoft }]}>
        <Ionicons name={item.icon} size={17} color={colors.water} />
      </View>
      <View style={styles.rowText}>
        <View style={styles.rowTop}>
          <AppText variant="label" tone="ink" numberOfLines={1} style={styles.rowTitle}>
            {item.title}
          </AppText>
          {item.status ? (
            <StatusBadge label={item.badgeLabel} status={item.status} />
          ) : (
            <Badge label={item.badgeLabel} tone={item.tone ?? 'neutral'} />
          )}
        </View>
        <AppText variant="small" tone="muted" numberOfLines={2}>
          {item.subtitle}
        </AppText>
        <AppText variant="caption" tone="faint" numberOfLines={1}>
          {item.meta}
        </AppText>
      </View>
      <Ionicons name="chevron-forward" size={16} color={colors.faint} />
    </Pressable>
  );

  return (
    <Screen title={t('nav.explore')} subtitle="Search reports, water sources, stations, and updates." showNotifications>
      <SearchBar
        value={query}
        onChangeText={(value) => {
          setQuery(value);
          setPage(1);
        }}
        placeholder="Search by ticket, name, place, or keyword"
      />

      <View style={styles.chips}>
        {categories.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            icon={option.icon}
            active={category === option.value}
            onPress={() => selectCategory(option.value)}
          />
        ))}
      </View>

      {isFiltered ? (
        <AppText variant="caption" tone="muted">
          {total} {total === 1 ? 'result' : 'results'}
        </AppText>
      ) : null}

      {total === 0 ? (
        <Card>
          <EmptyState
            icon="search-outline"
            title="No matches found"
            body={
              query.trim()
                ? `Nothing matched “${query.trim()}”. Try a ticket number, source name, or another keyword.`
                : 'There is nothing to show in this category yet.'
            }
            actionLabel={isFiltered ? 'Clear filters' : undefined}
            onAction={() => {
              setQuery('');
              selectCategory('all');
            }}
          />
        </Card>
      ) : activeGroup ? (
        <View style={styles.group}>
          <Card style={styles.listCard} padded={false}>
            {visibleItems.map(renderItem)}
          </Card>
          <Pagination page={currentPage} pages={pageCount} onChange={setPage} />
        </View>
      ) : (
        <View style={styles.group}>
          {groups.map((group) => {
            const preview = group.items.slice(0, GROUP_LIMIT);
            if (!preview.length) return null;
            return (
              <View key={group.value} style={styles.group}>
                <SectionHeader
                  title={group.label}
                  subtitle={`${group.items.length} ${group.items.length === 1 ? 'match' : 'matches'}`}
                  action={group.items.length > GROUP_LIMIT ? 'View all' : undefined}
                  onAction={() => selectCategory(group.value)}
                />
                <Card style={styles.listCard} padded={false}>
                  {preview.map(renderItem)}
                </Card>
              </View>
            );
          })}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  group: { gap: 8 },
  listCard: { overflow: 'hidden' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 13,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  rowIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1, gap: 2 },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowTitle: { flex: 1 },
});
