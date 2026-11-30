import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Checklist } from '@/components/ui/Checklist';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { PhotoPicker } from '@/components/ui/PhotoPicker';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Screen } from '@/components/ui/Screen';
import { useToast } from '@/components/ui/Toast';
import { findPurok } from '@/data/selectors';
import { useApp } from '@/data/store';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { SANITATION_CHECKLIST, emptyChecklist, fullChecklist } from '@/utils/constants';

const TOILET_OPTIONS = ['Functional', 'Shared', 'No toilet'];
const SEPTIC_OPTIONS = ['Septic tank', 'Pit latrine', 'No septic'];

export function SanitationSurveyScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const router = useRouter();
  const { showToast } = useToast();
  const { state, user, submitSanitation } = useApp();
  const [purokId, setPurokId] = useState(user?.purokId ?? state.puroks[0]?.id ?? '');
  const [householdCode, setHouseholdCode] = useState('');
  const [toilet, setToilet] = useState('Functional');
  const [septic, setSeptic] = useState('Septic tank');
  const [checklist, setChecklist] = useState<Record<string, boolean>>(() => emptyChecklist(SANITATION_CHECKLIST));
  const [notes, setNotes] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const score = useMemo(() => {
    const passed = Object.values(checklist).filter(Boolean).length;
    return Math.round((passed / SANITATION_CHECKLIST.length) * 100);
  }, [checklist]);

  if (user?.role === 'resident') {
    return (
      <Screen title={t('bhw.sanitationSurvey')} back>
        <Card>
          <EmptyState icon="lock-closed-outline" title="Responder access only" body="Sanitation surveys are completed by BHW or barangay admins." actionLabel="Back" onAction={() => router.back()} />
        </Card>
      </Screen>
    );
  }

  const purok = findPurok(state, purokId);

  const submit = async () => {
    if (!purokId) return showToast('Choose a purok.', 'error');
    try {
      setLoading(true);
      await submitSanitation({ purokId, householdCode, toilet, septic, checklist, notes, photoUri });
      showToast(t('bhw.surveySaved'), 'success');
      router.back();
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not save the survey.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const passAll = () => {
    setChecklist(fullChecklist(SANITATION_CHECKLIST));
    setNotes('All sanitation checklist items passed.');
  };

  return (
    <Screen title={t('bhw.sanitationSurvey')} subtitle="Record a household sanitation check." back>
      <Card style={[styles.scoreCard, { backgroundColor: colors.waterTint, borderColor: colors.line }]}>
        <View style={styles.scoreTop}>
          <View style={styles.scoreText}>
            <AppText variant="caption" tone="muted">
              Computed score
            </AppText>
            <AppText variant="h1" tone="ink">
              {score}
            </AppText>
            <AppText variant="small" tone="muted">
              {purok?.name ?? 'Purok'} · {Object.values(checklist).filter(Boolean).length}/{SANITATION_CHECKLIST.length} items passed
            </AppText>
          </View>
          <Badge label={score >= 80 ? 'Good' : score >= 60 ? 'Watch' : 'Needs action'} tone={score >= 80 ? 'safe' : score >= 60 ? 'caution' : 'danger'} />
        </View>
        <ProgressBar value={score} tone={score >= 80 ? 'safe' : score >= 60 ? 'caution' : 'danger'} />
      </Card>

      <View style={styles.field}>
        <AppText variant="label" tone="ink">
          Purok
        </AppText>
        <View style={styles.chips}>
          {state.puroks.map((row) => (
            <Chip key={row.id} label={`${row.code} · ${row.name}`} active={purokId === row.id} onPress={() => setPurokId(row.id)} />
          ))}
        </View>
      </View>
      <Input label={t('sanitation.household')} value={householdCode} onChangeText={setHouseholdCode} placeholder="e.g. HH-P1-024" icon="home-outline" />
      <View style={styles.field}>
        <AppText variant="label" tone="ink">
          {t('sanitation.toilet')}
        </AppText>
        <View style={styles.chips}>
          {TOILET_OPTIONS.map((option) => (
            <Chip key={option} label={option} active={toilet === option} onPress={() => setToilet(option)} />
          ))}
        </View>
      </View>
      <View style={styles.field}>
        <AppText variant="label" tone="ink">
          {t('sanitation.septic')}
        </AppText>
        <View style={styles.chips}>
          {SEPTIC_OPTIONS.map((option) => (
            <Chip key={option} label={option} active={septic === option} onPress={() => setSeptic(option)} />
          ))}
        </View>
      </View>
      <View style={styles.field}>
        <View style={styles.checklistHead}>
          <AppText variant="label" tone="ink">
            {t('sanitation.checklist')}
          </AppText>
          <Button title="Pass all" size="sm" variant="ghost" fullWidth={false} onPress={passAll} />
        </View>
        <Checklist items={SANITATION_CHECKLIST} values={checklist} onChange={(key, value) => setChecklist((prev) => ({ ...prev, [key]: value }))} />
      </View>
      <Input label={t('sanitation.notes')} value={notes} onChangeText={setNotes} placeholder="Follow-up needed, household contact, or observations" multiline />
      <PhotoPicker value={photoUri} onChange={setPhotoUri} label="Survey photo (optional)" />
      <View style={[styles.note, { backgroundColor: colors.waterTint }]}>
        <Ionicons name="information-circle-outline" size={16} color={colors.water} />
        <AppText variant="small" tone="muted" style={styles.noteText}>
          Individual household records are visible to BHW and admins. Residents see only purok-level scores.
        </AppText>
      </View>
      <Button title="Save survey" onPress={submit} loading={loading} icon="checkmark-circle-outline" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  scoreCard: { borderWidth: 1, gap: 10 },
  scoreTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  scoreText: { flex: 1, gap: 1 },
  field: { gap: 7 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  checklistHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  note: { flexDirection: 'row', gap: 7, alignItems: 'flex-start', borderRadius: 10, padding: 10 },
  noteText: { flex: 1 },
});
