import { Ionicons } from '@expo/vector-icons';
import React, { type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { BrandMark } from '../ui/BrandMark';

export function AuthScaffold({
  title,
  subtitle,
  children,
  footer,
  back,
  onBack,
  compactHero = false,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  back?: boolean;
  onBack?: () => void;
  compactHero?: boolean;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.water }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.hero, { paddingTop: Math.max(insets.top, 18) + 8, minHeight: compactHero ? 160 : 220 }]}>
        <View style={styles.heroTop}>
          {back ? (
            <Pressable
              onPress={onBack}
              style={({ pressed }) => [styles.back, { opacity: pressed ? 0.65 : 1 }]}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Ionicons name="chevron-back" size={22} color={colors.white} />
            </Pressable>
          ) : (
            <BrandMark size={42} />
          )}
          <View style={styles.heroText}>
            <AppText variant="caption" tone="white" style={styles.kicker}>
              WaterTrack
            </AppText>
            <AppText variant="small" tone="white" style={styles.heroSub}>
              Barangay San Isidro
            </AppText>
          </View>
        </View>
        <View style={styles.heroCopy}>
          <AppText variant="h1" tone="white" style={styles.heroTitle}>
            {title}
          </AppText>
          {subtitle ? (
            <AppText variant="body" tone="white" style={styles.heroSubtitle}>
              {subtitle}
            </AppText>
          ) : null}
        </View>
      </View>
      <View style={[styles.sheet, { backgroundColor: colors.bg }]}>
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 18) + 22 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.card, { backgroundColor: colors.paper, borderColor: colors.line }]}>{children}</View>
          {footer}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  hero: { paddingHorizontal: 22, paddingBottom: 26, justifyContent: 'space-between', gap: 18 },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroText: { gap: 1 },
  kicker: { fontSize: 10, letterSpacing: 1.4 },
  heroSub: { opacity: 0.85 },
  heroCopy: { gap: 7, maxWidth: 520 },
  heroTitle: { fontSize: 32, lineHeight: 37 },
  heroSubtitle: { opacity: 0.9, maxWidth: 480 },
  back: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  sheet: { flex: 1, borderTopLeftRadius: 28, borderTopRightRadius: 28, marginTop: -18 },
  content: { padding: 18, gap: 14, width: '100%', maxWidth: 620, alignSelf: 'center' },
  card: { borderWidth: 1, borderRadius: 20, padding: 18, gap: 14 },
});
