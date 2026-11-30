import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { AppText } from './AppText';

export function Pagination({
  page,
  pages,
  onChange,
}: {
  page: number;
  pages: number;
  onChange: (page: number) => void;
}) {
  const { colors } = useTheme();
  if (pages <= 1) return null;
  return (
    <View style={styles.row}>
      <Pressable
        onPress={() => onChange(Math.max(1, page - 1))}
        disabled={page <= 1}
        style={({ pressed }) => [
          styles.button,
          { borderColor: colors.line, opacity: page <= 1 ? 0.35 : pressed ? 0.6 : 1 },
        ]}
      >
        <Ionicons name="chevron-back" size={16} color={colors.ink} />
      </Pressable>
      <AppText variant="small" tone="muted">
        Page {page} of {pages}
      </AppText>
      <Pressable
        onPress={() => onChange(Math.min(pages, page + 1))}
        disabled={page >= pages}
        style={({ pressed }) => [
          styles.button,
          { borderColor: colors.line, opacity: page >= pages ? 0.35 : pressed ? 0.6 : 1 },
        ]}
      >
        <Ionicons name="chevron-forward" size={16} color={colors.ink} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14, paddingVertical: 4 },
  button: { width: 34, height: 34, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
