import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Pressable, 
  Switch, 
  ScrollView,
  Animated,
  Platform
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Clock, Moon, Sun, Bell, Calendar, ChevronRight } from 'lucide-react-native';
import { router } from 'expo-router';
import Colors from '@/constants/colors';
import { useAppStore } from '@/store/appStore';

export default function AlarmSettings() {
  const { userPreferences, setUserPreferences } = useAppStore();
  const { wakeTimeWindow, wakeDays } = userPreferences;
  
  // Animation values
  const pulseAnim = React.useRef(new Animated.Value(1)).current;
  
  // Start pulse animation
  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1500,
          useNativeDriver: true
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true
        })
      ])
    ).start();
  }, []);
  
  // Handle time window press
  const handleTimeWindowPress = () => {
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    // Navigate to settings for alarm configuration
    router.push('/settings');
  };
  
  // Handle day toggle
  const handleDayToggle = (day: number) => {
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    let newWakeDays = [...wakeDays];
    
    if (newWakeDays.includes(day)) {
      newWakeDays = newWakeDays.filter(d => d !== day);
    } else {
      newWakeDays.push(day);
    }
    
    setUserPreferences({ wakeDays: newWakeDays });
  };
  
  // Handle test alarm
  const handleTestAlarm = () => {
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    
    // Navigate to alarm ring screen
    router.push('/alarm-ring');
  };
  
  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <Bell size={24} color={Colors.light.primary} />
          </Animated.View>
        </View>
        <Text style={styles.title}>Smart Alarm Settings</Text>
      </View>
      
      <Text style={styles.description}>
        Our smart alarm analyzes your sleep patterns and wakes you at the optimal time within your chosen window, helping you feel refreshed and energized.
      </Text>
      
      <Pressable 
        style={styles.timeWindowCard}
        onPress={handleTimeWindowPress}
      >
        <View style={styles.timeWindowHeader}>
          <View style={styles.timeIconContainer}>
            <Clock size={20} color={Colors.light.primary} />
          </View>
          <Text style={styles.timeWindowTitle}>Wake Window</Text>
          <ChevronRight size={20} color={Colors.light.subtext} />
        </View>
        
        <View style={styles.timeWindowContent}>
          <View style={styles.timeContainer}>
            <View style={styles.timeIconSmall}>
              <Sun size={16} color={Colors.light.morning.primary} />
            </View>
            <Text style={styles.timeLabel}>Start</Text>
            <Text style={styles.timeValue}>{wakeTimeWindow.start}</Text>
          </View>
          
          <View style={styles.timeContainer}>
            <View style={styles.timeIconSmall}>
              <Moon size={16} color={Colors.light.primary} />
            </View>
            <Text style={styles.timeLabel}>End</Text>
            <Text style={styles.timeValue}>{wakeTimeWindow.end}</Text>
          </View>
        </View>
      </Pressable>
      
      <View style={styles.daysCard}>
        <View style={styles.daysHeader}>
          <View style={styles.daysIconContainer}>
            <Calendar size={20} color={Colors.light.primary} />
          </View>
          <Text style={styles.daysTitle}>Alarm Days</Text>
        </View>
        
        <View style={styles.daysContent}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, index) => (
            <Pressable
              key={index}
              style={[
                styles.dayButton,
                wakeDays.includes(index) && styles.activeDayButton
              ]}
              onPress={() => handleDayToggle(index)}
            >
              <Text 
                style={[
                  styles.dayText,
                  wakeDays.includes(index) && styles.activeDayText
                ]}
              >
                {day}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
      
      <View style={styles.optionsCard}>
        <View style={styles.optionRow}>
          <Text style={styles.optionLabel}>Smart Wake-up</Text>
          <Switch
            trackColor={{ false: Colors.light.inactive, true: `${Colors.light.primary}80` }}
            thumbColor={userPreferences.enableSmartWakeup ? Colors.light.primary : Colors.light.border}
            onValueChange={(value) => setUserPreferences({ enableSmartWakeup: value })}
            value={userPreferences.enableSmartWakeup ?? true}
          />
        </View>
        
        <View style={styles.optionRow}>
          <Text style={styles.optionLabel}>Gentle Wake-up Sounds</Text>
          <Switch
            trackColor={{ false: Colors.light.inactive, true: `${Colors.light.primary}80` }}
            thumbColor={userPreferences.enableGentleWakeup ? Colors.light.primary : Colors.light.border}
            onValueChange={(value) => setUserPreferences({ enableGentleWakeup: value })}
            value={userPreferences.enableGentleWakeup ?? true}
          />
        </View>
        
        <View style={styles.optionRow}>
          <Text style={styles.optionLabel}>Vibration</Text>
          <Switch
            trackColor={{ false: Colors.light.inactive, true: `${Colors.light.primary}80` }}
            thumbColor={userPreferences.enableAlarmVibration ? Colors.light.primary : Colors.light.border}
            onValueChange={(value) => setUserPreferences({ enableAlarmVibration: value })}
            value={userPreferences.enableAlarmVibration ?? true}
          />
        </View>
      </View>
      
      <Pressable 
        style={styles.testButton}
        onPress={handleTestAlarm}
      >
        <Text style={styles.testButtonText}>Test Alarm</Text>
      </Pressable>
      
      <Text style={styles.scienceNote}>
        Research shows that waking up during light sleep phases helps reduce sleep inertia and improves morning alertness by up to 50%.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: `${Colors.light.primary}20`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.light.text,
  },
  description: {
    fontSize: 16,
    color: Colors.light.subtext,
    lineHeight: 24,
    marginBottom: 24,
  },
  timeWindowCard: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  timeWindowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  timeIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: `${Colors.light.primary}20`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  timeWindowTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
    flex: 1,
  },
  timeWindowContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeContainer: {
    alignItems: 'center',
    flex: 1,
  },
  timeIconSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: `${Colors.light.background}80`,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  timeLabel: {
    fontSize: 14,
    color: Colors.light.subtext,
    marginBottom: 4,
  },
  timeValue: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.primary,
  },
  daysCard: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  daysHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  daysIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: `${Colors.light.primary}20`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  daysTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
  },
  daysContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  activeDayButton: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  dayText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.light.text,
  },
  activeDayText: {
    color: '#fff',
  },
  optionsCard: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  optionLabel: {
    fontSize: 16,
    color: Colors.light.text,
  },
  testButton: {
    backgroundColor: Colors.light.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 24,
  },
  testButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  scienceNote: {
    fontSize: 14,
    color: Colors.light.subtext,
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 20,
  },
});
