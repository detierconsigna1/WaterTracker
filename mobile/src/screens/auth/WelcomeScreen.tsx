import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AuthScaffold } from '../../components/auth/AuthScaffold';
import { AppText } from '../../components/ui/AppText';
import { Button } from '../../components/ui/Button';
import { useI18n } from '../../i18n';
import { useTheme } from '../../theme/ThemeProvider';

const FEATURES: { icon: keyof typeof Ionicons.glyphMap; title: string; body: string }[] = [
  { icon: 'pulse-outline', title: 'One tap a day', body: 'Tell the barangay how your water looks and tastes.' },
  { icon: 'camera-outline', title: 'Photo + location', body: 'Send a clear report with GPS and a photo.' },
  { icon: 'map-outline', title: 'Sources & stations', body: 'Find safe water sources and refilling stations.' },
];

export function WelcomeScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const router = useRouter();

  return (
    <AuthScaffold
      title={`${t('welcome.headline1')}\n${t('welcome.headline2')}`}
      subtitle={t('welcome.sub')}
      footer={
        <AppText variant="small" tone="muted" style={styles.privacy}>
          {t('welcome.privacy')}
        </AppText>
      }
    >
      <View style={styles.features}>
        {FEATURES.map((feature) => (
          <View key={feature.title} style={styles.feature}>
            <View style={[styles.featureIcon, { backgroundColor: colors.waterSoft }]}>
              <Ionicons name={feature.icon} size={19} color={colors.water} />
            </View>
            <View style={styles.featureText}>
              <AppText variant="label" tone="ink">
                {feature.title}
              </AppText>
              <AppText variant="small" tone="muted">
                {feature.body}
              </AppText>
            </View>
          </View>
        ))}
      </View>
      <Button title={t('welcome.getStarted')} icon="arrow-forward" iconRight="arrow-forward" onPress={() => router.push('/register')} />
      <Button title={t('welcome.alreadyAccount')} variant="outline" onPress={() => router.push('/login')} />
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  features: { gap: 12 },
  feature: { flexDirection: 'row', gap: 11, alignItems: 'flex-start' },
  featureIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  featureText: { flex: 1, gap: 1 },
  privacy: { textAlign: 'center', paddingHorizontal: 12 },
});
