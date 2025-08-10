import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Animated, Platform } from 'react-native';
import { Wind } from 'lucide-react-native';
import Colors, { getPhaseCardColor, getPhaseCardTextColor } from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import * as Haptics from 'expo-haptics';

interface BreathingExerciseProps {
  compact?: boolean;
  title?: string;
  description?: string;
}

export default function BreathingExercise({ 
  compact = false,
  title = "Breathing Exercise",
  description = "Take a moment to breathe and center yourself"
}: BreathingExerciseProps) {
  const [active, setActive] = useState(false);
  const [step, setStep] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [count, setCount] = useState(0);
  const { currentPhase } = useAppStore();
  
  // Get phase-aware colors
  const cardColor = getPhaseCardColor(currentPhase);
  const textColor = getPhaseCardTextColor(currentPhase);
  
  const breathAnimation = useRef(new Animated.Value(1)).current;
  const fadeAnimation = useRef(new Animated.Value(1)).current;
  
  // Get phase color
  const getPhaseColor = () => {
    switch (currentPhase) {
      case 'morning':
        return Colors.light.morning.primary;
      case 'work':
        return Colors.light.work.primary;
      case 'evening':
        return Colors.light.evening.primary;
      default:
        return Colors.light.primary;
    }
  };
  
  // Start breathing exercise
  const startExercise = () => {
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    setActive(true);
    setStep('inhale');
    setCount(0);
    
    // Reset animations
    breathAnimation.setValue(1);
    fadeAnimation.setValue(1);
    
    // Start inhale animation
    animateInhale();
  };
  
  // Stop breathing exercise
  const stopExercise = () => {
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    setActive(false);
    Animated.timing(breathAnimation, { 
      toValue: 1, 
      duration: 300,
      useNativeDriver: true 
    }).start();
  };
  
  // Animate inhale
  const animateInhale = () => {
    setStep('inhale');
    Animated.timing(breathAnimation, {
      toValue: 1.5,
      duration: 4000,
      useNativeDriver: true
    }).start(() => {
      if (active) animateHold();
    });
  };
  
  // Animate hold
  const animateHold = () => {
    setStep('hold');
    Animated.timing(breathAnimation, {
      toValue: 1.5,
      duration: 4000,
      useNativeDriver: true
    }).start(() => {
      if (active) animateExhale();
    });
  };
  
  // Animate exhale
  const animateExhale = () => {
    setStep('exhale');
    Animated.timing(breathAnimation, {
      toValue: 1,
      duration: 4000,
      useNativeDriver: true
    }).start(() => {
      if (active) {
        setCount(prev => {
          const newCount = prev + 1;
          
          // Stop after 3 cycles (count 0, 1, 2 = 3 cycles)
          if (newCount >= 3) {
            stopExercise();
          } else {
            // Use setTimeout to ensure state update completes before next animation
            setTimeout(() => animateInhale(), 50);
          }
          
          return newCount;
        });
      }
    });
  };
  
  // Get instruction text
  const getInstructionText = () => {
    switch (step) {
      case 'inhale':
        return 'Inhale slowly...';
      case 'hold':
        return 'Hold...';
      case 'exhale':
        return 'Exhale slowly...';
      default:
        return 'Inhale slowly...';
    }
  };
  
  // Compact version
  if (compact) {
    return (
      <View style={[styles.compactContainer, { backgroundColor: cardColor }]}>
        <Text style={[styles.compactTitle, { color: textColor }]}>Breathing Exercise</Text>
        <Text style={styles.compactSubtitle}>Take a moment to breathe and center yourself</Text>
        
        {active ? (
          <View style={styles.compactActiveState}>
            <Text style={[styles.compactInstruction, { color: getPhaseColor() }]}>
              {getInstructionText()}
            </Text>
            <Pressable 
              style={[styles.compactStopButton, { backgroundColor: getPhaseColor() }]}
              onPress={stopExercise}
            >
              <Text style={styles.compactButtonText}>Stop</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable 
            style={[styles.compactStartButton, { backgroundColor: getPhaseColor() }]}
            onPress={startExercise}
          >
            <Text style={styles.compactButtonText}>Start{'\n'}Breathing</Text>
          </Pressable>
        )}
      </View>
    );
  }
  
  return (
    <View style={[styles.container, { backgroundColor: cardColor }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: textColor }]}>{title}</Text>
        <Wind size={20} color={getPhaseColor()} />
      </View>
      
      <Text style={styles.description}>{description}</Text>
      
      <View style={styles.exerciseContainer}>
        {active ? (
          <View style={styles.activeExercise}>
            <Animated.View 
              style={[
                styles.breathCircle,
                { 
                  transform: [{ scale: breathAnimation }],
                  backgroundColor: `${getPhaseColor()}20`,
                  borderColor: getPhaseColor()
                }
              ]}
            >
              <Text style={[styles.instructionText, { color: getPhaseColor() }]}>
                {getInstructionText()}
              </Text>
            </Animated.View>
            
            <Pressable
              style={[styles.stopButton, { backgroundColor: getPhaseColor() }]}
              onPress={stopExercise}
            >
              <Text style={styles.buttonText}>Stop</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable
            style={[styles.startButton, { backgroundColor: getPhaseColor() }]}
            onPress={startExercise}
          >
            <Text style={styles.buttonText}>Start Breathing</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  description: {
    fontSize: 14,
    color: Colors.light.subtext,
    marginBottom: 16,
  },
  exerciseContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 150,
  },
  activeExercise: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  breathCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    marginBottom: 16,
  },
  instructionText: {
    fontSize: 16,
    fontWeight: '500',
  },
  startButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    backgroundColor: Colors.light.primary,
  },
  stopButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    backgroundColor: Colors.light.primary,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  compactContainer: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  compactTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  compactSubtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 16,
  },
  compactActiveState: {
    alignItems: 'center',
    gap: 12,
  },
  compactInstruction: {
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  compactStartButton: {
    borderRadius: 25,
    paddingVertical: 12,
    paddingHorizontal: 24,
    width: '100%',
  },
  compactStopButton: {
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  compactButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 18,
  },
  compactContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  compactTextContainer: {
    flex: 1,
  },
});
