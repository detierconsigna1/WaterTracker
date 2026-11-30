import React from 'react';
import { Platform, StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';

type Variant = 'h1' | 'h2' | 'h3' | 'body' | 'small' | 'caption' | 'label' | 'mono';
type Tone = 'ink' | 'text' | 'muted' | 'faint' | 'water' | 'waterDark' | 'safe' | 'caution' | 'danger' | 'white';

export interface AppTextProps extends TextProps {
  variant?: Variant;
  tone?: Tone;
}

export function AppText({ variant = 'body', tone = 'text', style, ...rest }: AppTextProps) {
  const { colors } = useTheme();
  const toneColor: Record<Tone, string> = {
    ink: colors.ink,
    text: colors.text,
    muted: colors.muted,
    faint: colors.faint,
    water: colors.water,
    waterDark: colors.waterDark,
    safe: colors.safe,
    caution: colors.caution,
    danger: colors.danger,
    white: colors.white,
  };

  return <Text style={[styles.base, variantStyles[variant], { color: toneColor[tone] }, style]} {...rest} />;
}

const styles = StyleSheet.create({
  base: {
    fontFamily: Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' }),
  },
});

const variantStyles = StyleSheet.create<Record<Variant, TextStyle>>({
  h1: { fontSize: 28, lineHeight: 34, fontWeight: '800', letterSpacing: -0.4 },
  h2: { fontSize: 22, lineHeight: 28, fontWeight: '800', letterSpacing: -0.2 },
  h3: { fontSize: 17, lineHeight: 23, fontWeight: '700' },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' },
  small: { fontSize: 13, lineHeight: 19, fontWeight: '400' },
  caption: { fontSize: 11, lineHeight: 16, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase' },
  label: { fontSize: 12, lineHeight: 17, fontWeight: '700' },
  mono: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '600',
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
  },
});
