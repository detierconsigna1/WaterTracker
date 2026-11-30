import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { PhotoPicker } from '@/components/ui/PhotoPicker';
import { Screen } from '@/components/ui/Screen';
import { useToast } from '@/components/ui/Toast';
import { findPurok, todayRatingForUser } from '@/data/selectors';
import { useApp } from '@/data/store';
import type { RatingLevel } from '@/data/types';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { RATING_OPTIONS } from '@/utils/constants';
import { ratingLabel } from '@/utils/labels';

export function RateWaterScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const router = useRouter();
  const { showToast } = useToast();
  const { state, user, rateWater, online } = useApp();
  const existing = user ? todayRatingForUser(state, user.id) : undefined;
  const [level, setLevel] = useState<RatingLevel>(existing?.level ?? 'clear');
  const [note, setNote] = useState(existing?.note ?? '');
  const [photoUri, setPhotoUri] = useState<string | null>(existing?.photoUri ?? null);
  const [loading, setLoading] = useState(false);

  if (!user) return null;
  const purok = findPurok(state, user.purokId);

  const submit = async () => {
    try {
      setLoading(true);
      const result = await rateWater(level, note, photoUri);
      showToast(result.autoIncident ? `Saved. Probable issue ${result.autoIncident.ticketNo} was logged.` : 'Water pulse saved.', 'success');
      router.back();
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not save your rating.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen title={t('resident.rateWater')} subtitle={`${purok?.name ?? 'Your purok'} · ${online ? 'Online' : 'Offline'}`} back>
      <Card style={[styles.info, { backgroundColor: colors.waterTint, borderColor: colors.line }]}>
        <Ionicons name="pulse-outline" size={20} color={colors.water} />
        <View style={styles.infoText}>
          <AppText variant="label" tone="ink">
            {existing ? 'Updating today’s rating' : 'Your daily water pulse'}
          </AppText>
          <AppText variant="small" tone="muted">
            One rating per household per day. Your note and photo help responders understand the issue.
          </AppText>
        </View>
      </Card>

      <View style={styles.options}>
        {RATING_OPTIONS.map((option) => {
          const active = level === option.value;
          const toneColor = {
            safe: colors.safe,
            caution: colors.caution,
            danger: colors.danger,
            water: colors.water,
          }[option.tone];
          return (
            <Pressable
              key={option.value}
              onPress={() => setLevel(option.value)}
              style={({ pressed }) => [
                styles.option,
                {
                  backgroundColor: active ? `${toneColor}15` : colors.paper,
                  borderColor: active ? toneColor : colors.line,
                  opacity: pressed ? 0.78 : 1,
                },
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
            >
              <View style={[styles.optionIcon, { backgroundColor: active ? toneColor : colors.lineSoft }]}>
                <Ionicons name={option.icon as keyof typeof Ionicons.glyphMap} size={22} color={active ? colors.white : toneColor} />
              </View>
              <View style={styles.optionText}>
                <AppText variant="h3" tone="ink">
                  {ratingLabel[option.value]}
                </AppText>
                <AppText variant="small" tone="muted">
                  {option.help}
                </AppText>
              </View>
              {active ? <Ionicons name="checkmark-circle" size={21} color={toneColor} /> : null}
            </Pressable>
          );
        })}
      </View>

      <Input
        label={t('resident.note')}
        value={note}
        onChangeText={setNote}
        placeholder="Anything else responders should know?"
        multiline
        maxLength={300}
      />
      <PhotoPicker value={photoUri} onChange={setPhotoUri} label={t('resident.photo')} />
      <View style={styles.footer}>
        <Badge label={existing ? 'Update' : 'New rating'} tone={existing ? 'caution' : 'water'} />
        <AppText variant="caption" tone="muted">
          {existing ? `Last saved ${new Date(existing.createdAt).toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' })}` : 'Takes less than a minute'}
        </AppText>
      </View>
      <Button title={t('common.save')} onPress={submit} loading={loading} icon="checkmark-circle-outline" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  info: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', borderWidth: 1 },
  infoText: { flex: 1, gap: 2 },
  options: { gap: 8 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 11, borderWidth: 1, borderRadius: 14, padding: 12 },
  optionIcon: { width: 44, height: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  optionText: { flex: 1, gap: 1 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
});
