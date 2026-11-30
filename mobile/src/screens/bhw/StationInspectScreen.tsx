import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Checklist } from '@/components/ui/Checklist';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { PhotoPicker } from '@/components/ui/PhotoPicker';
import { Screen } from '@/components/ui/Screen';
import { useToast } from '@/components/ui/Toast';
import { findPurok, findStation } from '@/data/selectors';
import { useApp } from '@/data/store';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { STATION_CHECKLIST, emptyChecklist, fullChecklist } from '@/utils/constants';

export function StationInspectScreen() {
  const { stationId } = useLocalSearchParams<{ stationId?: string }>();
  const { colors } = useTheme();
  const { t } = useI18n();
  const router = useRouter();
  const { showToast } = useToast();
  const { state, user, inspectStation } = useApp();
  const station = findStation(state, stationId ?? null);
  const [checklist, setChecklist] = useState<Record<string, boolean>>(() => emptyChecklist(STATION_CHECKLIST));
  const [note, setNote] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const result = useMemo(() => {
    const critical = ['permit', 'sourceSafe', 'storageClean', 'testCurrent'];
    const failedCritical = critical.some((key) => !checklist[key]);
    const allPassed = Object.values(checklist).every(Boolean);
    const passed = Object.values(checklist).filter(Boolean).length;
    const compliance = failedCritical ? 'non_compliant' : allPassed ? 'compliant' : 'for_improvement';
    return { compliance, status: failedCritical ? 'unsafe' : allPassed ? 'safe' : 'caution', passed, total: STATION_CHECKLIST.length };
  }, [checklist]);

  if (!station) {
    return (
      <Screen title={t('bhw.stationInspect')} back>
        <Card>
          <EmptyState icon="storefront-outline" title="Choose a station first" body="Open a refilling station from the registry, then tap Inspect." actionLabel="Open stations" onAction={() => router.replace('/stations')} />
        </Card>
      </Screen>
    );
  }

  if (user?.role === 'resident') {
    return (
      <Screen title={t('bhw.stationInspect')} back>
        <Card>
          <EmptyState icon="lock-closed-outline" title="Responder access only" body="Station inspections are completed by BHW or barangay admins." actionLabel="Back" onAction={() => router.back()} />
        </Card>
      </Screen>
    );
  }

  const purok = findPurok(state, station.purokId);

  const submit = async () => {
    try {
      setLoading(true);
      await inspectStation({ stationId: station.id, checklist, note, photoUri });
      showToast(t('bhw.inspectionSaved'), 'success');
      router.back();
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not save the inspection.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const passAll = () => {
    setChecklist(fullChecklist(STATION_CHECKLIST));
    setNote('All checklist items passed during routine inspection.');
  };

  return (
    <Screen title={t('bhw.stationInspect')} subtitle={`${station.name} · ${purok?.name ?? 'Purok'}`} back>
      <Card style={[styles.stationCard, { backgroundColor: colors.waterTint, borderColor: colors.line }]}>
        <View style={styles.stationTop}>
          <View style={styles.stationText}>
            <AppText variant="h3" tone="ink">
              {station.name}
            </AppText>
            <AppText variant="small" tone="muted">
              {station.operator} · {station.address}
            </AppText>
          </View>
          <Badge label={`Permit: ${station.permit}`} tone={station.permit === 'valid' ? 'safe' : 'caution'} />
        </View>
      </Card>

      <View style={styles.resultCard}>
        <View style={[styles.resultIcon, { backgroundColor: result.status === 'safe' ? colors.safeSoft : result.status === 'caution' ? colors.cautionSoft : colors.dangerSoft }]}>
          <Ionicons name={result.status === 'safe' ? 'checkmark-circle-outline' : result.status === 'caution' ? 'alert-circle-outline' : 'close-circle-outline'} size={26} color={result.status === 'safe' ? colors.safe : result.status === 'caution' ? colors.caution : colors.danger} />
        </View>
        <View style={styles.resultText}>
          <AppText variant="caption" tone="muted">
            Computed result
          </AppText>
          <AppText variant="h3" tone="ink">
            {result.compliance.replace(/_/g, ' ')}
          </AppText>
          <AppText variant="small" tone="muted">
            {result.passed}/{result.total} items passed. Critical items must all pass for compliance.
          </AppText>
        </View>
      </View>

      <View style={styles.field}>
        <View style={styles.checklistHead}>
          <AppText variant="label" tone="ink">
            {t('bhw.inspectionChecklist')}
          </AppText>
          <Button title="Pass all" size="sm" variant="ghost" fullWidth={false} onPress={passAll} />
        </View>
        <Checklist items={STATION_CHECKLIST} values={checklist} onChange={(key, value) => setChecklist((prev) => ({ ...prev, [key]: value }))} />
      </View>
      <Input label="Inspection note" value={note} onChangeText={setNote} placeholder="What did you find? What follow-up is needed?" multiline />
      <PhotoPicker value={photoUri} onChange={setPhotoUri} label="Inspection photo (optional)" />
      <Button title="Save inspection" onPress={submit} loading={loading} icon="checkmark-circle-outline" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  stationCard: { borderWidth: 1 },
  stationTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  stationText: { flex: 1, gap: 2 },
  resultCard: { flexDirection: 'row', alignItems: 'center', gap: 11, borderWidth: 1, borderColor: '#D9E2EC', borderRadius: 14, padding: 12 },
  resultIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  resultText: { flex: 1, gap: 1 },
  field: { gap: 8 },
  checklistHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
});
