import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Pressable, 
  Alert,
  Animated,
  Dimensions 
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Sunrise, RotateCcw, X, Moon, Sun, Coffee, Sunset } from 'lucide-react-native';
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import { scheduleAlarmNotification, scheduleNextDayAlarm } from '@/utils/sleepUtils';
import { formatTime } from '@/utils/dateUtils';
import { getCurrentDayPhase } from '@/utils/dateUtils';
import PhaseBackgroundImage from '@/components/PhaseBackgroundImage';
import { stopGlobalAlarmSound } from '@/app/_layout';
import type { DayPhase } from '@/types';

const { width, height } = Dimensions.get('window');

export default function AlarmRingScreen() {
  const { userPreferences, setAlarmStatus } = useAppStore();
  const insets = useSafeAreaInsets();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [currentPhase, setCurrentPhase] = useState<DayPhase>('morning');
  const soundRef = useRef<Audio.Sound | null>(null);
  const vibrationIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  
  // Animation values
  const scaleAnim = React.useRef(new Animated.Value(1)).current;
  const pulseAnim = React.useRef(new Animated.Value(1)).current;
  
  // Phase-aware configuration
  const getPhaseConfig = (phase: DayPhase) => {
    switch (phase) {
      case 'morning':
        return {
          icon: Sunrise,
          iconColor: '#FFA500',
          greeting: 'Good Morning!',
          subtitle: 'Time to start your day with intention',
          backgroundColor: '#1a1a2e',
          accentColor: '#FFA500'
        };
      case 'work':
        return {
          icon: Coffee,
          iconColor: '#4A90E2',
          greeting: 'Time to Focus!',
          subtitle: 'Ready to tackle your goals',
          backgroundColor: '#1a2e1a',
          accentColor: '#4A90E2'
        };
      case 'noon':
        return {
          icon: Sun,
          iconColor: '#FFD700',
          greeting: 'Midday Break!',
          subtitle: 'Time for a refreshing pause',
          backgroundColor: '#2e2e1a',
          accentColor: '#FFD700'
        };
      case 'evening':
        return {
          icon: Sunset,
          iconColor: '#FF6B6B',
          greeting: 'Good Evening!',
          subtitle: 'Time to unwind and reflect',
          backgroundColor: '#2e1a1a',
          accentColor: '#FF6B6B'
        };
      case 'night':
        return {
          icon: Moon,
          iconColor: '#9B59B6',
          greeting: 'Time to Rest!',
          subtitle: 'Let your mind and body recharge',
          backgroundColor: '#1a1a2e',
          accentColor: '#9B59B6'
        };
      default:
        return {
          icon: Sunrise,
          iconColor: '#FFA500',
          greeting: 'Good Morning!',
          subtitle: 'Time to start your day with intention',
          backgroundColor: '#1a1a2e',
          accentColor: '#FFA500'
        };
    }
  };
  
  const phaseConfig = getPhaseConfig(currentPhase);
    // Start continuous vibration for alarm
  const startAlarmVibration = () => {
    if (userPreferences.enableAlarmVibration) {
      console.log('🔊 Starting alarm vibration');
      
      // Initial sequence of heavy vibrations
      const initialVibrationSequence = async () => {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy), 200);
        setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy), 400);
      };
      
      initialVibrationSequence();
      
      // Set up continuous vibration pattern - heavy vibration every 1.5 seconds
      vibrationIntervalRef.current = setInterval(() => {
        // Double vibration for more intensity
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy), 150);
      }, 1500);
    }
  };
  
  // Stop continuous vibration
  const stopAlarmVibration = () => {
    if (vibrationIntervalRef.current) {
      console.log('🔇 Stopping alarm vibration');
      clearInterval(vibrationIntervalRef.current);
      vibrationIntervalRef.current = null;
    }
  };
    // Update current time and phase every second
  useEffect(() => {
    // Set initial phase
    setCurrentPhase(getCurrentDayPhase(userPreferences));
    
    const interval = setInterval(() => {
      setCurrentTime(new Date());
      setCurrentPhase(getCurrentDayPhase(userPreferences));
    }, 1000);
    
    return () => clearInterval(interval);
  }, [userPreferences]);
    // Load and play alarm sound (only if not already playing from notification)
  useEffect(() => {
    const checkAndStartSound = async () => {
      // Add a small delay to check if sound is already playing from notification
      setTimeout(async () => {
        // If no sound is playing from the notification system, start it here
        if (!soundRef.current) {
          try {
            console.log('🔊 Starting alarm sound from ring screen (fallback)');
            
            // Configure audio mode for alarm
            await Audio.setAudioModeAsync({
              allowsRecordingIOS: false,
              staysActiveInBackground: true,
              playsInSilentModeIOS: true,
              shouldDuckAndroid: true,
              playThroughEarpieceAndroid: false,
            });
            
            // Load the alarm sound
            const { sound } = await Audio.Sound.createAsync(
              require('@/assets/sounds/br_1.mp3'),
              {
                shouldPlay: true,
                isLooping: true,
                volume: 1.0,
              }
            );
            
            soundRef.current = sound;
          } catch (error) {
            console.error('Failed to load alarm sound:', error);
          }
        } else {
          console.log('🔊 Alarm sound already playing from notification');
        }
      }, 500); // 500ms delay to allow notification sound to start
    };
      checkAndStartSound();
    
    // Start alarm vibration when screen loads
    startAlarmVibration();
    
    // Cleanup function to stop sound and vibration when component unmounts
    return () => {
      if (soundRef.current) {
        soundRef.current.unloadAsync();
      }
      stopAlarmVibration();
    };
  }, []);
  
  // Animate the alarm ring
  useEffect(() => {
    // Pulse animation for the sun icon
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    
    pulse.start();
    
    return () => pulse.stop();
  }, []);  const handleSnooze = async () => {
    try {
      // Stop vibration first
      stopAlarmVibration();
      
      // Stop both local and global alarm sounds
      if (soundRef.current) {
        await soundRef.current.stopAsync();
        await soundRef.current.unloadAsync();
      }
      await stopGlobalAlarmSound();
      
      // Provide haptic feedback
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      
      // Schedule another alarm in 9 minutes
      const snoozeTime = new Date();
      snoozeTime.setMinutes(snoozeTime.getMinutes() + 9);
      
      const notificationId = await scheduleAlarmNotification(snoozeTime);
      
      if (notificationId) {
        setAlarmStatus({ isScheduled: true, nextAlarmTime: snoozeTime });
        Alert.alert('Snoozed', 'Alarm will ring again in 9 minutes', [
          { text: 'OK', onPress: () => router.back() }
        ]);
      } else {
        throw new Error('Failed to schedule snooze alarm');
      }
    } catch (error) {
      console.error('Error snoozing alarm:', error);
      Alert.alert('Error', 'Failed to snooze alarm. Please check your settings.');
    }
  };  const handleDismiss = async () => {
    try {
      // Stop vibration first
      stopAlarmVibration();
      
      // Stop both local and global alarm sounds
      if (soundRef.current) {
        await soundRef.current.stopAsync();
        await soundRef.current.unloadAsync();
      }
      await stopGlobalAlarmSound();
      
      // Provide haptic feedback
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      
      // Schedule next day's alarm if smart alarm is enabled
      if (userPreferences.enableSmartWakeup && userPreferences.alarmWindowStart && userPreferences.alarmWindowEnd) {
        // Schedule next day's alarm using the enhanced function
        const scheduledTime = await scheduleNextDayAlarm(
          userPreferences.alarmWindowStart,
          userPreferences.alarmWindowEnd,
          userPreferences.wakeDays || [0, 1, 2, 3, 4, 5, 6] // Default to every day if not set
        );
        
        if (scheduledTime) {
          setAlarmStatus({ isScheduled: true, nextAlarmTime: scheduledTime });
        } else {
          setAlarmStatus({ isScheduled: false, nextAlarmTime: null });
        }
      } else {
        setAlarmStatus({ isScheduled: false, nextAlarmTime: null });
      }
      
      // Navigate back
      router.back();
    } catch (error) {
      console.error('Error dismissing alarm:', error);
      // Still navigate back even if scheduling fails
      router.back();
    }
  };
  
  const animatePress = (callback: () => void) => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start(callback);
  };
    return (
    <PhaseBackgroundImage>
      <StatusBar style="light" />
      
      {/* Phase-aware overlay */}
      <View style={[styles.background, { backgroundColor: phaseConfig.backgroundColor }]} />
      
      {/* Content */}
      <View style={[styles.content, { paddingTop: insets.top + 60 }]}>
        
        {/* Phase-aware Icon with Pulse Animation */}
        <Animated.View 
          style={[
            styles.iconContainer,
            { transform: [{ scale: pulseAnim }] }
          ]}
        >
          <phaseConfig.icon size={120} color={phaseConfig.iconColor} />
        </Animated.View>
        
        {/* Time Display */}
        <Text style={styles.timeText}>
          {formatTime(currentTime)}
        </Text>
        
        {/* Phase-aware Message */}
        <View style={styles.messageContainer}>
          <Text style={[styles.greetingText, { color: phaseConfig.accentColor }]}>
            {phaseConfig.greeting}
          </Text>
          <Text style={styles.subtitleText}>{phaseConfig.subtitle}</Text>
        </View>
        
        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          
          {/* Snooze Button */}
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <Pressable
              style={styles.snoozeButton}
              onPress={() => animatePress(handleSnooze)}
            >
              <RotateCcw size={24} color="#666" />
              <Text style={styles.snoozeButtonText}>Snooze 9m</Text>
            </Pressable>
          </Animated.View>
          
          {/* Dismiss Button */}
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <Pressable
              style={[styles.dismissButton, { backgroundColor: phaseConfig.accentColor }]}
              onPress={() => animatePress(handleDismiss)}
            >
              <X size={24} color="white" />
              <Text style={styles.dismissButtonText}>Dismiss</Text>
            </Pressable>
          </Animated.View>
          
        </View>
        
      </View>
    </PhaseBackgroundImage>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.3,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  iconContainer: {
    marginBottom: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeText: {
    fontSize: 64,
    fontWeight: '300',
    color: 'white',
    marginBottom: 20,
    letterSpacing: 2,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  messageContainer: {
    alignItems: 'center',
    marginBottom: 60,
  },
  greetingText: {
    fontSize: 32,
    fontWeight: '600',
    marginBottom: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },  subtitleText: {
    fontSize: 16,
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 24,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 20,
  },
  snoozeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 25,
    paddingVertical: 16,
    paddingHorizontal: 24,
    minWidth: 140,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },  snoozeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
  dismissButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 25,
    paddingVertical: 16,
    paddingHorizontal: 24,
    minWidth: 140,
  },
  dismissButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});
