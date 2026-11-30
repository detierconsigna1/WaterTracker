import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useToast } from '@/components/ui/Toast';
import { findPurok, findSource } from '@/data/selectors';
import { useApp } from '@/data/store';
import type { SourceStatus } from '@/data/types';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { sourceStatusLabel } from '@/utils/labels';

function previewStatus(
  ph: number,
  turbidity: number,
  chlorine: number,
  bacteria: 'negative' | 'positive' | 'inconclusive',
  settings: ReturnType<typeof useApp>['state']['settings'],
): { status: SourceStatus; issues: string[] } {
  if (bacteria === 'positive') return { status: 'unsafe', issues: ['Bacteria positive'] };
  const issues: string[] = [];
  if (ph < settings.phMin || ph > settings.phMax) issues.push(`pH outside ${settings.phMin}–${settings.phMax}`);
  if (turbidity > settings.turbidityMax) issues.push(`Turbidity above ${settings.turbidityMax} NTU`);
  if (chlorine < settings.chlorineMin || chlorine > settings.chlorineMax) issues.push(`Chlorine outside ${settings.chlorineMin}–${settings.chlorineMax} mg/L`);
  if (bacteria === 'inconclusive') issues.push('Bacteria result inconclusive');
  if (issues.length >= 2) return { status: 'unsafe', issues };
  if (issues.length === 1) return { status: 'caution', issues };
  return { status: 'safe', issues: [] };
}

