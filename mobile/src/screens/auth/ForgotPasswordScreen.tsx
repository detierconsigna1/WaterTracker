import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AuthScaffold } from '../../components/auth/AuthScaffold';
import { AppText } from '../../components/ui/AppText';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useToast } from '../../components/ui/Toast';
import { useI18n } from '../../i18n';
import { useTheme } from '../../theme/ThemeProvider';

export function ForgotPasswordScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const router = useRouter();
  const { showToast } = useToast();
  const [identifier, setIdentifier] = useState('');
  const [sent, setSent] = useState(false);

  const submit = () => {
    if (!identifier.trim()) {
      showToast('Enter your email or mobile number.', 'error');
      return;
    }
    setSent(true);
    showToast(t('auth.resetSent'), 'success');
  };

  return (
    <AuthScaffold
      title={t('auth.forgot')}
      subtitle="We will send a reset link or code to the account on file."
      back
      onBack={() => router.back()}
      compactHero
      footer={
        <Button title={t('auth.haveAccount')} variant="outline" onPress={() => router.replace('/login')} />
      }
    >
      <View style={[styles.iconWrap, { backgroundColor: colors.waterSoft }]}>
        <Ionicons name="key-outline" size={30} color={colors.water} />
      </View>
      <Input
        label={t('auth.email')}
        value={identifier}
        onChangeText={setIdentifier}
        placeholder="Email or mobile number"
        icon="mail-outline"
        autoCapitalize="none"
        autoCorrect={false}
      />
      {sent ? (
        <View style={[styles.sent, { backgroundColor: colors.safeSoft }]}>
          <Ionicons name="checkmark-circle-outline" size={17} color={colors.safe} />
          <AppText variant="small" tone="safe" style={styles.sentText}>
            {t('auth.resetSent')}
          </AppText>
        </View>
      ) : null}
      <Button title={t('auth.resetLink')} onPress={submit} icon="send-outline" />
      <AppText variant="small" tone="muted" style={styles.hint}>
        If you no longer have access to your registered email or mobile number, contact the barangay office for help.
      </AppText>
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  iconWrap: { width: 62, height: 62, borderRadius: 20, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  sent: { flexDirection: 'row', gap: 7, alignItems: 'center', borderRadius: 10, padding: 10 },
  sentText: { flex: 1 },
  hint: { textAlign: 'center' },
});
