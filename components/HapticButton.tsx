import React from 'react';
import { Pressable, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { lightHaptics, mediumHaptics, heavyHaptics, vibrate } from '../utils/hapticUtils';

interface HapticButtonProps {
  title?: string; // Make title optional
  onPress: () => void;
  hapticType?: 'light' | 'medium' | 'heavy';
  vibrationPattern?: number | number[];
  style?: ViewStyle | ViewStyle[]; // Allow array of styles
  textStyle?: TextStyle;
  children?: React.ReactNode; // Add children prop
  disabled?: boolean; // Add disabled prop
}

const HapticButton: React.FC<HapticButtonProps> = ({
  title,
  onPress,
  hapticType = 'light',
  vibrationPattern,
  style,
  textStyle,
  children,
  disabled = false,
}) => {
  const handlePress = () => {
    if (disabled) return; // Prevent action if disabled

    // Trigger haptic feedback
    if (hapticType === 'light') {
      lightHaptics();
    } else if (hapticType === 'medium') {
      mediumHaptics();
    } else if (hapticType === 'heavy') {
      heavyHaptics();
    }

    // Trigger vibration if a pattern is provided
    if (vibrationPattern) {
      vibrate(vibrationPattern);
    }

    // Call the onPress handler
    onPress();
  };

  return (
    <Pressable
      style={[styles.button, ...(Array.isArray(style) ? style : [style]), disabled && styles.disabled]}
      onPress={handlePress}
      disabled={disabled}
    >
      {children ? children : <Text style={[styles.text, textStyle]}>{title}</Text>}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#007BFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  disabled: {
    backgroundColor: '#CCCCCC',
  },
});

export default HapticButton;