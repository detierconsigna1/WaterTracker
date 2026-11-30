import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { AppText } from './AppText';

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.wrap, { backgroundColor: colors.lineSoft }]}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.option,
              {
                backgroundColor: active ? colors.paper : 'transparent',
                opacity: pressed ? 0.75 : 1,
                shadowColor: colors.shadow,
              },
            ]}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
          >
            <AppText variant="label" tone={active ? 'ink' : 'muted'} style={styles.label}>
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', padding: 4, borderRadius: 12, gap: 4 },
  option: { flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 12 },
});
