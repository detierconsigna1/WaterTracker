import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useToast } from '@/components/ui/Toast';
import { useApp } from '@/data/store';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';

export function AdminSettingsScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const router = useRouter();
  const { state, user, updateSettings } = useApp();
  const { showToast } = useToast();
  const [barangayName, setBarangayName] = useState(state.settings.barangayName);
  const [city, setCity] = useState(state.settings.city);
  const [smsNumber, setSmsNumber] = useState(state.settings.smsNumber);
  const [lat, setLat] = useState(String(state.settings.lat));
  const [lng, setLng] = useState(String(state.settings.lng));
  const [phMin, setPhMin] = useState(String(state.settings.phMin));
  const [phMax, setPhMax] = useState(String(state.settings.phMax));
  const [turbidityMax, setTurbidityMax] = useState(String(state.settings.turbidityMax));
  const [chlorineMin, setChlorineMin] = useState(String(state.settings.chlorineMin));
  const [chlorineMax, setChlorineMax] = useState(String(state.settings.chlorineMax));
  const [notifications, setNotifications] = useState(state.settings.notifications);
  const [saving, setSaving] = useState(false);

  if (user?.role !== 'admin') {
    return (
      <Screen title={t('admin.settings')} back>
        <Card>
          <EmptyState
            icon="lock-closed-outline"
            title="Admin access only"
            body="Only barangay admin accounts can change system settings."
            actionLabel="Go back"
            onAction={() => router.back()}
          />
        </Card>
      </Screen>
    );
  }

  const save = async () => {
    const numbers = {
      lat: Number(lat),
      lng: Number(lng),
      phMin: Number(phMin),
      phMax: Number(phMax),
      turbidityMax: Number(turbidityMax),
      chlorineMin: Number(chlorineMin),
      chlorineMax: Number(chlorineMax),
    };
    if (!barangayName.trim() || !city.trim()) return showToast('Enter the barangay name and city.', 'error');
    if (Object.values(numbers).some((value) => !Number.isFinite(value))) return showToast('All threshold and coordinate fields must be numbers.', 'error');
    if (numbers.phMin >= numbers.phMax) return showToast('pH minimum must be lower than pH maximum.', 'error');
    if (numbers.chlorineMin >= numbers.chlorineMax) return showToast('Chlorine minimum must be lower than maximum.', 'error');
    if (numbers.turbidityMax < 0) return showToast('Turbidity maximum cannot be negative.', 'error');
    try {
      setSaving(true);
      await updateSettings({
        barangayName,
        city,
        smsNumber,
        notifications,
        ...numbers,
      });
      showToast(t('settings.saved'), 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not save settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen title={t('admin.settings')} subtitle="Barangay identity, water thresholds, and app behavior." back>
      <Card style={styles.section}>
        <View style={styles.sectionHead}>
          <View style={[styles.sectionIcon, { backgroundColor: colors.waterSoft }]}>
            <Ionicons name="business-outline" size={20} color={colors.water} />
          </View>
          <View style={styles.sectionText}>
            <AppText variant="h3" tone="ink">Barangay identity</AppText>
            <AppText variant="small" tone="muted">Shown on reports, advisories, and exports.</AppText>
          </View>
        </View>
        <Input label="Barangay name" value={barangayName} onChangeText={setBarangayName} icon="business-outline" />
        <Input label="City / municipality" value={city} onChangeText={setCity} icon="location-outline" />
        <Input label="SMS hotline" value={smsNumber} onChangeText={setSmsNumber} icon="call-outline" keyboardType="phone-pad" />
        <View style={styles.row}>
          <View style={styles.half}><Input label="Latitude" value={lat} onChangeText={setLat} keyboardType="decimal-pad" /></View>
          <View style={styles.half}><Input label="Longitude" value={lng} onChangeText={setLng} keyboardType="decimal-pad" /></View>
        </View>
      </Card>

      <Card style={styles.section}>
        <View style={styles.sectionHead}>
          <View style={[styles.sectionIcon, { backgroundColor: colors.safeSoft }]}>
            <Ionicons name="flask-outline" size={20} color={colors.safe} />
          </View>
          <View style={styles.sectionText}>
            <AppText variant="h3" tone="ink">Water quality thresholds</AppText>
            <AppText variant="small" tone="muted">Used to compute safe, caution, or unsafe source status.</AppText>
          </View>
        </View>
        <View style={styles.row}>
          <View style={styles.half}><Input label="pH minimum" value={phMin} onChangeText={setPhMin} keyboardType="decimal-pad" /></View>
          <View style={styles.half}><Input label="pH maximum" value={phMax} onChangeText={setPhMax} keyboardType="decimal-pad" /></View>
        </View>
        <Input label="Turbidity maximum (NTU)" value={turbidityMax} onChangeText={setTurbidityMax} keyboardType="decimal-pad" />
        <View style={styles.row}>
          <View style={styles.half}><Input label="Chlorine minimum (mg/L)" value={chlorineMin} onChangeText={setChlorineMin} keyboardType="decimal-pad" /></View>
          <View style={styles.half}><Input label="Chlorine maximum (mg/L)" value={chlorineMax} onChangeText={setChlorineMax} keyboardType="decimal-pad" /></View>
        </View>
      </Card>

      <Card style={styles.section}>
        <View style={styles.switchRow}>
          <View style={styles.switchText}>
            <AppText variant="h3" tone="ink">{t('settings.notifications')}</AppText>
            <AppText variant="small" tone="muted">{t('settings.notificationsBody')}</AppText>
          </View>
          <Switch
            value={notifications}
            onValueChange={setNotifications}
            trackColor={{ false: colors.line, true: colors.waterSoft }}
            thumbColor={notifications ? colors.water : colors.faint}
          />
        </View>
      </Card>

      <Button title={t('settings.saveChanges')} onPress={save} loading={saving} icon="save-outline" />

      <SectionHeader title="Quick publish" subtitle="Open a screen to create a new record." />
      <View style={styles.quickGrid}>
        {[
          { label: 'New advisory', icon: 'megaphone-outline' as const, href: '/advisories' },
          { label: 'Post outage', icon: 'time-outline' as const, href: '/outages' },
          { label: 'Add source', icon: 'water-outline' as const, href: '/sources' },
          { label: 'Add station', icon: 'storefront-outline' as const, href: '/stations' },
        ].map((action) => (
          <Button key={action.label} title={action.label} variant="outline" icon={action.icon} onPress={() => router.push(action.href as never)} />
        ))}
      </View>
      <AppText variant="caption" tone="muted" style={styles.footer}>
        Settings are stored locally in this demo. Use Reset demo data from Profile to restore the original seed.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: 12 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sectionIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  sectionText: { flex: 1, gap: 1 },
  row: { flexDirection: 'row', gap: 9 },
  half: { flex: 1 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  switchText: { flex: 1, gap: 2 },
  quickGrid: { gap: 8 },
  footer: { textAlign: 'center' },
});
