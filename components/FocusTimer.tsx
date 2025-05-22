import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Play, Pause, RotateCcw } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '@/store/appStore';
import HapticButton from './HapticButton';

interface FocusTimerProps {
  defaultDuration?: number; // in minutes
  onComplete?: () => void;
  compact?: boolean;
}

export default function FocusTimer({ 
  defaultDuration = 25, 
  onComplete,
  compact = false
}: FocusTimerProps) {
  const { currentPhase } = useAppStore();
  const [duration, setDuration] = useState(defaultDuration * 60); // convert to seconds
  const [timeLeft, setTimeLeft] = useState(duration);
  const [isActive, setIsActive] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  
  const progressAnimation = useRef(new Animated.Value(0)).current;
  
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(time => time - 1);
      }, 1000);
    } else if (timeLeft === 0 && !isCompleted) {
      setIsActive(false);
      setIsCompleted(true);
      if (onComplete) onComplete();
      
      // Provide haptic feedback on completion
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timeLeft, isCompleted, onComplete]);
  
  useEffect(() => {
    // Animate progress bar
    Animated.timing(progressAnimation, {
      toValue: 1 - (timeLeft / duration),
      duration: 1000,
      useNativeDriver: false,
    }).start();
  }, [timeLeft, duration, progressAnimation]);
  
  const toggleTimer = () => {
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync();
    }
    setIsActive(!isActive);
  };
  
  const resetTimer = () => {
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync();
    }
    setIsActive(false);
    setTimeLeft(duration);
    setIsCompleted(false);
  };
  
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  const progressWidth = progressAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });
  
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
  
  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <View style={styles.compactHeader}>
          <Text style={styles.compactTitle}>Focus Timer</Text>
          <Text style={[styles.compactTime, { color: getPhaseColor() }]}>{formatTime(timeLeft)}</Text>
        </View>
        
        <View style={styles.compactProgressContainer}>
          <Animated.View 
            style={[
              styles.progressBar,
              { width: progressWidth, backgroundColor: getPhaseColor() }
            ]} 
          />
        </View>
        
        <View style={styles.compactControls}>
          <HapticButton
            title={isActive ? 'Pause' : 'Start'}
            onPress={toggleTimer}
            hapticType="medium"
            style={styles.compactButton}
            textStyle={styles.buttonText}
          />
          
          <HapticButton
            title="Reset"
            onPress={resetTimer}
            hapticType="light"
            style={styles.secondaryButton}
            textStyle={styles.secondaryButtonText}
          />
        </View>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Focus Timer</Text>
        <Text style={styles.subtitle}>
          {isActive ? 'Stay focused' : isCompleted ? 'Great job!' : 'Ready to focus?'}
        </Text>
      </View>
      
      <View style={styles.timerContainer}>
        <Text style={[styles.timerText, { color: getPhaseColor() }]}>{formatTime(timeLeft)}</Text>
        
        <View style={styles.progressContainer}>
          <Animated.View 
            style={[
              styles.progressBar,
              { width: progressWidth, backgroundColor: getPhaseColor() }
            ]} 
          />
        </View>
      </View>
      
      <View style={styles.controlsContainer}>
        <HapticButton
          title={isActive ? 'Pause' : 'Start Focus'}
          onPress={toggleTimer}
          hapticType="medium"
          style={styles.primaryButton}
          textStyle={styles.buttonText}
        />
        
        <HapticButton
          title="Reset"
          onPress={resetTimer}
          hapticType="light"
          style={styles.secondaryButton}
          textStyle={styles.secondaryButtonText}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 20,
    marginVertical: 8,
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
    marginVertical: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  header: {
    marginBottom: 20,
  },
  compactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 4,
  },
  compactTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.light.subtext,
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  timerText: {
    fontSize: 48,
    fontWeight: '300',
    color: Colors.light.text,
    marginBottom: 16,
  },
  compactTime: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.light.primary,
  },
  progressContainer: {
    height: 8,
    backgroundColor: Colors.light.border,
    borderRadius: 4,
    width: '100%',
    overflow: 'hidden',
  },
  compactProgressContainer: {
    height: 4,
    backgroundColor: Colors.light.border,
    borderRadius: 2,
    width: '100%',
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBar: {
    height: '100%',
    backgroundColor: Colors.light.primary,
    borderRadius: 4,
  },
  controlsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  compactControls: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  controlButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  compactButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.background,
  },
  primaryButton: {
    backgroundColor: Colors.light.primary,
  },
  secondaryButton: {
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
  },
});
