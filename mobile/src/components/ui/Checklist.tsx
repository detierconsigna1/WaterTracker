import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { AppText } from './AppText';

export interface ChecklistItem {
  key: string;
  label: string;
  description?: string;
  critical?: boolean;
}

export function Checklist({
  items,
  values,
  onChange,
}: {
  items: ChecklistItem[];
  values: Record<string, boolean>;
  onChange: (key: string, value: boolean) => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.wrap, { borderColor: colors.line }]}>
      {items.map((item, index) => {
        const checked = Boolean(values[item.key]);
        return (
          <Pressable
            key={item.key}
            onPress={() => onChange(item.key, !checked)}
            style={({ pressed }) => [
              styles.row,
              index < items.length - 1 && { borderBottomColor: colors.lineSoft, borderBottomWidth: 1 },
              { opacity: pressed ? 0.75 : 1 },
            ]}
            accessibilityRole="checkbox"
            accessibilityState={{ checked }}
          >
            <View
              style={[
                styles.box,
                {
                  backgroundColor: checked ? colors.safe : colors.paper,
                  borderColor: checked ? colors.safe : colors.line,
                },
              ]}
            >
              {checked ? <Ionicons name="checkmark" size={14} color={colors.white} /> : null}
            </View>
            <View style={styles.text}>
              <View style={styles.labelRow}>
                <AppText variant="small" tone="ink" style={styles.label}>
                  {item.label}
                </AppText>
                {item.critical ? (
                  <AppText variant="caption" tone="danger" style={styles.critical}>
                    Critical
                  </AppText>
                ) : null}
              </View>
              {item.description ? (
                <AppText variant="small" tone="muted">
                  {item.description}
                </AppText>
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderWidth: 1, borderRadius: 14, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 12 },
  box: { width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  text: { flex: 1, gap: 2 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  label: { flex: 1 },
  critical: { fontSize: 9 },
});
