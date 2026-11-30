import React from 'react';
import { StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { useTheme } from '../../theme/ThemeProvider';
import { AppText } from './AppText';

export function QRCodeCard({
  value,
  code,
  caption = 'Scan to open this water source',
}: {
  value: string;
  code?: string;
  caption?: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.paper, borderColor: colors.line }]}>
      <View style={styles.qr}>
        <QRCode value={value} size={154} color={colors.ink} backgroundColor={colors.paper} />
      </View>
      {code ? (
        <AppText variant="mono" tone="ink">
          {code}
        </AppText>
      ) : null}
      <AppText variant="small" tone="muted" style={styles.caption}>
        {caption}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 16, padding: 18 },
  qr: { padding: 10, borderRadius: 12, backgroundColor: '#FFFFFF' },
  caption: { textAlign: 'center' },
});
