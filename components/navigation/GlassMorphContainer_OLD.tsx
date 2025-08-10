import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import Animated, { useAnimatedStyle, interpolate } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import NavigationColors from '@/constants/navigationColors';
import { DayPhase } from '@/types';

interface GlassMorphContainerProps {
  children: React.ReactNode;
  phase: DayPhase;
  style?: any;
  animatedValue?: Animated.SharedValue<number>;
}

const GlassMorphContainer: React.FC<GlassMorphContainerProps> = ({
  children,
  phase,
  style,
  animatedValue,
}) => {
  const phaseColors = NavigationColors.phases[phase];
  
  const animatedContainerStyle = useAnimatedStyle(() => {
    if (!animatedValue) return {};
    
    return {
      transform: [
        {
          scale: interpolate(
            animatedValue.value,
            [0, 1],
            [0.95, 1],
            'clamp'
          )
        }
      ],
      opacity: interpolate(
        animatedValue.value,
        [0, 1],
        [0, 1],
        'clamp'
      ),
    };
  }, [animatedValue]);

  if (Platform.OS === 'ios') {
    return (
      <Animated.View style={[styles.container, animatedContainerStyle, style]}>        <BlurView
          style={styles.blurContainer}
          intensity={15}
          tint="light"
        >          <LinearGradient
            colors={phaseColors.gradient as [string, string]}
            style={styles.gradientOverlay}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
          <View style={styles.contentContainer}>
            {children}
          </View>
        </BlurView>
      </Animated.View>
    );
  }

  // Android fallback with transparent background
  return (
    <Animated.View style={[styles.container, animatedContainerStyle, style]}>      <LinearGradient
        colors={[
          phaseColors.background,
          `${phaseColors.active}20`,
        ] as [string, string]}
        style={[styles.blurContainer, styles.androidContainer]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.contentContainer}>
          {children}
        </View>
      </LinearGradient>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 30,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  blurContainer: {
    borderRadius: 30,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: NavigationColors.glass.light.border,
  },
  androidContainer: {
    backgroundColor: NavigationColors.glass.light.background,
  },
  gradientOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 30,
  },
  contentContainer: {
    borderRadius: 30,
    overflow: 'hidden',
  },
});

export default GlassMorphContainer;
