import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { FormModal } from '@/components/ui/FormModal';
import { Screen } from '@/components/ui/Screen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useToast } from '@/components/ui/Toast';
import { findPurok, findSource, healthCasesForPurok, healthRiskForPurok } from '@/data/selectors';
import { useApp } from '@/data/store';
import type { HealthCase } from '@/data/types';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { AGE_GROUPS, HEALTH_ILLNESSES, SEX_OPTIONS } from '@/utils/constants';
import { timeAgo } from '@/utils/format';
import { titleCase } from '@/utils/labels';

export function HealthScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const { state, user, addHealthCase } = useApp();
  const { showToast } = useToast();
  const [logOpen, setLogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [purokId, setPurokId] = useState(user?.purokId ?? state.puroks[0]?.id ?? '');
  const [illness, setIllness] = useState<HealthCase['illness']>('diarrhea');
  const [ageGroup, setAgeGroup] = useState<HealthCase['ageGroup']>('18_59');
  const [sex, setSex] = useState<HealthCase['sex']>('unknown');
  const [sourceId, setSourceId] = useState<string | null>(null);
  const isResponder = user?.role === 'bhw' || user?.role === 'admin';
  const ownPurokId = user?.purokId ?? null;
  const ownRisk = ownPurokId ? healthRiskForPurok(state, ownPurokId) : { level: 'low' as const, count: 0, label: 'Low' };
  const ownCases = useMemo(
    () => (ownPurokId ? healthCasesForPurok(state, ownPurokId) : []),
    [ownPurokId, state],
  );

  const rows = useMemo(() => {
    return state.health
      .filter((row) => (user?.role === 'bhw' && user.purokId ? row.purokId === user.purokId : true))
      .sort((a, b) => new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime());
  }, [state.health, user]);

  const illnessCounts = useMemo(() => {
    return HEALTH_ILLNESSES.map((option) => ({
      ...option,
      count: ownCases.filter((row) => row.illness === option.value).length,
    }));
  }, [ownCases]);

  const save = async () => {
    if (!purokId) return showToast('Choose a purok.', 'error');
    try {
      setSaving(true);
      await addHealthCase({ purokId, illness, ageGroup, sex, suspectedSourceId: sourceId });
      setLogOpen(false);
      showToast('Health case saved.', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not log the case.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const sources = state.sources.filter((source) => source.purokId === purokId && source.active);

  return (
    <Screen
      title={t('resident.health')}
      subtitle="Water-related illness trends and prevention."
      back
      right={
        isResponder ? (
          <Button title="Log case" size="sm" fullWidth={false} icon="add" onPress={() => setLogOpen(true)} />
        ) : undefined
      }
    >
      <Card style={styles.hero}>
        <View style={styles.heroTop}>
          <View style={styles.heroText}>
            <AppText variant="caption" tone="water">
              {findPurok(state, ownPurokId)?.name ?? 'Your purok'}
            </AppText>
            <AppText variant="h2" tone="ink">
              {ownRisk.label} health risk
            </AppText>
            <AppText variant="small" tone="muted">
              {ownRisk.count} case{ownRisk.count === 1 ? '' : 's'} in the last 14 days. Water-related illness is tracked at purok level.
            </AppText>
          </View>
          <View style={[styles.riskIcon, { backgroundColor: ownRisk.level === 'high' ? colors.dangerSoft : ownRisk.level === 'watch' ? colors.cautionSoft : colors.safeSoft }]}>
            <Ionicons name={ownRisk.level === 'high' ? 'warning-outline' : ownRisk.level === 'watch' ? 'alert-circle-outline' : 'checkmark-circle-outline'} size={26} color={ownRisk.level === 'high' ? colors.danger : ownRisk.level === 'watch' ? colors.caution : colors.safe} />
          </View>
        </View>
        <View style={styles.illnessGrid}>
          {illnessCounts.map((item) => (
            <View key={item.value} style={[styles.illnessTile, { backgroundColor: item.count ? colors.cautionSoft : colors.lineSoft }]}>
              <AppText variant="h3" tone={item.count ? 'caution' : 'ink'}>{item.count}</AppText>
              <AppText variant="caption" tone="muted" style={styles.center}>{item.label}</AppText>
            </View>
          ))}
        </View>
      </Card>

      <Card style={[styles.tips, { backgroundColor: colors.waterTint, borderColor: colors.line }]}>
        <AppText variant="h3" tone="ink">Prevention reminders</AppText>
        {[
          'Boil water for at least 1 minute when a boil-water advisory is active.',
          'Wash hands with soap after using the toilet and before preparing food.',
          'Keep water containers covered and clean; do not dip hands into stored water.',
          'Report diarrhea clusters or unusual symptoms to your BHW immediately.',
        ].map((tip) => (
          <View key={tip} style={styles.tipRow}>
            <Ionicons name="checkmark-circle-outline" size={17} color={colors.safe} />
            <AppText variant="small" tone="muted" style={styles.tipText}>{tip}</AppText>
          </View>
        ))}
      </Card>

      {isResponder ? (
        <>
          <SectionHeader title="Recent cases" subtitle={user?.role === 'admin' ? 'All puroks, newest first.' : 'Your purok, newest first.'} />
          {rows.length ? (
            <View style={styles.list}>
              {rows.slice(0, 30).map((row) => {
                const purok = findPurok(state, row.purokId);
                const source = findSource(state, row.suspectedSourceId);
                return (
                  <Card key={row.id} style={styles.caseCard}>
                    <View style={styles.caseTop}>
                      <View style={styles.caseTitle}>
                        <AppText variant="label" tone="ink">{titleCase(row.illness)}</AppText>
                        <AppText variant="caption" tone="muted">{purok?.name ?? 'Purok'} · {timeAgo(row.reportedAt)}</AppText>
                      </View>
                      <Badge label={titleCase(row.ageGroup)} tone="neutral" />
                    </View>
                    <View style={styles.caseMeta}>
                      <Badge label={titleCase(row.sex)} tone="neutral" />
                      <AppText variant="caption" tone="muted">
                        {source ? `Suspected source: ${source.name}` : 'No suspected source'}
                      </AppText>
                    </View>
                  </Card>
                );
              })}
            </View>
          ) : (
            <Card>
              <EmptyState icon="medkit-outline" title="No cases logged" body="New water-related illness cases will appear here." actionLabel="Log case" onAction={() => setLogOpen(true)} />
            </Card>
          )}
        </>
      ) : (
        <Card style={styles.privacy}>
          <Ionicons name="lock-closed-outline" size={19} color={colors.muted} />
          <AppText variant="small" tone="muted" style={styles.privacyText}>
            Individual health cases are private. Residents see purok-level trends only. BHW and barangay admins manage case records.
          </AppText>
        </Card>
      )}

      <FormModal
        visible={logOpen}
        title="Log a health case"
        subtitle="Record a suspected water-related illness. Do not include names."
        submitLabel="Save case"
        loading={saving}
        onSubmit={save}
        onClose={() => setLogOpen(false)}
      >
        <View style={styles.field}>
          <AppText variant="label" tone="ink">Purok</AppText>
          <View style={styles.chips}>
            {state.puroks.map((purok) => (
              <Chip key={purok.id} label={`${purok.code} · ${purok.name}`} active={purokId === purok.id} onPress={() => { setPurokId(purok.id); setSourceId(null); }} />
            ))}
          </View>
        </View>
        <View style={styles.field}>
          <AppText variant="label" tone="ink">Illness</AppText>
          <View style={styles.chips}>
            {HEALTH_ILLNESSES.map((option) => (
              <Chip key={option.value} label={option.label} active={illness === option.value} onPress={() => setIllness(option.value)} />
            ))}
          </View>
        </View>
        <View style={styles.field}>
          <AppText variant="label" tone="ink">Age group</AppText>
          <View style={styles.chips}>
            {AGE_GROUPS.map((option) => (
              <Chip key={option.value} label={option.label} active={ageGroup === option.value} onPress={() => setAgeGroup(option.value)} />
            ))}
          </View>
        </View>
        <View style={styles.field}>
          <AppText variant="label" tone="ink">Sex</AppText>
          <View style={styles.chips}>
            {SEX_OPTIONS.map((option) => (
              <Chip key={option.value} label={option.label} active={sex === option.value} onPress={() => setSex(option.value)} />
            ))}
          </View>
        </View>
        <View style={styles.field}>
          <AppText variant="label" tone="ink">Suspected water source</AppText>
          <View style={styles.chips}>
            <Chip label="None" active={sourceId === null} onPress={() => setSourceId(null)} />
            {sources.map((source) => (
              <Chip key={source.id} label={source.name} active={sourceId === source.id} onPress={() => setSourceId(source.id)} />
            ))}
          </View>
        </View>
      </FormModal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { gap: 12 },
  heroTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  heroText: { flex: 1, gap: 2 },
  riskIcon: { width: 50, height: 50, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  illnessGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  illnessTile: { flexBasis: '18%', flexGrow: 1, borderRadius: 10, padding: 8, alignItems: 'center', gap: 1, minWidth: 58 },
  center: { textAlign: 'center', fontSize: 9, lineHeight: 12 },
  tips: { borderWidth: 1, gap: 8 },
  tipRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 7 },
  tipText: { flex: 1 },
  list: { gap: 8 },
  caseCard: { gap: 7 },
  caseTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  caseTitle: { flex: 1, gap: 1 },
  caseMeta: { flexDirection: 'row', alignItems: 'center', gap: 7, flexWrap: 'wrap' },
  privacy: { flexDirection: 'row', gap: 9, alignItems: 'flex-start' },
  privacyText: { flex: 1 },
  field: { gap: 7 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
});
