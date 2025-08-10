import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Switch, Animated, Easing, Platform } from 'react-native';
import { Clock, Moon, Sun, Sparkles } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import Colors, { getPhaseCardColor, getPhaseCardTextColor } from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import { getTimeUntil } from '@/utils/dateUtils';
import AlarmParticles from './AlarmParticles';

export default function SmartAlarmCard() {
  const { userPreferences, setUserPreferences, currentPhase } = useAppStore();
  const { wakeTimeWindow, wakeDays } = userPreferences;
  
  // Get phase-aware colors
  const cardColor = getPhaseCardColor(currentPhase);
  const textColor = getPhaseCardTextColor(currentPhase);
  
  const isAlarmDay = wakeDays.includes(new Date().getDay());
  const [isEnabled, setIsEnabled] = React.useState(isAlarmDay);
  
  // Animation values
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const timeOpacityAnim = useRef(new Animated.Value(0)).current;
  
  // Calculate time until alarm
  const minutesUntilWake = getTimeUntil(wakeTimeWindow.start);
  const hoursUntilWake = Math.floor(minutesUntilWake / 60);
  const remainingMinutes = minutesUntilWake % 60;
  
  // Determine if alarm is soon (within 30 minutes)
  const isAlarmSoon = isEnabled && minutesUntilWake <= 30 && minutesUntilWake > 0;
  
  // Start animations
  useEffect(() => {
    // Pulse animation for the clock icon
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: isEnabled ? 1.2 : 1,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true
        })
      ])
    ).start();
    
    // Rotation animation for sparkles
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 8000,
        easing: Easing.linear,
        useNativeDriver: true
      })
    ).start();
    
    // Glow animation for the card
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: isEnabled ? 1 : 0,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false
        }),
        Animated.timing(glowAnim, {
          toValue: isEnabled ? 0.5 : 0,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false
        })
      ])
    ).start();
    
    // Fade in time display
    Animated.timing(timeOpacityAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true
    }).start();
  }, [isEnabled, isAlarmSoon]);
  
  const toggleSwitch = () => {
    // Haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    setIsEnabled(previousState => !previousState);
    
    // Update wake days
    const today = new Date().getDay();
    let newWakeDays = [...wakeDays];
    
    if (isEnabled) {
      // Remove today from wake days
      newWakeDays = newWakeDays.filter(day => day !== today);
    } else {
      // Add today to wake days if not already included
      if (!newWakeDays.includes(today)) {
        newWakeDays.push(today);
      }
    }
    
    setUserPreferences({ wakeDays: newWakeDays });
  };
  
  const formatTimeWindow = () => {
    return `${wakeTimeWindow.start} - ${wakeTimeWindow.end}`;
  };
  
  const formatTimeUntil = () => {
    if (hoursUntilWake > 0) {
      return `in ${hoursUntilWake}h ${remainingMinutes}m`;
    }
    return `in ${minutesUntilWake}m`;
  };
  
  // Interpolate rotation for sparkles
  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg']
  });
  
  // Interpolate shadow opacity based on glow animation
  const shadowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.05, 0.2]
  });
  
  // Interpolate border color based on glow animation
  const borderColor = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [Colors.light.border, isAlarmSoon ? Colors.light.morning.primary : Colors.light.primary]
  });
  
  // Get gradient colors based on alarm state
  const getGradientColors = () => {
    if (!isEnabled) {
      return ['#FFFFFF', '#FFFFFF'] as const;
    }
    
    if (isAlarmSoon) {
      return [
        `${Colors.light.morning.primary}10`,
        `${Colors.light.morning.primary}20`
      ] as const;
    }
    
    return [
      `${Colors.light.primary}05`,
      `${Colors.light.primary}15`
    ] as const;
  };
  
  return (
    <Animated.View 
      style={[
        styles.container,
        { backgroundColor: cardColor },
        {
          shadowOpacity,
          borderColor,
          transform: [{ scale: isAlarmSoon ? pulseAnim : 1 }]
        }
      ]}
    >
      {isEnabled && <AlarmParticles isAlarmSoon={isAlarmSoon} />}
      
      <LinearGradient
        colors={getGradientColors()}
        style={styles.gradientBackground}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <Clock 
              size={20} 
              color={isEnabled ? Colors.light.primary : Colors.light.inactive} 
            />
          </Animated.View>
          <Text style={[
            styles.title,
            { color: textColor }
          ]}>
            Smart Alarm
          </Text>
          
          {isEnabled && (
            <Animated.View 
              style={[
                styles.sparklesContainer,
                { transform: [{ rotate }] }
              ]}
            >
              <Sparkles 
                size={16} 
                color={isAlarmSoon ? Colors.light.morning.primary : Colors.light.primary} 
              />
            </Animated.View>
          )}
        </View>
        
        <Switch
          trackColor={{ 
            false: Colors.light.inactive, 
            true: isAlarmSoon 
              ? `${Colors.light.morning.primary}80` 
              : `${Colors.light.primary}80` 
          }}
          thumbColor={isEnabled 
            ? (isAlarmSoon ? Colors.light.morning.primary : Colors.light.primary) 
            : Colors.light.border
          }
          onValueChange={toggleSwitch}
          value={isEnabled}
        />
      </View>
      
      <View style={styles.content}>
        <View style={styles.timeWindowContainer}>
          <View style={styles.iconContainer}>
            {isAlarmSoon ? (
              <Sun size={16} color={Colors.light.morning.primary} />
            ) : (
              <Moon size={16} color={Colors.light.primary} />
            )}
          </View>
          
          <Text style={[
            styles.timeWindow,
            { color: '#FFFFFF' }
          ]}>
            Wake window: {formatTimeWindow()}
          </Text>
        </View>
        
        {isEnabled ? (
          <Animated.View 
            style={[
              styles.wakeTimeContainer,
              { opacity: timeOpacityAnim }
            ]}
          >
            <Animated.Text 
              style={[
                styles.wakeTime,
                { 
                  color: isAlarmSoon ? Colors.light.morning.primary : Colors.light.primary,
                  transform: [{ scale: isAlarmSoon ? pulseAnim : 1 }]
                }
              ]}
            >
              Next alarm {formatTimeUntil()}
            </Animated.Text>
            
            {isAlarmSoon && (
              <Text style={styles.alarmSoonText}>
                Your optimal wake time is approaching
              </Text>
            )}
          </Animated.View>
        ) : (
          <Text style={styles.disabledText}>
            Alarm disabled for today
          </Text>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: Colors.light.border,
    overflow: 'hidden',
  },
  gradientBackground: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
    marginLeft: 8,
  },
  sparklesContainer: {
    marginLeft: 8,
  },
  content: {
    marginTop: 8,
  },
  timeWindowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  iconContainer: {
    marginRight: 8,
  },
  timeWindow: {
    fontSize: 14,
    color: Colors.light.text,
  },
  wakeTimeContainer: {
    marginTop: 8,
  },
  wakeTime: {
    fontSize: 16,
    color: Colors.light.primary,
    fontWeight: '600',
    marginBottom: 4,
  },
  alarmSoonText: {
    fontSize: 13,
    color: Colors.light.morning.primary,
    fontStyle: 'italic',
  },
  disabledText: {
    fontSize: 14,
    color: Colors.light.subtext,
    fontStyle: 'italic',
    marginTop: 8,
  },
});
