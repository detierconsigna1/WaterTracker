import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Screen } from '@/components/ui/Screen';
import { SearchBar } from '@/components/ui/SearchBar';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { findPurok, findUser, latestSanitationForPurok, sanitationScoreForPurok } from '@/data/selectors';
import { useApp } from '@/data/store';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { formatDate, timeAgo } from '@/utils/format';

export function SanitationScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const router = useRouter();
  const { state, user } = useApp();
  const [search, setSearch] = useState('');
  const [purokFilter, setPurokFilter] = useState<string>('all');
  const isResponder = user?.role === 'bhw' || user?.role === 'admin';
  const ownPurokId = user?.purokId ?? null;
  const ownScore = ownPurokId ? sanitationScoreForPurok(state, ownPurokId) : 0;
  const ownLatest = ownPurokId ? latestSanitationForPurok(state, ownPurokId) : undefined;

  const records = useMemo(() => {
    const query = search.trim().toLowerCase();
    return state.sanitation
      .filter((record) => (user?.role === 'bhw' && user.purokId ? record.purokId === user.purokId : true))
      .filter((record) => (purokFilter === 'all' ? true : record.purokId === purokFilter))
      .filter(
        (record) =>
          !query ||
          (record.householdCode ?? '').toLowerCase().includes(query) ||
          record.notes.toLowerCase().includes(query),
      )
      .sort((a, b) => new Date(b.inspectedAt).getTime() - new Date(a.inspectedAt).getTime());
  }, [purokFilter, search, state.sanitation, user]);

  return (
    <Screen
      title={t('resident.sanitation')}
      subtitle="Household sanitation checks and purok scores."
      back
      right={
        isResponder ? (
          <Button title="Survey" size="sm" fullWidth={false} icon="add" onPress={() => router.push('/sanitation-survey')} />
        ) : undefined
      }
    >
      {ownPurokId ? (
        <Card style={styles.hero}>
          <View style={styles.heroTop}>
            <View style={styles.heroText}>
              <AppText variant="caption" tone="water">
                {findPurok(state, ownPurokId)?.name ?? 'Your purok'}
              </AppText>
              <AppText variant="h2" tone="ink">
                {ownScore ? `${ownScore}/100` : 'No survey yet'}
              </AppText>
              <AppText variant="small" tone="muted">
                {ownLatest ? `Latest survey ${timeAgo(ownLatest.inspectedAt)}` : 'A BHW will complete a household survey soon.'}
              </AppText>
            </View>
            <Badge label={ownScore >= 80 ? 'Good' : ownScore >= 60 ? 'Watch' : 'Needs action'} tone={ownScore >= 80 ? 'safe' : ownScore >= 60 ? 'caution' : 'danger'} />
          </View>
          <ProgressBar value={ownScore} tone={ownScore >= 80 ? 'safe' : ownScore >= 60 ? 'caution' : 'danger'} />
          {ownLatest ? (
            <View style={styles.heroMeta}>
              <View style={styles.metaItem}>
                <AppText variant="caption" tone="muted">Toilet</AppText>
                <AppText variant="small" tone="ink">{ownLatest.toilet}</AppText>
              </View>
              <View style={styles.metaItem}>
                <AppText variant="caption" tone="muted">Septic</AppText>
                <AppText variant="small" tone="ink">{ownLatest.septic}</AppText>
              </View>
              <View style={styles.metaItem}>
                <AppText variant="caption" tone="muted">Checklist</AppText>
                <AppText variant="small" tone="ink">{Object.values(ownLatest.checklist).filter(Boolean).length}/{Object.keys(ownLatest.checklist).length} passed</AppText>
              </View>
            </View>
          ) : null}
        </Card>
      ) : null}

      <SectionHeader title="Purok sanitation scores" subtitle="Latest household survey per purok." />
      <Card style={styles.purokList}>
        {state.puroks.map((purok, index) => {
          const score = sanitationScoreForPurok(state, purok.id);
          return (
            <View key={purok.id} style={[styles.purokRow, index < state.puroks.length - 1 && { borderBottomColor: colors.lineSoft, borderBottomWidth: 1 }]}>
              <View style={styles.purokRowTop}>
                <AppText variant="label" tone="ink">{purok.name}</AppText>
                <AppText variant="small" tone={score >= 80 ? 'safe' : score >= 60 ? 'caution' : 'danger'}>
                  {score ? `${score}/100` : 'No data'}
                </AppText>
              </View>
              <ProgressBar value={score} tone={score >= 80 ? 'safe' : score >= 60 ? 'caution' : 'danger'} height={6} />
            </View>
          );
        })}
      </Card>

      {isResponder ? (
        <>
          <SectionHeader title="Household surveys" subtitle={`${records.length} record${records.length === 1 ? '' : 's'}`} />
          <SearchBar value={search} onChangeText={setSearch} placeholder="Search household code or notes" />
          {user?.role === 'admin' ? (
            <View style={styles.filters}>
              <Chip label="All puroks" active={purokFilter === 'all'} onPress={() => setPurokFilter('all')} />
              {state.puroks.map((purok) => (
                <Chip key={purok.id} label={purok.code} active={purokFilter === purok.id} onPress={() => setPurokFilter(purok.id)} />
              ))}
            </View>
          ) : null}
          {records.length ? (
            <View style={styles.list}>
              {records.slice(0, 30).map((record) => {
                const purok = findPurok(state, record.purokId);
                const inspector = findUser(state, record.inspectedBy);
                const passed = Object.values(record.checklist).filter(Boolean).length;
                const total = Object.keys(record.checklist).length;
                return (
                  <Card key={record.id} style={styles.recordCard}>
                    <View style={styles.recordTop}>
                      <View style={styles.recordTitle}>
                        <AppText variant="label" tone="ink">{record.householdCode ?? 'Household'}</AppText>
                        <AppText variant="caption" tone="muted">{purok?.name ?? 'Purok'} · {formatDate(record.inspectedAt)}</AppText>
                      </View>
                      <Badge label={`${record.score}/100`} tone={record.score >= 80 ? 'safe' : record.score >= 60 ? 'caution' : 'danger'} />
                    </View>
                    <View style={styles.recordMeta}>
                      <AppText variant="caption" tone="muted">{record.toilet} · {record.septic} · {passed}/{total} checks</AppText>
                      <AppText variant="caption" tone="muted">{inspector?.fullName ?? 'Inspector'}</AppText>
                    </View>
                    {record.notes ? (
                      <AppText variant="small" tone="muted" numberOfLines={2}>{record.notes}</AppText>
                    ) : null}
                  </Card>
                );
              })}
            </View>
          ) : (
            <Card>
              <EmptyState icon="home-outline" title="No surveys match" body="Complete a household sanitation survey to start the record." actionLabel="New survey" onAction={() => router.push('/sanitation-survey')} />
            </Card>
          )}
        </>
      ) : (
        <Card style={[styles.privacy, { backgroundColor: colors.waterTint, borderColor: colors.line }]}>
          <Ionicons name="shield-checkmark-outline" size={20} color={colors.water} />
          <AppText variant="small" tone="muted" style={styles.privacyText}>
            Residents see purok-level sanitation scores. Household-level survey details are visible only to BHW and barangay admins.
          </AppText>
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { gap: 11 },
  heroTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  heroText: { flex: 1, gap: 2 },
  heroMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  metaItem: { flexBasis: '30%', flexGrow: 1, gap: 1 },
  purokList: { gap: 11 },
  purokRow: { gap: 5, paddingBottom: 9 },
  purokRowTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  list: { gap: 8 },
  recordCard: { gap: 6 },
  recordTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  recordTitle: { flex: 1, gap: 1 },
  recordMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' },
  privacy: { flexDirection: 'row', gap: 9, alignItems: 'flex-start', borderWidth: 1 },
  privacyText: { flex: 1 },
});
