import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AuthScaffold } from '../../components/auth/AuthScaffold';
import { AppText } from '../../components/ui/AppText';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useToast } from '../../components/ui/Toast';
import { useApp } from '../../data/store';
import { useI18n } from '../../i18n';
import { useTheme } from '../../theme/ThemeProvider';

export function OtpScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const router = useRouter();
  const { showToast } = useToast();
  const { verifyOtp, state } = useApp();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    if (code.trim().length !== 6) {
      setError('Enter the 6-digit verification code.');
      return;
    }
    try {
      setLoading(true);
      await verifyOtp(code);
      showToast('Account verified.', 'success');
      // The root Stack.Protected guard handles the redirect once the session
      // user is set.
    } catch (nextError) {
      const message = nextError instanceof Error ? nextError.message : 'Could not verify the code.';
      setError(message);
      showToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScaffold
      title={t('auth.otp')}
      subtitle="We sent a 6-digit code to your email or mobile number."
      back
      onBack={() => router.replace('/login')}
      compactHero
    >
      <View style={[styles.iconWrap, { backgroundColor: colors.waterSoft }]}>
        <Ionicons name="shield-checkmark-outline" size={30} color={colors.water} />
      </View>
      <AppText variant="small" tone="muted" style={styles.center}>
        {state.pendingRegistrationEmail ? `Code sent to ${state.pendingRegistrationEmail}` : 'Complete registration first to receive a code.'}
      </AppText>
      <Input
        label="Verification code"
        value={code}
        onChangeText={(value) => {
          setCode(value.replace(/\D/g, '').slice(0, 6));
          setError(null);
        }}
        placeholder="000000"
        keyboardType="number-pad"
        maxLength={6}
        autoFocus
        inputStyle={styles.codeInput}
        textAlign="center"
      />
      {error ? (
        <View style={[styles.error, { backgroundColor: colors.dangerSoft }]}>
          <Ionicons name="alert-circle-outline" size={16} color={colors.danger} />
          <AppText variant="small" tone="danger" style={styles.errorText}>
            {error}
          </AppText>
        </View>
      ) : null}
      <Button title={t('auth.verify')} onPress={submit} loading={loading} icon="checkmark-circle-outline" />
      <Button
        title={t('auth.resend')}
        variant="ghost"
        onPress={() => showToast('A new verification code has been sent.', 'info')}
      />
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  iconWrap: { width: 62, height: 62, borderRadius: 20, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  center: { textAlign: 'center' },
  codeInput: { fontSize: 22, letterSpacing: 8, fontWeight: '700' },
  error: { flexDirection: 'row', gap: 7, alignItems: 'center', borderRadius: 10, padding: 10 },
  errorText: { flex: 1 },
});
