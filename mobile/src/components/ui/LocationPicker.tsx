import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { AppText } from './AppText';

export interface PickedLocation {
  lat: number;
  lng: number;
  label: string;
}

export function LocationPicker({
  value,
  onChange,
}: {
  value: PickedLocation | null;
  onChange: (value: PickedLocation | null) => void;
}) {
  const { colors } = useTheme();
  const [busy, setBusy] = useState(false);

  const locate = async () => {
    try {
      setBusy(true);
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Location permission needed', 'Allow location access to tag where the issue is.');
        return;
      }
      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const lat = Number(position.coords.latitude.toFixed(6));
      const lng = Number(position.coords.longitude.toFixed(6));
      onChange({ lat, lng, label: `${lat.toFixed(5)}, ${lng.toFixed(5)}` });
    } catch (error) {
      Alert.alert('Could not get location', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <AppText variant="label" tone="ink">
        GPS location
      </AppText>
      <Pressable
        onPress={locate}
        disabled={busy}
        style={({ pressed }) => [
          styles.box,
          {
            backgroundColor: value ? colors.waterTint : colors.paper,
            borderColor: value ? colors.water : colors.line,
            opacity: pressed || busy ? 0.75 : 1,
          },
        ]}
      >
        <Ionicons name={value ? 'location' : 'location-outline'} size={20} color={colors.water} />
        <View style={styles.text}>
          <AppText variant="small" tone={value ? 'ink' : 'muted'}>
            {busy ? 'Getting your location…' : value ? value.label : 'Tap to use your current location'}
          </AppText>
          {value ? (
            <AppText variant="caption" tone="muted">
              Tagged to this report
            </AppText>
          ) : null}
        </View>
        {value ? (
          <Pressable onPress={() => onChange(null)} hitSlop={8}>
            <Ionicons name="close-circle" size={20} color={colors.faint} />
          </Pressable>
        ) : (
          <Ionicons name="chevron-forward" size={18} color={colors.faint} />
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 7 },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  text: { flex: 1, gap: 1 },
});
