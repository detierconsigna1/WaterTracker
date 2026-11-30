import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AuthScaffold } from '../../components/auth/AuthScaffold';
import { AppText } from '../../components/ui/AppText';
import { Button } from '../../components/ui/Button';
import { Chip } from '../../components/ui/Chip';
import { Input } from '../../components/ui/Input';
import { useToast } from '../../components/ui/Toast';
import { useApp } from '../../data/store';
import { useI18n } from '../../i18n';
import { useTheme } from '../../theme/ThemeProvider';

export function RegisterScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const router = useRouter();
  const { showToast } = useToast();
  const { register, state } = useApp();
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [purokId, setPurokId] = useState('');
  const [address, setAddress] = useState('');
  const [consent, setConsent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    if (fullName.trim().length < 2) return setError('Enter your full name.');
    if (mobile.replace(/\D/g, '').length < 10) return setError('Enter a valid mobile number.');
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return setError('Enter a valid email address or leave it blank.');
    }
    if (password.length < 8) return setError('Password must be at least 8 characters.');
    if (password !== confirmPassword) return setError('Passwords do not match.');
    if (!purokId) return setError('Choose your purok.');
    if (address.trim().length < 3) return setError('Enter your house or street address.');
    if (!consent) return setError('Please agree to the privacy notice.');

    try {
      setLoading(true);
      await register({
        fullName,
        mobile,
        email: email.trim() || undefined,
        password,
        purokId,
        address,
        language: 'en',
      });
      showToast('Account created. Enter the verification code sent to you.', 'success');
      router.push('/otp');
    } catch (nextError) {
      const message = nextError instanceof Error ? nextError.message : 'Could not create the account.';
      setError(message);
      showToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScaffold
      title={t('auth.registerTitle')}
      subtitle={t('auth.registerSub')}
      back
      onBack={() => router.back()}
      compactHero
      footer={
        <Pressable onPress={() => router.replace('/login')} style={styles.footerLink}>
          <AppText variant="small" tone="muted">
            {t('auth.haveAccount')}
          </AppText>
        </Pressable>
      }
    >
      <Input label={t('auth.fullName')} value={fullName} onChangeText={setFullName} placeholder="Juan Dela Cruz" icon="person-outline" autoCapitalize="words" required />
      <Input label={t('auth.mobile')} value={mobile} onChangeText={setMobile} placeholder="0917 123 4567" icon="call-outline" keyboardType="phone-pad" required />
      <Input label={`${t('auth.email')} (optional)`} value={email} onChangeText={setEmail} placeholder="you@example.com" icon="mail-outline" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
      <View style={styles.passwordWrap}>
        <Input label={t('auth.password')} value={password} onChangeText={setPassword} placeholder="At least 8 characters" icon="lock-closed-outline" secureTextEntry={!showPassword} autoCapitalize="none" required />
        <Pressable onPress={() => setShowPassword((value) => !value)} style={styles.eye} hitSlop={8}>
          <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={19} color={colors.muted} />
        </Pressable>
      </View>
      <Input label="Confirm password" value={confirmPassword} onChangeText={setConfirmPassword} placeholder="Repeat your password" icon="lock-closed-outline" secureTextEntry={!showPassword} autoCapitalize="none" required />
      <View style={styles.field}>
        <AppText variant="label" tone="ink">
          {t('auth.purok')}
        </AppText>
        <View style={styles.chips}>
          {state.puroks.map((purok) => (
            <Chip key={purok.id} label={`${purok.code} · ${purok.name}`} active={purokId === purok.id} onPress={() => setPurokId(purok.id)} />
          ))}
        </View>
      </View>
      <Input label={t('auth.address')} value={address} onChangeText={setAddress} placeholder="House no. / street / landmark" icon="home-outline" required />
      <Pressable onPress={() => setConsent((value) => !value)} style={styles.consent} accessibilityRole="checkbox" accessibilityState={{ checked: consent }}>
        <View style={[styles.checkbox, { borderColor: consent ? colors.safe : colors.line, backgroundColor: consent ? colors.safe : colors.paper }]}>
          {consent ? <Ionicons name="checkmark" size={14} color={colors.white} /> : null}
        </View>
        <AppText variant="small" tone="muted" style={styles.consentText}>
          {t('auth.consent')}
        </AppText>
      </Pressable>
      {error ? (
        <View style={[styles.error, { backgroundColor: colors.dangerSoft }]}>
          <Ionicons name="alert-circle-outline" size={16} color={colors.danger} />
          <AppText variant="small" tone="danger" style={styles.errorText}>
            {error}
          </AppText>
        </View>
      ) : null}
      <Button title={t('auth.createAccount')} onPress={submit} loading={loading} icon="person-add-outline" />
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  passwordWrap: { position: 'relative' },
  eye: { position: 'absolute', right: 13, bottom: 14 },
  field: { gap: 7 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  consent: { flexDirection: 'row', alignItems: 'flex-start', gap: 9 },
  checkbox: { width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  consentText: { flex: 1 },
  error: { flexDirection: 'row', gap: 7, alignItems: 'center', borderRadius: 10, padding: 10 },
  errorText: { flex: 1 },
  footerLink: { alignItems: 'center', paddingVertical: 4 },
});