export function SourceTestScreen() {
  const { sourceId } = useLocalSearchParams<{ sourceId?: string }>();
  const { colors } = useTheme();
  const { t } = useI18n();
  const router = useRouter();
  const { showToast } = useToast();
  const { state, user, logSourceTest, online } = useApp();
  const source = findSource(state, sourceId ?? null);
  const [ph, setPh] = useState('7.2');
  const [turbidity, setTurbidity] = useState('1.4');
  const [chlorine, setChlorine] = useState('0.5');
  const [temperature, setTemperature] = useState('27');
  const [bacteria, setBacteria] = useState<'negative' | 'positive' | 'inconclusive'>('negative');
  const [remarks, setRemarks] = useState('');
  const [loading, setLoading] = useState(false);

  const parsed = useMemo(
    () => ({ ph: Number(ph), turbidity: Number(turbidity), chlorine: Number(chlorine), temperature: Number(temperature) }),
    [chlorine, ph, temperature, turbidity],
  );
  const valid = Number.isFinite(parsed.ph) && Number.isFinite(parsed.turbidity) && Number.isFinite(parsed.chlorine) && Number.isFinite(parsed.temperature);
  const preview = valid ? previewStatus(parsed.ph, parsed.turbidity, parsed.chlorine, bacteria, state.settings) : null;

  if (user?.role === 'resident') {
    return (
      <Screen title={t('bhw.sourceTest')} back>
        <Card>
          <EmptyState
            icon="lock-closed-outline"
            title="Responder access only"
            body="Only BHW and admin accounts can log water quality tests."
            actionLabel="Open sources"
            onAction={() => router.replace('/sources')}
          />
        </Card>
      </Screen>
    );
  }

  if (!source) {
    return (
      <Screen title={t('bhw.sourceTest')} back>
        <Card>
          <EmptyState
            icon="flask-outline"
            title="Choose a source first"
            body="Open a water source from the registry, then tap Log a test."
            actionLabel="Open sources"
            onAction={() => router.replace('/sources')}
          />
        </Card>
      </Screen>
    );
  }

  const purok = findPurok(state, source.purokId);

  const submit = async () => {
    if (!valid) return showToast('Enter valid test numbers.', 'error');
    if (parsed.ph < 0 || parsed.ph > 14) return showToast('pH must be between 0 and 14.', 'error');
    if (parsed.turbidity < 0 || parsed.chlorine < 0) return showToast('Turbidity and chlorine cannot be negative.', 'error');
    try {
      setLoading(true);
      const test = await logSourceTest({
        sourceId: source.id,
        ph: parsed.ph,
        turbidity: parsed.turbidity,
        chlorine: parsed.chlorine,
        temperature: parsed.temperature,
        bacteria,
        remarks,
      });
      showToast(
        online
          ? `Test saved. Source is now ${sourceStatusLabel[test.status].toLowerCase()}.`
          : 'Test saved offline. It will sync when you reconnect.',
        'success',
      );
      router.back();
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not save the test.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const useSample = () => {
    setPh('7.2');
    setTurbidity('1.4');
    setChlorine('0.5');
    setTemperature('27');
    setBacteria('negative');
    setRemarks('Routine monthly monitoring. Clear, no odor.');
  };

  return (
    <Screen title={t('bhw.sourceTest')} subtitle={`${source.name} · ${purok?.name ?? 'Purok'}`} back>
      <Card style={[styles.sourceCard, { backgroundColor: colors.waterTint, borderColor: colors.line }]}>
        <View style={styles.sourceTop}>
          <View style={styles.sourceText}>
            <AppText variant="caption" tone="water">
              {source.code}
            </AppText>
            <AppText variant="h3" tone="ink">
              {source.name}
            </AppText>
            <AppText variant="small" tone="muted">
              Current status: {sourceStatusLabel[source.status]} · {source.location}
            </AppText>
          </View>
          <StatusBadge label={sourceStatusLabel[source.status]} status={source.status} />
        </View>
      </Card>

      <View style={styles.row}>
        <View style={styles.half}>
          <Input label="pH" value={ph} onChangeText={setPh} keyboardType="decimal-pad" placeholder="7.2" />
        </View>
        <View style={styles.half}>
          <Input label="Turbidity (NTU)" value={turbidity} onChangeText={setTurbidity} keyboardType="decimal-pad" placeholder="1.4" />
        </View>
      </View>
      <View style={styles.row}>
        <View style={styles.half}>
          <Input label="Chlorine (mg/L)" value={chlorine} onChangeText={setChlorine} keyboardType="decimal-pad" placeholder="0.5" />
        </View>
        <View style={styles.half}>
          <Input label="Temperature (°C)" value={temperature} onChangeText={setTemperature} keyboardType="decimal-pad" placeholder="27" />
        </View>
      </View>
      <View style={styles.field}>
        <AppText variant="label" tone="ink">
          Bacteria result
        </AppText>
        <View style={styles.chips}>
          {(['negative', 'inconclusive', 'positive'] as const).map((value) => (
            <Chip
              key={value}
              label={value === 'negative' ? 'Negative' : value === 'inconclusive' ? 'Inconclusive' : 'Positive'}
              active={bacteria === value}
              tone={value === 'positive' ? 'danger' : value === 'inconclusive' ? 'caution' : 'safe'}
              onPress={() => setBacteria(value)}
            />
          ))}
        </View>
      </View>
      <Input label="Remarks" value={remarks} onChangeText={setRemarks} placeholder="Observations, weather, or follow-up needed" multiline />

      {preview ? (
        <Card style={[styles.preview, { borderColor: preview.status === 'unsafe' ? colors.danger : preview.status === 'caution' ? colors.caution : colors.safe }]}>
          <View style={styles.previewTop}>
            <View style={styles.previewTitle}>
              <AppText variant="caption" tone="muted">
                Computed status
              </AppText>
              <AppText variant="h3" tone="ink">
                {sourceStatusLabel[preview.status]}
              </AppText>
            </View>
            <StatusBadge label={sourceStatusLabel[preview.status]} status={preview.status} />
          </View>
          <AppText variant="small" tone="muted">
            {preview.issues.length ? preview.issues.join(' · ') : `Within configured thresholds (pH ${state.settings.phMin}–${state.settings.phMax}, turbidity ≤ ${state.settings.turbidityMax} NTU).`}
          </AppText>
        </Card>
      ) : null}

      <Button title="Use sample values" variant="ghost" size="sm" icon="flask-outline" onPress={useSample} />
      <Button title={t('bhw.logTest')} onPress={submit} loading={loading} icon="checkmark-circle-outline" />
      <View style={styles.footer}>
        <Badge label={online ? 'Online' : 'Offline'} tone={online ? 'safe' : 'caution'} />
        <AppText variant="caption" tone="muted">
          {online ? 'Result updates the source immediately.' : 'Saved to the offline queue.'}
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sourceCard: { borderWidth: 1 },
  sourceTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  sourceText: { flex: 1, gap: 2 },
  row: { flexDirection: 'row', gap: 9 },
  half: { flex: 1 },
  field: { gap: 7 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  preview: { gap: 7 },
  previewTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  previewTitle: { flex: 1, gap: 1 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
});
