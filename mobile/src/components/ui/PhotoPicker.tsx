import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { AppText } from './AppText';

export function PhotoPicker({
  value,
  onChange,
  label = 'Photo attachment',
}: {
  value: string | null;
  onChange: (uri: string | null) => void;
  label?: string;
}) {
  const { colors } = useTheme();
  const [busy, setBusy] = useState(false);

  const pick = async (source: 'camera' | 'library') => {
    try {
      setBusy(true);
      if (source === 'camera') {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          Alert.alert('Camera permission needed', 'Allow camera access to attach a photo.');
          return;
        }
        const result = await ImagePicker.launchCameraAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          quality: 0.55,
        });
        if (!result.canceled) onChange(result.assets[0].uri);
      } else {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          Alert.alert('Photo permission needed', 'Allow photo access to attach an image.');
          return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          quality: 0.55,
        });
        if (!result.canceled) onChange(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Could not attach photo', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <AppText variant="label" tone="ink">
        {label}
      </AppText>
      {value ? (
        <View style={styles.previewWrap}>
          <Image source={{ uri: value }} style={styles.preview} />
          <Pressable
            onPress={() => onChange(null)}
            style={[styles.remove, { backgroundColor: colors.danger }]}
            accessibilityRole="button"
            accessibilityLabel="Remove photo"
          >
            <Ionicons name="trash-outline" size={15} color={colors.white} />
          </Pressable>
        </View>
      ) : (
        <View style={[styles.empty, { backgroundColor: colors.waterTint, borderColor: colors.line }]}>
          <Ionicons name="camera-outline" size={28} color={colors.water} />
          <AppText variant="small" tone="muted" style={styles.center}>
            Add a photo so responders can see the issue.
          </AppText>
          <View style={styles.buttons}>
            <Pressable
              onPress={() => pick('camera')}
              disabled={busy}
              style={({ pressed }) => [
                styles.pickButton,
                { backgroundColor: colors.water, opacity: pressed || busy ? 0.7 : 1 },
              ]}
            >
              <Ionicons name="camera" size={15} color={colors.white} />
              <AppText variant="label" tone="white">
                Camera
              </AppText>
            </Pressable>
            <Pressable
              onPress={() => pick('library')}
              disabled={busy}
              style={({ pressed }) => [
                styles.pickButton,
                { backgroundColor: colors.paper, borderColor: colors.line, borderWidth: 1, opacity: pressed || busy ? 0.7 : 1 },
              ]}
            >
              <Ionicons name="images-outline" size={15} color={colors.ink} />
              <AppText variant="label" tone="ink">
                Library
              </AppText>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 7 },
  previewWrap: { position: 'relative', borderRadius: 14, overflow: 'hidden' },
  preview: { width: '100%', height: 190, borderRadius: 14 },
  remove: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 14,
    padding: 18,
    alignItems: 'center',
    gap: 8,
  },
  center: { textAlign: 'center' },
  buttons: { flexDirection: 'row', gap: 8, marginTop: 2 },
  pickButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
});
