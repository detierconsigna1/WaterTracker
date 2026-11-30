import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { AppText } from './AppText';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
type Size = 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<PressableProps, 'style'> {
  title: string;
  variant?: Variant;
  size?: Size;
  icon?: keyof typeof Ionicons.glyphMap;
  iconRight?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}

const heights: Record<Size, number> = { sm: 38, md: 46, lg: 54 };
const fontSizes: Record<Size, number> = { sm: 13, md: 14, lg: 16 };

export function Button({
  title,
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  loading = false,
  fullWidth = true,
  style,
  disabled,
  ...rest
}: ButtonProps) {
  const { colors } = useTheme();
  const palette = {
    primary: { bg: colors.water, fg: colors.white, border: colors.water },
    secondary: { bg: colors.waterSoft, fg: colors.waterDark, border: colors.waterSoft },
    outline: { bg: 'transparent', fg: colors.ink, border: colors.line },
    ghost: { bg: 'transparent', fg: colors.waterDark, border: 'transparent' },
    danger: { bg: colors.danger, fg: colors.white, border: colors.danger },
    success: { bg: colors.safe, fg: colors.white, border: colors.safe },
  }[variant];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(isDisabled), busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.button,
        {
          height: heights[size],
          backgroundColor: palette.bg,
          borderColor: palette.border,
          opacity: isDisabled ? 0.5 : pressed ? 0.82 : 1,
          width: fullWidth ? '100%' : undefined,
          paddingHorizontal: size === 'sm' ? 12 : 18,
        },
        style,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={palette.fg} />
      ) : (
        <View style={styles.content}>
          {icon ? <Ionicons name={icon} size={size === 'sm' ? 15 : 18} color={palette.fg} /> : null}
          <AppText
            variant="label"
            tone={variant === 'primary' || variant === 'danger' || variant === 'success' ? 'white' : 'ink'}
            style={{ fontSize: fontSizes[size], color: palette.fg }}
          >
            {title}
          </AppText>
          {iconRight ? <Ionicons name={iconRight} size={size === 'sm' ? 15 : 18} color={palette.fg} /> : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
});
