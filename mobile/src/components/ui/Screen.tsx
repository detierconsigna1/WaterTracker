import React, { type ReactNode } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type RefreshControlProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { AppHeader } from './AppHeader';
import { NetworkBanner } from './NetworkBanner';

export function Screen({
  title,
  subtitle,
  back = false,
  showBrand = true,
  showNotifications = true,
  header = true,
  right,
  scroll = true,
  children,
  contentStyle,
  refreshControl,
  bottomInset = 28,
}: {
  title?: string;
  subtitle?: string;
  back?: boolean;
  showBrand?: boolean;
  showNotifications?: boolean;
  header?: boolean;
  right?: ReactNode;
  scroll?: boolean;
  children: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  refreshControl?: React.ReactElement<RefreshControlProps>;
  bottomInset?: number;
}) {
  const { colors } = useTheme();
  const content = [
    styles.content,
    { paddingBottom: bottomInset },
    contentStyle,
  ];

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      {header ? (
        <AppHeader title={title ?? ''} subtitle={subtitle} back={back} showBrand={showBrand} showNotifications={showNotifications} right={right} />
      ) : null}
      {header ? <NetworkBanner /> : null}
      {scroll ? (
        <ScrollView
          contentContainerStyle={content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={refreshControl}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[content, styles.fill]}>{children}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  fill: { flex: 1 },
  content: {
    width: '100%',
    maxWidth: 1100,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 16,
  },
});
