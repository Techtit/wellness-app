import * as Haptics from 'expo-haptics';
import { Platform, Vibration } from 'react-native';

// Haptic feedback utilities
export const lightHaptics = () => {
  if (Platform.OS !== 'web') {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }
};

export const mediumHaptics = () => {
  if (Platform.OS !== 'web') {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }
};

export const heavyHaptics = () => {
  if (Platform.OS !== 'web') {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  }
};

// Vibration utilities
export const vibrate = (pattern: number | number[], repeat: boolean = false) => {
  if (Platform.OS === 'android') {
    Vibration.vibrate(pattern, repeat);
  }
};

export const stopVibration = () => {
  if (Platform.OS === 'android') {
    Vibration.cancel();
  }
};