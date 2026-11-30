import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AuthScaffold } from '../../components/auth/AuthScaffold';
import { AppText } from '../../components/ui/AppText';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useToast } from '../../components/ui/Toast';
import { useApp } from '../../data/store';
import { useI18n } from '../../i18n';
import { useTheme } from '../../theme/ThemeProvider';

export function LoginScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const router = useRouter();
  const { showToast } = useToast();
  const { signIn } = useApp();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    if (!identifier.trim() || !password) {
      setError('Enter your email/mobile and password.');
      return;
    }
    try {
      setLoading(true);
      const user = await signIn(identifier, password);
      showToast(`Welcome back, ${user.fullName.split(' ')[0]}.`, 'success');
      // The root Stack.Protected guard redirects out of the auth group as soon
      // as the session user changes, then index.tsx sends the user to the
      // correct role/pending screen.
    } catch (nextError) {
      const message = nextError instanceof Error ? nextError.message : 'Could not sign in.';
      setError(message);
      showToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScaffold
      title={t('auth.loginTitle')}
      subtitle={t('auth.loginSub')}
      back
      onBack={() => router.back()}
      compactHero
      footer={
        <Pressable onPress={() => router.push('/register')} style={styles.footerLink}>
          <AppText variant="small" tone="muted">
            {t('auth.noAccount')}
          </AppText>
        </Pressable>
      }
    >
      <Input
        label={t('auth.email')}
        value={identifier}
        onChangeText={(value) => {
          setIdentifier(value);
          setError(null);
        }}
        placeholder="you@example.com or 09xx xxx xxxx"
        icon="mail-outline"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="username"
      />
      <View style={styles.passwordWrap}>
        <Input
          label={t('auth.password')}
          value={password}
          onChangeText={(value) => {
            setPassword(value);
            setError(null);
          }}
          placeholder="Enter your password"
          icon="lock-closed-outline"
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="password"
        />
        <Pressable onPress={() => setShowPassword((value) => !value)} style={styles.eye} hitSlop={8}>
          <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={19} color={colors.muted} />
        </Pressable>
      </View>
      {error ? (
        <View style={[styles.error, { backgroundColor: colors.dangerSoft }]}>
          <Ionicons name="alert-circle-outline" size={16} color={colors.danger} />
          <AppText variant="small" tone="danger" style={styles.errorText}>
            {error}
          </AppText>
        </View>
      ) : null}
      <Button title={t('auth.signIn')} onPress={submit} loading={loading} icon="log-in-outline" />
      <View style={styles.links}>
        <Pressable onPress={() => router.push('/forgot-password')} hitSlop={8}>
          <AppText variant="small" tone="water">
            {t('auth.forgot')}
          </AppText>
        </Pressable>
        <Pressable onPress={() => router.push('/register')} hitSlop={8}>
          <AppText variant="small" tone="water">
            {t('auth.register')}
          </AppText>
        </Pressable>
      </View>
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  passwordWrap: { position: 'relative' },
  eye: { position: 'absolute', right: 13, bottom: 14 },
  error: { flexDirection: 'row', gap: 7, alignItems: 'center', borderRadius: 10, padding: 10 },
  errorText: { flex: 1 },
  links: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  footerLink: { alignItems: 'center', paddingVertical: 4 },
});
