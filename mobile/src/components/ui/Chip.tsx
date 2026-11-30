import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { AppText } from './AppText';

export function Chip({
  label,
  active = false,
  onPress,
  icon,
  tone = 'water',
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  tone?: 'water' | 'safe' | 'caution' | 'danger';
}) {
  const { colors } = useTheme();
  const activeBg = {
    water: colors.water,
    safe: colors.safe,
    caution: colors.caution,
    danger: colors.danger,
  }[tone];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: active ? activeBg : colors.paper,
          borderColor: active ? activeBg : colors.line,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      {icon ? <Ionicons name={icon} size={13} color={active ? colors.white : colors.muted} /> : null}
      <AppText variant="label" tone={active ? 'white' : 'text'} style={styles.label}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  label: { fontSize: 12 },
});
