import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
  type TextStyle,
} from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { AppText } from './AppText';

export interface InputProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  hint?: string;
  error?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  required?: boolean;
  containerStyle?: object;
  inputStyle?: TextStyle;
}

export function Input({
  label,
  hint,
  error,
  icon,
  required = false,
  multiline = false,
  containerStyle,
  inputStyle,
  onFocus,
  onBlur,
  ...rest
}: InputProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const borderColor = error ? colors.danger : focused ? colors.water : colors.line;

  return (
    <View style={[styles.wrap, containerStyle]}>
      {label ? (
        <View style={styles.labelRow}>
          <AppText variant="label" tone="ink">
            {label}
          </AppText>
          {required ? (
            <AppText variant="caption" tone="danger" style={styles.required}>
              Required
            </AppText>
          ) : null}
        </View>
      ) : null}
      <View
        style={[
          styles.field,
          {
            backgroundColor: colors.paper,
            borderColor,
            minHeight: multiline ? 104 : 46,
            alignItems: multiline ? 'flex-start' : 'center',
          },
        ]}
      >
        {icon ? (
          <Ionicons
            name={icon}
            size={18}
            color={focused ? colors.water : colors.muted}
            style={{ marginTop: multiline ? 12 : 0 }}
          />
        ) : null}
        <TextInput
          {...rest}
          multiline={multiline}
          placeholderTextColor={colors.faint}
          selectionColor={colors.water}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[
            styles.input,
            {
              color: colors.ink,
              minHeight: multiline ? 100 : 44,
              textAlignVertical: multiline ? 'top' : 'center',
              paddingTop: multiline ? 11 : 0,
            },
            inputStyle,
          ]}
        />
      </View>
      {error ? (
        <AppText variant="small" tone="danger">
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="small" tone="muted">
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  labelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  required: { fontSize: 9 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  input: { flex: 1, fontSize: 15, paddingVertical: 0 },
});
