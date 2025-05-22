import React, { ReactNode } from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '@/constants/colors';
import { useAppStore } from '@/store/appStore';

interface TimeBasedBackgroundProps {
  children: ReactNode;
}

export default function TimeBasedBackground({ children }: TimeBasedBackgroundProps) {
  const { currentPhase } = useAppStore();
  
  // Get gradient colors based on current phase
  const getGradientColors = (): readonly [string, string, string] => {
    switch (currentPhase) {
      case 'morning':
        return Colors.gradients.morning;
      case 'work':
        return Colors.gradients.work;
      case 'evening':
        return Colors.gradients.evening;
      case 'night':
        return Colors.gradients.night;
      case 'noon':
        return Colors.gradients.noon;
      default:
        // Default to morning colors
        return Colors.gradients.morning;
    }
  };
  
  // Get background color based on current phase
  const getBackgroundColor = (): string => {
    switch (currentPhase) {
      case 'morning':
        return Colors.light.morning.background;
      case 'work':
        return Colors.light.work.background;
      case 'evening':
        return Colors.light.evening.background;
      case 'night':
        return Colors.light.night.background;
      case 'noon':
        return Colors.light.noon.background;
      default:
        return Colors.light.background;
    }
  };
  
  return (
    <View style={[styles.container, { backgroundColor: getBackgroundColor() }]}>
      <LinearGradient
        colors={getGradientColors()}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 0.6 }}
      />
      <View style={styles.content}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  gradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: 300,
  },
  content: {
    flex: 1,
  },
});
