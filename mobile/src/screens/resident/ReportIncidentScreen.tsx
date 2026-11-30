import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { InfoRow } from '@/components/ui/InfoRow';
import { Input } from '@/components/ui/Input';
import { LocationPicker, type PickedLocation } from '@/components/ui/LocationPicker';
import { PhotoPicker } from '@/components/ui/PhotoPicker';
import { Screen } from '@/components/ui/Screen';
import { useToast } from '@/components/ui/Toast';
import { findPurok } from '@/data/selectors';
import { useApp } from '@/data/store';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';

type Step = 'form' | 'review';

export function ReportIncidentScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const router = useRouter();
  const { showToast } = useToast();
  const { state, user, submitIncident, online } = useApp();
  const [step, setStep] = useState<Step>('form');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [landmark, setLandmark] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [gps, setGps] = useState<PickedLocation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user) return null;
  const purok = findPurok(state, user.purokId);

  const validate = (): string | null => {
    if (!user.purokId) return 'Your account has no purok assigned.';
    if (title.trim().length < 5) return 'Add a short title for the issue.';
    if (description.trim().length < 12) return 'Describe what happened in a little more detail.';
    if (landmark.trim().length < 3) return 'Add a nearby landmark.';
    return null;
  };

  const goToReview = () => {
    const message = validate();
    if (message) {
      setError(message);
      showToast(message, 'error');
      return;
    }
    setError(null);
    setStep('review');
  };

  const submit = async () => {
    if (step !== 'review') return;
    setError(null);
    const message = validate();
    if (message) {
      setError(message);
      setStep('form');
      return;
    }

    try {
      setLoading(true);
      const incident = await submitIncident({
        title,
        description: gps ? `${description.trim()}\n\nGPS: ${gps.label}` : description,
        location: landmark,
        purokId: user.purokId as string,
        photoUri,
      });
      showToast(online ? 'Report submitted.' : t('report.offlineSaved'), 'success');
      setTitle('');
      setDescription('');
      setLandmark('');
      setPhotoUri(null);
      setGps(null);
      setStep('form');
      router.replace(`/report-success?id=${incident.id}`);
    } catch (nextError) {
      const nextMessage = nextError instanceof Error ? nextError.message : 'Could not submit the report.';
      setError(nextMessage);
      showToast(nextMessage, 'error');
    } finally {
      setLoading(false);
    }
  };

  if (step === 'review') {
    return (
      <Screen
        key="review"
        title="Review your report"
        subtitle="Check the details, photo, and location before you submit."
        showNotifications={false}
      >
        <Card style={styles.reviewCard} padded={false}>
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={styles.reviewPhoto} resizeMode="cover" accessibilityLabel="Report photo" />
          ) : null}
          <View style={styles.reviewBody}>
            <View style={styles.reviewBadgeRow}>
              <Badge label={purok?.name ?? 'Your purok'} tone="water" icon="location-outline" />
              <Badge label={online ? 'Online' : 'Offline'} tone={online ? 'safe' : 'caution'} />
            </View>
            <AppText variant="h3" tone="ink">
              {title.trim()}
            </AppText>
            <AppText variant="small" tone="muted">
              {description.trim()}
            </AppText>
            {!photoUri ? (
              <View style={[styles.noPhoto, { backgroundColor: colors.waterTint, borderColor: colors.line }]}>
                <Ionicons name="image-outline" size={16} color={colors.water} />
                <AppText variant="caption" tone="muted">
                  No photo attached
                </AppText>
              </View>
            ) : null}
          </View>
        </Card>

        <Card style={styles.detailCard}>
          <InfoRow label="Landmark" value={landmark.trim()} icon="location-outline" />
          <InfoRow label="GPS location" value={gps ? gps.label : 'Not tagged'} icon="navigate-outline" />
          <InfoRow label="Purok" value={purok?.name ?? 'Unassigned'} icon="map-outline" />
          <InfoRow label="Reported by" value={user.fullName} icon="person-outline" last />
        </Card>

        <View style={[styles.alert, { backgroundColor: colors.waterTint }]}>
          <Ionicons name="information-circle-outline" size={16} color={colors.water} />
          <AppText variant="small" tone="muted" style={styles.alertText}>
            {online
              ? 'Confirming sends this report to barangay staff and generates a ticket number.'
              : 'You are offline. The report is saved on this device and syncs when you reconnect.'}
          </AppText>
        </View>

        {error ? (
          <View style={[styles.alert, { backgroundColor: colors.dangerSoft }]}>
            <Ionicons name="alert-circle-outline" size={16} color={colors.danger} />
            <AppText variant="small" tone="danger" style={styles.alertText}>
              {error}
            </AppText>
          </View>
        ) : null}

        <Button
          title="Confirm & submit report"
          onPress={submit}
          loading={loading}
          icon="checkmark-circle-outline"
        />
        <Button
          title="Edit details"
          variant="outline"
          icon="create-outline"
          onPress={() => {
            setError(null);
            setStep('form');
          }}
          disabled={loading}
        />
      </Screen>
    );
  }

  return (
    <Screen
      title={t('report.newReport')}
      subtitle="Send a photo, landmark, and details to barangay responders."
      showNotifications={false}
    >
      <Card style={[styles.infoCard, { backgroundColor: colors.waterTint, borderColor: colors.line }]}>
        <View style={styles.infoRow}>
          <View style={[styles.infoIcon, { backgroundColor: colors.waterSoft }]}>
            <Ionicons name="location-outline" size={18} color={colors.water} />
          </View>
          <View style={styles.infoText}>
            <AppText variant="label" tone="ink">
              {purok?.name ?? 'Your purok'}
            </AppText>
            <AppText variant="small" tone="muted">
              {user.householdId ?? 'Household'} · Reports are visible to barangay staff.
            </AppText>
          </View>
        </View>
      </Card>

      <Input
        label={t('resident.title')}
        value={title}
        onChangeText={setTitle}
        placeholder="e.g. Broken pipe near the barangay hall"
        icon="create-outline"
        maxLength={90}
        required
      />
      <Input
        label={t('resident.description')}
        value={description}
        onChangeText={setDescription}
        placeholder="What did you see, smell, or experience? Include how long it has been happening."
        multiline
        maxLength={600}
        required
      />
      <Input
        label={t('resident.landmark')}
        value={landmark}
        onChangeText={setLandmark}
        placeholder="Enter a nearby landmark or recognizable place"
        icon="location-outline"
        required
      />
      <LocationPicker value={gps} onChange={setGps} />
      <PhotoPicker value={photoUri} onChange={setPhotoUri} label={t('report.photo')} />
      <View style={[styles.alert, { backgroundColor: colors.waterTint }]}>
        <Ionicons name="information-circle-outline" size={16} color={colors.water} />
        <AppText variant="small" tone="muted" style={styles.alertText}>
          Your report gets a ticket number so you can track updates. Offline reports are saved on this device and sync later.
        </AppText>
      </View>
      {error ? (
        <View style={[styles.alert, { backgroundColor: colors.dangerSoft }]}>
          <Ionicons name="alert-circle-outline" size={16} color={colors.danger} />
          <AppText variant="small" tone="danger" style={styles.alertText}>
            {error}
          </AppText>
        </View>
      ) : null}
      <Button title="Review report" onPress={goToReview} icon="arrow-forward-outline" />
      <AppText variant="caption" tone="muted" style={styles.stepHint}>
        Next: review the details and confirm submission.
      </AppText>
      <View style={styles.footerRow}>
        <Badge label={online ? 'Online' : 'Offline'} tone={online ? 'safe' : 'caution'} />
        <AppText variant="caption" tone="muted">
          {online ? 'Submitted reports sync immediately.' : 'Saved to the offline queue.'}
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  infoCard: { borderWidth: 1 },
  infoRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  infoIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  infoText: { flex: 1, gap: 1 },
  alert: { flexDirection: 'row', gap: 7, alignItems: 'flex-start', borderRadius: 10, padding: 10 },
  alertText: { flex: 1 },
  footerRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  stepHint: { textAlign: 'center' },
  reviewCard: { overflow: 'hidden' },
  reviewPhoto: { width: '100%', height: 200 },
  reviewBody: { padding: 16, gap: 8 },
  reviewBadgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  noPhoto: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  detailCard: { gap: 0 },
});
