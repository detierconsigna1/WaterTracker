import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Dialog } from '@/components/ui/Dialog';
import { FormModal } from '@/components/ui/FormModal';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { useToast } from '@/components/ui/Toast';
import { findPurok } from '@/data/selectors';
import { useApp } from '@/data/store';
import { LANGUAGE_OPTIONS, useI18n, type Language } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import type { ThemeMode } from '@/theme/colors';
import { formatDate } from '@/utils/format';
import { roleLabel, userStatusLabel } from '@/utils/labels';

interface LinkRow {
  label: string;
  note: string;
  icon: keyof typeof Ionicons.glyphMap;
  href: string;
}

export function ProfileScreen({ headerTitle = 'Profile' }: { headerTitle?: string }) {
  const { colors, mode, setMode } = useTheme();
  const { language, setLanguage, t } = useI18n();
  const router = useRouter();
  const { showToast } = useToast();
  const { state, user, updateProfile, updateSettings, resetDemo, signOut } = useApp();
  const [editOpen, setEditOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [mobile, setMobile] = useState(user?.mobile ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [address, setAddress] = useState(user?.address ?? '');

  if (!user) return null;
  const purok = findPurok(state, user.purokId);

  const openEdit = () => {
    setFullName(user.fullName);
    setMobile(user.mobile);
    setEmail(user.email ?? '');
    setAddress(user.address);
    setEditOpen(true);
  };

  const saveProfile = async () => {
    if (fullName.trim().length < 2) {
      showToast('Enter your full name.', 'error');
      return;
    }
    if (mobile.replace(/\D/g, '').length < 10) {
      showToast('Enter a valid mobile number.', 'error');
      return;
    }
    try {
      setSaving(true);
      await updateProfile({ fullName, mobile, email: email.trim() || null, address });
      setEditOpen(false);
      showToast('Profile updated.', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not update the profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const changeLanguage = async (next: Language) => {
    setLanguage(next);
    await updateProfile({ language: next });
    showToast('Language updated.', 'success');
  };

  const links: LinkRow[] =
    user.role === 'admin'
      ? [
          { label: 'Incidents', note: 'All reports and assignments', icon: 'alert-circle-outline', href: '/admin-incidents' },
          { label: 'Analytics & reports', note: 'Charts, CSV, and PDF export', icon: 'bar-chart-outline', href: '/admin-reports' },
          { label: 'Users & approvals', note: 'Residents, BHW, and pending accounts', icon: 'people-outline', href: '/admin-users' },
          { label: 'System settings', note: 'Barangay identity and thresholds', icon: 'settings-outline', href: '/admin-settings' },
          { label: 'Advisories', note: 'Publish barangay alerts', icon: 'megaphone-outline', href: '/advisories' },
          { label: 'Water sources', note: 'Source registry and QR codes', icon: 'water-outline', href: '/sources' },
          { label: 'Refilling stations', note: 'Inspection and compliance', icon: 'storefront-outline', href: '/stations' },
          { label: 'Outages', note: 'Scheduled and unscheduled interruptions', icon: 'time-outline', href: '/outages' },
          { label: 'Sanitation', note: 'Household survey scores', icon: 'home-outline', href: '/sanitation' },
          { label: 'Health watch', note: 'Illness trends by purok', icon: 'medkit-outline', href: '/health' },
          { label: 'Notifications', note: 'Your in-app alerts', icon: 'notifications-outline', href: '/notifications' },
          { label: 'Offline & sync', note: 'Pending local changes', icon: 'cloud-upload-outline', href: '/sync' },
        ]
      : user.role === 'bhw'
        ? [
            { label: 'My tasks', note: 'Assigned and purok reports', icon: 'clipboard-outline', href: '/tasks' },
            { label: 'Scan source QR', note: 'Open a source and log a test', icon: 'qr-code-outline', href: '/scan' },
            { label: 'Water sources', note: 'Your purok sources', icon: 'water-outline', href: '/sources' },
            { label: 'Refilling stations', note: 'Inspect compliance', icon: 'storefront-outline', href: '/stations' },
            { label: 'Health watch', note: 'Log illness cases', icon: 'medkit-outline', href: '/health' },
            { label: 'Sanitation', note: 'Household surveys', icon: 'home-outline', href: '/sanitation' },
            { label: 'Outages', note: 'Interruption board', icon: 'time-outline', href: '/outages' },
            { label: 'Advisories', note: 'Barangay alerts', icon: 'megaphone-outline', href: '/advisories' },
            { label: 'Notifications', note: 'Your in-app alerts', icon: 'notifications-outline', href: '/notifications' },
            { label: 'Offline & sync', note: 'Pending local changes', icon: 'cloud-upload-outline', href: '/sync' },
          ]
        : [
            { label: 'My reports', note: 'Track your submitted reports', icon: 'document-text-outline', href: '/my-reports' },
            { label: 'Water sources', note: 'Safe water points near you', icon: 'water-outline', href: '/sources' },
            { label: 'Refilling stations', note: 'Shops and compliance', icon: 'storefront-outline', href: '/stations' },
            { label: 'Outages', note: 'Interruption board', icon: 'time-outline', href: '/outages' },
            { label: 'Sanitation', note: 'Household survey results', icon: 'home-outline', href: '/sanitation' },
            { label: 'Health & water', note: 'Purok-level illness trends', icon: 'medkit-outline', href: '/health' },
            { label: 'Advisories', note: 'Barangay alerts', icon: 'megaphone-outline', href: '/advisories' },
            { label: 'Notifications', note: 'Your in-app alerts', icon: 'notifications-outline', href: '/notifications' },
            { label: 'Offline & sync', note: 'Pending local changes', icon: 'cloud-upload-outline', href: '/sync' },
          ];

  return (
    <Screen title={headerTitle} subtitle="Account, language, appearance, and app settings.">
      <Card style={styles.accountCard}>
        <View style={styles.accountTop}>
          <Avatar name={user.fullName} size={64} />
          <View style={styles.accountText}>
            <AppText variant="h2" tone="ink">
              {user.fullName}
            </AppText>
            <View style={styles.badgeRow}>
              <Badge label={roleLabel[user.role]} tone={user.role === 'admin' ? 'water' : user.role === 'bhw' ? 'caution' : 'neutral'} />
              <Badge label={userStatusLabel[user.status]} tone={user.status === 'active' ? 'safe' : user.status === 'pending' ? 'caution' : 'danger'} />
            </View>
            <AppText variant="small" tone="muted">
              {user.email ?? user.mobile}
            </AppText>
          </View>
        </View>
        <View style={styles.accountMeta}>
          <View style={styles.metaItem}>
            <AppText variant="caption" tone="muted">
              Purok
            </AppText>
            <AppText variant="small" tone="ink">
              {purok?.name ?? 'Unassigned'}
            </AppText>
          </View>
          <View style={styles.metaItem}>
            <AppText variant="caption" tone="muted">
              Household
            </AppText>
            <AppText variant="small" tone="ink">
              {user.householdId ?? '—'}
            </AppText>
          </View>
          <View style={styles.metaItem}>
            <AppText variant="caption" tone="muted">
              Joined
            </AppText>
            <AppText variant="small" tone="ink">
              {formatDate(user.createdAt)}
            </AppText>
          </View>
        </View>
        <Button title={t('settings.editProfile')} variant="outline" size="sm" icon="create-outline" onPress={openEdit} />
      </Card>

      <Card style={styles.section}>
        <AppText variant="h3" tone="ink">
          {t('settings.appearance')}
        </AppText>
        <SegmentedControl<ThemeMode>
          options={[
            { value: 'light', label: t('common.light') },
            { value: 'dark', label: t('common.dark') },
            { value: 'system', label: t('common.system') },
          ]}
          value={mode}
          onChange={(value) => setMode(value)}
        />
      </Card>

      <Card style={styles.section}>
        <AppText variant="h3" tone="ink">
          {t('common.language')}
        </AppText>
        <View style={styles.chips}>
          {LANGUAGE_OPTIONS.map((option) => (
            <Chip key={option.value} label={option.native} active={language === option.value} onPress={() => changeLanguage(option.value)} />
          ))}
        </View>
        <AppText variant="small" tone="muted">
          Dynamic content such as report titles stays in the language it was entered.
        </AppText>
      </Card>

      <Card style={styles.section}>
        <View style={styles.switchRow}>
          <View style={styles.switchText}>
            <AppText variant="h3" tone="ink">
              {t('settings.notifications')}
            </AppText>
            <AppText variant="small" tone="muted">
              {t('settings.notificationsBody')}
            </AppText>
          </View>
          <Switch
            value={state.settings.notifications}
            onValueChange={(value) => {
              updateSettings({ notifications: value });
              showToast(value ? 'Notifications enabled.' : 'Notifications muted.', 'info');
            }}
            trackColor={{ false: colors.line, true: colors.waterSoft }}
            thumbColor={state.settings.notifications ? colors.water : colors.faint}
          />
        </View>
      </Card>

      <Card style={styles.linksCard} padded={false}>
        {links.map((link, index) => (
          <Pressable
            key={link.label}
            onPress={() => router.push(link.href as never)}
            style={({ pressed }) => [
              styles.linkRow,
              index < links.length - 1 && { borderBottomColor: colors.lineSoft, borderBottomWidth: 1 },
              { opacity: pressed ? 0.72 : 1 },
            ]}
          >
            <View style={[styles.linkIcon, { backgroundColor: colors.waterSoft }]}>
              <Ionicons name={link.icon} size={18} color={colors.water} />
            </View>
            <View style={styles.linkText}>
              <AppText variant="label" tone="ink">
                {link.label}
              </AppText>
              <AppText variant="caption" tone="muted">
                {link.note}
              </AppText>
            </View>
            <Ionicons name="chevron-forward" size={17} color={colors.faint} />
          </Pressable>
        ))}
      </Card>

      <Card style={styles.section}>
        <Pressable onPress={() => setPrivacyOpen(true)} style={styles.simpleRow}>
          <Ionicons name="shield-checkmark-outline" size={18} color={colors.muted} />
          <AppText variant="small" tone="text" style={styles.simpleText}>
            {t('settings.privacy')}
          </AppText>
          <Ionicons name="chevron-forward" size={16} color={colors.faint} />
        </Pressable>
        <Pressable onPress={() => setHelpOpen(true)} style={styles.simpleRow}>
          <Ionicons name="help-circle-outline" size={18} color={colors.muted} />
          <View style={styles.simpleText}>
            <AppText variant="small" tone="text">
              Help & support
            </AppText>
            <AppText variant="caption" tone="muted">
              How to report and track water issues
            </AppText>
          </View>
          <Ionicons name="chevron-forward" size={16} color={colors.faint} />
        </Pressable>
        <Pressable onPress={() => setResetOpen(true)} style={styles.simpleRow}>
          <Ionicons name="refresh-outline" size={18} color={colors.danger} />
          <View style={styles.simpleText}>
            <AppText variant="small" tone="danger">
              {t('settings.resetDemo')}
            </AppText>
            <AppText variant="caption" tone="muted">
              {t('settings.resetDemoBody')}
            </AppText>
          </View>
          <Ionicons name="chevron-forward" size={16} color={colors.faint} />
        </Pressable>
      </Card>

      <Button title={t('common.logout')} variant="outline" icon="log-out-outline" onPress={() => setLogoutOpen(true)} />
      <AppText variant="caption" tone="muted" style={styles.version}>
        WaterTrack · v1.0.0
      </AppText>

      <FormModal
        visible={editOpen}
        title={t('settings.editProfile')}
        subtitle="Update the contact details responders use."
        submitLabel={t('settings.saveChanges')}
        loading={saving}
        onSubmit={saveProfile}
        onClose={() => setEditOpen(false)}
      >
        <Input label={t('auth.fullName')} value={fullName} onChangeText={setFullName} icon="person-outline" />
        <Input label={t('auth.mobile')} value={mobile} onChangeText={setMobile} icon="call-outline" keyboardType="phone-pad" />
        <Input label={t('auth.email')} value={email} onChangeText={setEmail} icon="mail-outline" keyboardType="email-address" autoCapitalize="none" />
        <Input label={t('auth.address')} value={address} onChangeText={setAddress} icon="home-outline" multiline />
      </FormModal>

      <Dialog
        visible={privacyOpen}
        title="Privacy notice"
        body="WaterTrack collects your name, contact details, household, purok, and water reports to help barangay responders act on water and sanitation issues. Data is stored locally in this demo. In a production deployment, records are handled under the Data Privacy Act of 2012 (RA 10173)."
        confirmLabel="Close"
        cancelLabel=""
        onCancel={() => setPrivacyOpen(false)}
        onConfirm={() => setPrivacyOpen(false)}
      />

      <Dialog
        visible={helpOpen}
        title="Help & support"
        body={`For leaks, dirty water, or no supply, open the Report tab, add a photo and landmark, then review and confirm. Keep your ticket number to follow progress in My Reports. For urgent health risks, contact ${state.settings.barangayName} staff directly. Offline reports stay on this device and sync automatically when you reconnect.`}
        confirmLabel="Got it"
        cancelLabel=""
        onCancel={() => setHelpOpen(false)}
        onConfirm={() => setHelpOpen(false)}
      />

      <Dialog
        visible={resetOpen}
        title={t('settings.resetDemo')}
        body={t('settings.resetDemoBody')}
        confirmLabel="Reset demo"
        destructive
        onCancel={() => setResetOpen(false)}
        onConfirm={async () => {
          setResetOpen(false);
          await resetDemo();
        }}
      />

      <Dialog
        visible={logoutOpen}
        title="Log out?"
        body="Your local demo data will stay on this device."
        confirmLabel="Log out"
        destructive
        onCancel={() => setLogoutOpen(false)}
        onConfirm={async () => {
          setLogoutOpen(false);
          await signOut();
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  accountCard: { gap: 14 },
  accountTop: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  accountText: { flex: 1, gap: 4 },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  accountMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  metaItem: { flexBasis: '30%', flexGrow: 1, gap: 1 },
  section: { gap: 11 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  switchText: { flex: 1, gap: 2 },
  linksCard: { overflow: 'hidden' },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 13 },
  linkIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  linkText: { flex: 1, gap: 1 },
  simpleRow: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingVertical: 8 },
  simpleText: { flex: 1 },
  version: { textAlign: 'center', paddingVertical: 2 },
});
