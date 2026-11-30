import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { AuthScaffold } from '../../components/auth/AuthScaffold';
import { AppText } from '../../components/ui/AppText';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../components/ui/Toast';
import { useApp } from '../../data/store';
import { useI18n } from '../../i18n';
import { useTheme } from '../../theme/ThemeProvider';

export function PendingScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const { showToast } = useToast();
  const { user, refreshSession, signOut, state } = useApp();
  const [checking, setChecking] = useState(false);
  const suspended = user?.status === 'suspended';

  const check = async () => {
    setChecking(true);
    const refreshed = refreshSession();
    setChecking(false);
    if (refreshed?.status === 'active') {
      showToast('Your account is now active.', 'success');
    } else {
      showToast('Still waiting for barangay admin approval.', 'info');
    }
  };

  const logout = async () => {
    await signOut();
  };

  const contact = () => {
    const number = state.settings.smsNumber.replace(/\s/g, '');
    Linking.openURL(`sms:${number}`).catch(() => showToast('Could not open the SMS app.', 'error'));
  };

  return (
    <AuthScaffold
      title={suspended ? 'Account suspended' : t('auth.pendingTitle')}
      subtitle={suspended ? 'Contact the barangay admin to restore access.' : 'Your account is almost ready.'}
      compactHero
      footer={
        <AppText variant="small" tone="muted" style={styles.footer}>
          You can close the app and come back later. Your registration is saved on this device.
        </AppText>
      }
    >
      <View style={[styles.iconWrap, { backgroundColor: suspended ? colors.dangerSoft : colors.cautionSoft }]}>
        <Ionicons name={suspended ? 'lock-closed-outline' : 'time-outline'} size={32} color={suspended ? colors.danger : colors.caution} />
      </View>
      <View style={styles.centerRow}>
        <Badge label={suspended ? 'Suspended' : 'Pending approval'} tone={suspended ? 'danger' : 'caution'} />
      </View>
      <AppText variant="small" tone="muted" style={styles.center}>
        {suspended
          ? 'This account has been suspended by the barangay admin. If you think this is a mistake, contact the barangay office.'
          : t('auth.pendingBody')}
      </AppText>
      {user ? (
        <View style={[styles.userBox, { borderColor: colors.line, backgroundColor: colors.waterTint }]}>
          <AppText variant="label" tone="ink">
            {user.fullName}
          </AppText>
          <AppText variant="small" tone="muted">
            {user.email ?? user.mobile} · {user.householdId ?? 'No household ID'}
          </AppText>
        </View>
      ) : null}
      <Button title="Check status" onPress={check} loading={checking} icon="refresh-outline" />
      <Button title="Contact barangay" variant="outline" onPress={contact} icon="chatbubble-ellipses-outline" />
      <Button title={t('common.logout')} variant="ghost" onPress={logout} icon="log-out-outline" />
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  iconWrap: { width: 70, height: 70, borderRadius: 22, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  centerRow: { alignItems: 'center' },
  center: { textAlign: 'center' },
  userBox: { borderWidth: 1, borderRadius: 12, padding: 12, gap: 2, alignItems: 'center' },
  footer: { textAlign: 'center', paddingHorizontal: 10 },
});
