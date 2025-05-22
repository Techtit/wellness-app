import React, { useEffect, useRef, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Animated, 
  Easing, 
  Pressable, 
  Dimensions,
  Platform
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Bell, Sun, Moon, X } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useAppStore } from '@/store/appStore';

interface AlarmRingScreenProps {
  onDismiss: () => void;
  onSnooze: () => void;
}

export default function AlarmRingScreen({ onDismiss, onSnooze }: AlarmRingScreenProps) {
  const { userPreferences } = useAppStore();
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Animation values
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const rippleAnim = useRef(new Animated.Value(0)).current;
  const buttonScaleAnim = useRef(new Animated.Value(0)).current;
  
  // Update current time every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    
    return () => clearInterval(interval);
  }, []);
  
  // Start animations
  useEffect(() => {
    // Pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true
        })
      ])
    ).start();
    
    // Rotation animation
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 12000,
        easing: Easing.linear,
        useNativeDriver: true
      })
    ).start();
    
    // Glow animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false
        }),
        Animated.timing(glowAnim, {
          toValue: 0.5,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false
        })
      ])
    ).start();
    
    // Ripple animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(rippleAnim, {
          toValue: 1,
          duration: 3000,
          easing: Easing.out(Easing.ease),
          useNativeDriver: false
        }),
        Animated.timing(rippleAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: false
        })
      ])
    ).start();
    
    // Button animation
    Animated.timing(buttonScaleAnim, {
      toValue: 1,
      duration: 800,
      easing: Easing.elastic(1),
      useNativeDriver: true
    }).start();
    
    // Haptic feedback pattern
    if (Platform.OS !== 'web') {
      const hapticInterval = setInterval(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }, 2000);
      
      return () => clearInterval(hapticInterval);
    }
  }, []);
  
  // Format time as HH:MM
  const formatTime = (date: Date) => {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };
  
  // Determine if it's morning or night
  const isMorning = currentTime.getHours() >= 5 && currentTime.getHours() < 12;
  
  // Interpolate rotation
  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg']
  });
  
  // Interpolate ripple scale and opacity
  const rippleScale = rippleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.2, 2]
  });
  
  const rippleOpacity = rippleAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0.5, 0]
  });
  
  // Handle dismiss with haptic feedback
  const handleDismiss = () => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    onDismiss();
  };
  
  // Handle snooze with haptic feedback
  const handleSnooze = () => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
    onSnooze();
  };
  
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={isMorning 
          ? [Colors.light.morning.background, Colors.light.morning.primary, Colors.light.morning.secondary]
          : [Colors.light.evening.background, Colors.light.evening.primary, Colors.light.evening.secondary]
        }
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />
      
      {/* Ripple effect */}
      <Animated.View 
        style={[
          styles.ripple,
          {
            transform: [{ scale: rippleScale }],
            opacity: rippleOpacity,
            backgroundColor: isMorning 
              ? Colors.light.morning.primary 
              : Colors.light.evening.primary
          }
        ]}
      />
      
      {/* Rotating background elements */}
      <Animated.View 
        style={[
          styles.rotatingElements,
          { transform: [{ rotate }] }
        ]}
      >
        {Array.from({ length: 12 }).map((_, index) => {
          const angle = (Math.PI * 2 * index) / 12;
          const radius = Dimensions.get('window').width * 0.4;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;
          
          return (
            <View
              key={index}
              style={[
                styles.rotatingElement,
                {
                  left: x + radius,
                  top: y + radius,
                  backgroundColor: index % 3 === 0
                    ? (isMorning ? Colors.light.morning.primary : Colors.light.evening.primary)
                    : index % 3 === 1
                      ? (isMorning ? Colors.light.morning.secondary : Colors.light.evening.secondary)
                      : (isMorning ? Colors.light.morning.accent : Colors.light.evening.accent)
                }
              ]}
            />
          );
        })}
      </Animated.View>
      
      <View style={styles.content}>
        {/* Time display */}
        <Animated.View 
          style={[
            styles.timeContainer,
            { transform: [{ scale: pulseAnim }] }
          ]}
        >
          <Text style={styles.timeLabel}>Wake Up Time</Text>
          <Text style={styles.time}>{formatTime(currentTime)}</Text>
          
          <View style={styles.iconContainer}>
            {isMorning ? (
              <Sun size={32} color={Colors.light.morning.primary} />
            ) : (
              <Moon size={32} color={Colors.light.evening.primary} />
            )}
          </View>
          
          <Animated.View 
            style={[
              styles.alarmIconContainer,
              { transform: [{ scale: pulseAnim }] }
            ]}
          >
            <Bell 
              size={40} 
              color={isMorning ? Colors.light.morning.primary : Colors.light.evening.primary} 
            />
          </Animated.View>
          
          <Text style={styles.wakeupMessage}>
            {isMorning 
              ? "Good morning! It's time to start your day."
              : "Time to wake up! Your evening alarm is ringing."}
          </Text>
        </Animated.View>
        
        {/* Action buttons */}
        <View style={styles.buttonsContainer}>
          <Animated.View style={{ transform: [{ scale: buttonScaleAnim }] }}>
            <Pressable 
              style={[styles.button, styles.snoozeButton]}
              onPress={handleSnooze}
            >
              <Text style={styles.snoozeButtonText}>Snooze</Text>
            </Pressable>
          </Animated.View>
          
          <Animated.View style={{ transform: [{ scale: buttonScaleAnim }] }}>
            <Pressable 
              style={[styles.button, styles.dismissButton]}
              onPress={handleDismiss}
            >
              <Text style={styles.dismissButtonText}>Dismiss</Text>
            </Pressable>
          </Animated.View>
        </View>
      </View>
      
      {/* Close button */}
      <Pressable 
        style={styles.closeButton}
        onPress={handleDismiss}
      >
        <X size={24} color="#fff" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  ripple: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: Colors.light.morning.primary,
  },
  rotatingElements: {
    position: 'absolute',
    width: Dimensions.get('window').width * 0.8,
    height: Dimensions.get('window').width * 0.8,
  },
  rotatingElement: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.light.morning.primary,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  timeContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  timeLabel: {
    fontSize: 18,
    color: '#fff',
    marginBottom: 8,
    fontWeight: '500',
  },
  time: {
    fontSize: 64,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 16,
  },
  iconContainer: {
    marginBottom: 24,
  },
  alarmIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  wakeupMessage: {
    fontSize: 18,
    color: '#fff',
    textAlign: 'center',
    maxWidth: 300,
    lineHeight: 24,
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 300,
  },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    minWidth: 120,
    alignItems: 'center',
  },
  snoozeButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  snoozeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  dismissButton: {
    backgroundColor: '#fff',
  },
  dismissButtonText: {
    color: Colors.light.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  closeButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
