import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Animated } from 'react-native';
import { Wind } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import { updateWidgetData } from '@/utils/widgetUtils';
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

interface BreathingExerciseWidgetProps {
  compact?: boolean;
  onPress?: () => void;
}

export default function BreathingExerciseWidget({ 
  compact = false,
  onPress
}: BreathingExerciseWidgetProps) {
  const [active, setActive] = useState(false);
  const [step, setStep] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [count, setCount] = useState(0);
  const { currentPhase } = useAppStore();
  
  const breathAnimation = useRef(new Animated.Value(1)).current;
  const opacityAnimation = useRef(new Animated.Value(0.3)).current;
  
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
    opacityAnimation.setValue(0.3);
    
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
    Animated.parallel([
      Animated.timing(breathAnimation, {
        toValue: 1.5,
        duration: 4000,
        useNativeDriver: true
      }),
      Animated.timing(opacityAnimation, {
        toValue: 1,
        duration: 4000,
        useNativeDriver: true
      })
    ]).start(() => {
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
    Animated.parallel([
      Animated.timing(breathAnimation, {
        toValue: 1,
        duration: 4000,
        useNativeDriver: true
      }),
      Animated.timing(opacityAnimation, {
        toValue: 0.3,
        duration: 4000,
        useNativeDriver: true
      })
    ]).start(() => {
      if (active) {
        setCount(prev => prev + 1);
        
        // Stop after 3 cycles
        if (count >= 2) {
          stopExercise();
        } else {
          animateInhale();
        }
      }
    });
  };
  
  // Update widget data
  useEffect(() => {
    if (Platform.OS !== 'web') {
      updateWidgetData({
        breathingActive: active,
        breathingStep: step,
        breathingCount: count
      });
    }
  }, [active, step, count]);
  
  // Get instruction text
  const getInstructionText = () => {
    switch (step) {
      case 'inhale':
        return 'Inhale...';
      case 'hold':
        return 'Hold...';
      case 'exhale':
        return 'Exhale...';
      default:
        return 'Inhale...';
    }
  };
  
  // Compact widget for small screens
  if (compact) {
    return (
      <Pressable
        style={[
          styles.compactContainer,
          { borderColor: active ? getPhaseColor() : Colors.light.border }
        ]}
        onPress={active ? stopExercise : startExercise}
      >
        <View style={styles.compactContent}>
          <Animated.View
            style={{
              transform: [{ scale: breathAnimation }],
              opacity: opacityAnimation
            }}
          >
            <Wind size={16} color={getPhaseColor()} />
          </Animated.View>
          
          <View style={styles.compactTextContainer}>
            <Text style={styles.compactTitle}>Breathing</Text>
            {active && (
              <Text style={[styles.compactInstruction, { color: getPhaseColor() }]}>
                {getInstructionText()}
              </Text>
            )}
          </View>
        </View>
      </Pressable>
    );
  }
  
  // Full widget
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Breathing Exercise</Text>
        <Wind size={20} color={getPhaseColor()} />
      </View>
      
      <Text style={styles.description}>
        Take a moment to breathe and center yourself
      </Text>
      
      <View style={styles.exerciseContainer}>
        {active ? (
          <View style={styles.activeExercise}>
            <Animated.View 
              style={[
                styles.breathCircle,
                { 
                  transform: [{ scale: breathAnimation }],
                  backgroundColor: `${getPhaseColor()}20`,
                  borderColor: getPhaseColor(),
                  opacity: opacityAnimation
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
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  compactContainer: {
    backgroundColor: Colors.light.card,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.light.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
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
    color: Colors.light.text,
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
  compactContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  compactTextContainer: {
    flex: 1,
  },
  compactTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.text,
  },
  compactInstruction: {
    fontSize: 12,
    color: Colors.light.primary,
    marginTop: 4,
  },
});
