import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Pressable, Animated } from 'react-native';
import { Play, Pause, RotateCcw, CheckCircle } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import { updateWidgetData } from '@/utils/widgetUtils';
import { Platform } from 'react-native';
import { v4 as uuidv4 } from 'uuid';
import * as Haptics from 'expo-haptics';

interface FocusTimerWidgetProps {
  compact?: boolean;
  onPress?: () => void;
}

export default function FocusTimerWidget({ compact = false, onPress }: FocusTimerWidgetProps) {
  const { userPreferences, addFocusSession, currentPhase } = useAppStore();
  const [duration, setDuration] = useState(userPreferences.focusTimerDuration * 60); // in seconds
  const [timeLeft, setTimeLeft] = useState(duration);
  const [isActive, setIsActive] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  
  const progressAnimation = useRef(new Animated.Value(0)).current;
  
  // Timer logic
  useEffect(() => {
    let interval: number | null = null;
    
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(time => time - 1);
      }, 1000);
    } else if (timeLeft === 0 && !isCompleted && isActive) {
      setIsActive(false);
      setIsCompleted(true);
      
      // Record completed session
      const session = {
        id: uuidv4(),
        date: new Date().toISOString(),
        duration: duration / 60, // convert back to minutes
        completed: true,
        phase: currentPhase
      };
      
      addFocusSession(session);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timeLeft, isCompleted, duration, addFocusSession, currentPhase]);
  
  // Animate progress bar
  useEffect(() => {
    Animated.timing(progressAnimation, {
      toValue: 1 - (timeLeft / duration),
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [timeLeft, duration, progressAnimation]);
  
  // Update widget data
  useEffect(() => {
    if (Platform.OS !== 'web') {
      updateWidgetData({
        focusTimerActive: isActive,
        focusTimerCompleted: isCompleted,
        focusTimeLeft: timeLeft,
        focusDuration: duration
      });
    }
  }, [isActive, isCompleted, timeLeft, duration]);
  
  // Toggle timer
  const toggleTimer = () => {
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      if (!isActive) {
        // Starting timer
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } else {
        // Pausing timer
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    }
    
    setIsActive(!isActive);
  };
  
  // Reset timer
  const resetTimer = () => {
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    setIsActive(false);
    setTimeLeft(duration);
    setIsCompleted(false);
  };
  
  // Format time as MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  // Get progress width for animation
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
  
  // Compact widget for small screens
  if (compact) {
    return (
      <Pressable style={styles.compactContainer} onPress={onPress}>
        <View style={styles.compactHeader}>
          <Text style={styles.compactTitle}>Focus Timer</Text>
          <Text 
            style={[
              styles.compactTime, 
              { color: isCompleted ? Colors.light.success : getPhaseColor() }
            ]}
          >
            {formatTime(timeLeft)}
          </Text>
        </View>
        
        <View style={styles.compactProgressContainer}>
          <Animated.View 
            style={[
              styles.progressBar,
              { 
                width: progressWidth, 
                backgroundColor: isCompleted ? Colors.light.success : getPhaseColor() 
              }
            ]} 
          />
        </View>
        
        <View style={styles.compactControls}>
          {isCompleted ? (
            <CheckCircle size={16} color={Colors.light.success} />
          ) : (
            <Pressable onPress={toggleTimer} style={styles.compactButton}>
              {isActive ? (
                <Pause size={16} color={getPhaseColor()} />
              ) : (
                <Play size={16} color={getPhaseColor()} />
              )}
            </Pressable>
          )}
          
          <Pressable onPress={resetTimer} style={styles.compactButton}>
            <RotateCcw size={16} color={Colors.light.subtext} />
          </Pressable>
        </View>
      </Pressable>
    );
  }
  
  // Full widget
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Focus Timer</Text>
        <Text style={styles.subtitle}>
          {isActive ? 'Stay focused' : isCompleted ? 'Great job!' : 'Ready to focus?'}
        </Text>
      </View>
      
      <View style={styles.timerContainer}>
        <Text 
          style={[
            styles.timerText, 
            { color: isCompleted ? Colors.light.success : getPhaseColor() }
          ]}
        >
          {formatTime(timeLeft)}
        </Text>
        
        <View style={styles.progressContainer}>
          <Animated.View 
            style={[
              styles.progressBar,
              { 
                width: progressWidth, 
                backgroundColor: isCompleted ? Colors.light.success : getPhaseColor() 
              }
            ]} 
          />
        </View>
      </View>
      
      <View style={styles.controlsContainer}>
        {isCompleted ? (
          <View style={styles.completedContainer}>
            <CheckCircle size={24} color={Colors.light.success} />
            <Text style={styles.completedText}>Focus session completed!</Text>
          </View>
        ) : (
          <>
            <Pressable 
              style={[
                styles.controlButton, 
                styles.primaryButton, 
                { backgroundColor: getPhaseColor() }
              ]} 
              onPress={toggleTimer}
            >
              {isActive ? (
                <>
                  <Pause size={20} color="white" />
                  <Text style={styles.buttonText}>Pause</Text>
                </>
              ) : (
                <>
                  <Play size={20} color="white" />
                  <Text style={styles.buttonText}>Start Focus</Text>
                </>
              )}
            </Pressable>
            
            <Pressable 
              style={[styles.controlButton, styles.secondaryButton]} 
              onPress={resetTimer}
            >
              <RotateCcw size={20} color={Colors.light.text} />
              <Text style={styles.secondaryButtonText}>Reset</Text>
            </Pressable>
          </>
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  header: {
    marginBottom: 16,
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
    marginBottom: 20,
  },
  timerText: {
    fontSize: 40,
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
    alignItems: 'center',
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
  completedContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  completedText: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.light.success,
  },
});
