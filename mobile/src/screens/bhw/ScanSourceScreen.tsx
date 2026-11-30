import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useToast } from '@/components/ui/Toast';
import { findPurok, sourcesForUser } from '@/data/selectors';
import { useApp } from '@/data/store';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { sourceStatusLabel, sourceTypeLabel } from '@/utils/labels';

export function ScanSourceScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const router = useRouter();
  const { showToast } = useToast();
  const { state, user } = useApp();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(true);
  const [manual, setManual] = useState('');
  const sources = sourcesForUser(state, user);

  const openSource = (codeOrToken: string) => {
    const normalized = codeOrToken.trim().toLowerCase();
    const source = state.sources.find(
      (row) => row.code.toLowerCase() === normalized || row.qrToken.toLowerCase() === normalized,
    );
    if (!source) {
      showToast('No source matches that code. Try the demo sources below.', 'error');
      setScanning(false);
      return;
    }
    setScanning(false);
    showToast(`Opening ${source.name}.`, 'success');
    router.push(`/source/${source.id}`);
  };

  const handleScan = ({ data }: { data: string }) => {
    if (!scanning) return;
    setScanning(false);
    openSource(data);
  };

  const demo = sources.slice(0, 4);

  return (
    <Screen title={t('bhw.scanTitle')} subtitle={t('bhw.scanBody')}>
      <Card padded={false} style={styles.cameraCard}>
        {!permission ? (
          <View style={[styles.permission, { backgroundColor: colors.waterTint }]}>
            <Ionicons name="camera-outline" size={34} color={colors.water} />
            <AppText variant="small" tone="muted" style={styles.center}>
              Checking camera permission…
            </AppText>
          </View>
        ) : !permission.granted ? (
          <View style={[styles.permission, { backgroundColor: colors.cautionSoft }]}>
            <Ionicons name="camera-reverse-outline" size={34} color={colors.caution} />
            <AppText variant="h3" tone="ink" style={styles.center}>
              Camera access needed
            </AppText>
            <AppText variant="small" tone="muted" style={styles.center}>
              Allow camera access to scan source QR codes. You can still use a code manually.
            </AppText>
            <Button title="Allow camera" size="sm" fullWidth={false} onPress={() => requestPermission()} />
          </View>
        ) : (
          <View style={styles.cameraWrap}>
            <CameraView
              style={StyleSheet.absoluteFill}
              facing="back"
              onBarcodeScanned={scanning ? handleScan : undefined}
              barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            />
            <View style={styles.overlay}>
              <View style={[styles.frame, { borderColor: colors.white }]} />
              <View style={[styles.scanHint, { backgroundColor: colors.overlay }]}>
                <Ionicons name="qr-code-outline" size={16} color={colors.white} />
                <AppText variant="small" tone="white">
                  {scanning ? 'Point at a WaterTrack source QR code' : 'Scan paused'}
                </AppText>
              </View>
            </View>
            {!scanning ? (
              <Pressable onPress={() => setScanning(true)} style={[styles.rescan, { backgroundColor: colors.water }]}>
                <Ionicons name="refresh" size={16} color={colors.white} />
                <AppText variant="label" tone="white">
                  Scan again
                </AppText>
              </Pressable>
            ) : null}
          </View>
        )}
      </Card>

      <Card style={styles.manualCard}>
        <AppText variant="h3" tone="ink">
          {t('bhw.manualCode')}
        </AppText>
        <Input
          value={manual}
          onChangeText={setManual}
          placeholder="e.g. WS-P1-01 or WT1:WS-P1-01-1234"
          icon="keypad-outline"
          autoCapitalize="characters"
          autoCorrect={false}
        />
        <Button title={t('bhw.findSource')} onPress={() => openSource(manual)} icon="search-outline" />
      </Card>

      <Card style={styles.demoCard}>
        <View style={styles.demoHead}>
          <AppText variant="h3" tone="ink">
            {t('bhw.demoSource')}
          </AppText>
          <Badge label={`${demo.length} available`} tone="water" />
        </View>
        {demo.length ? (
          <View style={styles.demoList}>
            {demo.map((source) => (
              <Pressable
                key={source.id}
                onPress={() => router.push(`/source/${source.id}`)}
                style={({ pressed }) => [
                  styles.demoRow,
                  { backgroundColor: colors.waterTint, borderColor: colors.line, opacity: pressed ? 0.75 : 1 },
                ]}
              >
                <View style={styles.demoIcon}>
                  <Ionicons name="water-outline" size={18} color={colors.water} />
                </View>
                <View style={styles.demoText}>
                  <AppText variant="label" tone="ink">
                    {source.name}
                  </AppText>
                  <AppText variant="caption" tone="muted">
                    {source.code} · {sourceTypeLabel[source.type] ?? source.type} · {findPurok(state, source.purokId)?.name ?? 'Purok'}
                  </AppText>
                </View>
                <StatusBadge label={sourceStatusLabel[source.status]} status={source.status} />
              </Pressable>
            ))}
          </View>
        ) : (
          <AppText variant="small" tone="muted">
            No sources are assigned to your purok yet.
          </AppText>
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cameraCard: { overflow: 'hidden' },
  cameraWrap: { height: 330, position: 'relative', backgroundColor: '#000' },
  overlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center', gap: 14 },
  frame: { width: 200, height: 200, borderWidth: 3, borderRadius: 20, opacity: 0.9 },
  scanHint: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  rescan: { position: 'absolute', bottom: 16, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 10 },
  permission: { minHeight: 260, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 10 },
  center: { textAlign: 'center' },
  manualCard: { gap: 10 },
  demoCard: { gap: 10 },
  demoHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  demoList: { gap: 8 },
  demoRow: { flexDirection: 'row', alignItems: 'center', gap: 9, borderWidth: 1, borderRadius: 12, padding: 10 },
  demoIcon: { width: 36, height: 36, borderRadius: 11, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  demoText: { flex: 1, gap: 1 },
});
