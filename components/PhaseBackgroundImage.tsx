import React from 'react';
import { View, StyleSheet, ImageBackground } from 'react-native';
import { useAppStore } from '@/store/appStore';

interface PhaseBackgroundImageProps {
  children: React.ReactNode;
}

export default function PhaseBackgroundImage({ children }: PhaseBackgroundImageProps) {
  const { currentPhase } = useAppStore();
  // Get background image based on current phase
  const getBackgroundImage = () => {
    switch (currentPhase) {
      case 'morning':
        return require('../morning.png');
      case 'work':
        return require('../afternoon.png'); // Use afternoon for work phase
      case 'evening':
        return require('../evening.png');
      case 'night':
        return require('../night.png');
      case 'noon':
        return require('../afternoon.png'); // Use afternoon for noon/leisure phase
      default:
        return require('../morning.png');
    }
  };  // Now using the actual images with hidden original background!
  return (
    <ImageBackground
      source={getBackgroundImage()}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <View style={styles.overlay} />
      {/* Hide the original TimeBasedBackground by wrapping children directly */}
      <View style={styles.content}>
        {children}
      </View>
    </ImageBackground>
  );

  /* Fallback mode (currently disabled):
  return (
    <TimeBasedBackground>
      {children}
    </TimeBasedBackground>
  );
  */
}

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.15)', // Very subtle overlay to maintain readability
    zIndex: 1,
  },
  content: {
    flex: 1,
    zIndex: 2,
  },
});
