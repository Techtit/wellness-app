import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Switch, 
  TouchableOpacity, 
  TextInput,
  Animated,
  Platform,
  Pressable,
  Alert
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as Notifications from 'expo-notifications';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { 
  ChevronDown, 
  ChevronUp, 
  ChevronLeft,
  User, 
  Bell, 
  Clock, 
  Calendar, 
  Droplet, 
  Moon, 
  Sun, 
  Award, 
  Coffee, 
  Info,
  Settings as SettingsIcon,
  Heart as HeartIcon,
  RotateCcw
} from 'lucide-react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Colors from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import PhaseBackgroundImage from '@/components/PhaseBackgroundImage';
import * as Haptics from 'expo-haptics';
import { 
  scheduleSmartAlarm, 
  cancelSmartAlarm,
  scheduleRecurringSmartAlarms,
  scheduleNextDayAlarm,
  calculateOptimalWakeTimeForDate,
  scheduleAlarmForDate,
  clearSleepData,
  loadMockSleepData
} from '@/utils/sleepUtils';

// Define a type for section names
type SectionName = 'preferences' | 'dailyPhases' | 'achievements' | 'wellness' | 'smartAlarm' | 'about';

export default function SettingsScreen() {
  const { userPreferences, setUserPreferences, setIsFirstLaunch, setAlarmStatus } = useAppStore();
  const insets = useSafeAreaInsets();
  const { section } = useLocalSearchParams<{ section?: string }>();
  
  // State for expanded sections
  const [expandedSection, setExpandedSection] = useState<SectionName | null>(
    section === 'smartAlarm' ? 'smartAlarm' : 'preferences'
  );
  
  // State for time pickers
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedAlarmDate, setSelectedAlarmDate] = useState<Date>(new Date());
  
  // Animation values for each section
  const sectionAnimations: Record<SectionName, Animated.Value> = {
    preferences: useRef(new Animated.Value(expandedSection === 'preferences' ? 1 : 0)).current,
    dailyPhases: useRef(new Animated.Value(expandedSection === 'dailyPhases' ? 1 : 0)).current,
    achievements: useRef(new Animated.Value(expandedSection === 'achievements' ? 1 : 0)).current,
    wellness: useRef(new Animated.Value(expandedSection === 'wellness' ? 1 : 0)).current,
    smartAlarm: useRef(new Animated.Value(expandedSection === 'smartAlarm' ? 1 : 0)).current,
    about: useRef(new Animated.Value(expandedSection === 'about' ? 1 : 0)).current,
  };
  
  // Handle URL parameter to auto-expand smartAlarm section
  useEffect(() => {
    if (section === 'smartAlarm' && expandedSection !== 'smartAlarm') {
      setExpandedSection('smartAlarm');
      Animated.timing(sectionAnimations.smartAlarm, {
        toValue: 1,
        duration: 300,
        useNativeDriver: false
      }).start();
    }
  }, [section]);
  
  // Toggle section expansion
  const toggleSection = (section: SectionName) => {
    // If this section is already expanded, collapse it
    if (expandedSection === section) {
      setExpandedSection(null);
      Animated.timing(sectionAnimations[section], {
        toValue: 0,
        duration: 300,
        useNativeDriver: false
      }).start();
    } else {
      // If another section is expanded, collapse it
      if (expandedSection) {
        Animated.timing(sectionAnimations[expandedSection], {
          toValue: 0,
          duration: 300,
          useNativeDriver: false
        }).start();
      }
      
      // Expand the selected section
      setExpandedSection(section);
      Animated.timing(sectionAnimations[section], {
        toValue: 1,
        duration: 300,
        useNativeDriver: false
      }).start();
    }
  };
  
  // Maximum height for each section content
  const maxHeight: Record<SectionName, number> = {
    preferences: 300,
    dailyPhases: 1200, // Maximum height for full visibility
    achievements: 200,
    wellness: 300,
    smartAlarm: 550, // Increased for better date picker visibility
    about: 350 // Increased for sample data and clear data buttons
  };
  
  // Handle toggle changes
  const handleToggle = (setting: keyof typeof userPreferences, value: boolean) => {
    setUserPreferences({ [setting]: value });
  };
  
  // Handle text input changes
  const handleTextChange = (setting: keyof typeof userPreferences, value: string) => {
    setUserPreferences({ [setting]: value });
  };
  
  // Handle number input changes
  const handleNumberChange = (setting: keyof typeof userPreferences, value: string) => {
    const numValue = parseInt(value);
    if (!isNaN(numValue)) {
      setUserPreferences({ [setting]: numValue });
    }
  };
  
  // Handle time input changes
  const handleTimeChange = (
    windowName: 'wakeTimeWindow' | 'workTimeWindow' | 'eveningTimeWindow' | 'nightTimeWindow' | 'noonTimeWindow',
    edge: 'start' | 'end',
    value: string
  ) => {
    setUserPreferences({
      [windowName]: {
        ...userPreferences[windowName],
        [edge]: value
      }
    });
  };

  // Time conversion helpers
  const timeStringToDate = (timeStr: string): Date => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date;
  };

  const dateToTimeString = (date: Date): string => {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  // Time change handlers
  const handleStartTimeChange = (event: any, selectedDate?: Date) => {
    setShowStartTimePicker(false);
    if (selectedDate) {
      const newStartTime = dateToTimeString(selectedDate);
      setUserPreferences({ alarmWindowStart: newStartTime });
      // Reschedule if smart alarm is enabled
      setTimeout(handleTimeWindowChange, 100); // Small delay to ensure state update
    }
  };

  const handleEndTimeChange = (event: any, selectedDate?: Date) => {
    setShowEndTimePicker(false);
    if (selectedDate) {
      const newEndTime = dateToTimeString(selectedDate);
      setUserPreferences({ alarmWindowEnd: newEndTime });
      // Reschedule if smart alarm is enabled
      setTimeout(handleTimeWindowChange, 100); // Small delay to ensure state update
    }
  };

  // Smart Alarm toggle handler - schedule/cancel when toggled
  const handleToggleSmartAlarm = async (value: boolean) => {
    setUserPreferences({ enableSmartWakeup: value });
    
    if (value && userPreferences.alarmWindowStart && userPreferences.alarmWindowEnd) {
      // User just enabled smart alarm - schedule it
      try {
        await cancelSmartAlarm(); // Cancel any existing first
        
        if (userPreferences.enableRecurringAlarms) {
          const scheduledTimes = await scheduleRecurringSmartAlarms(
            userPreferences.alarmWindowStart,
            userPreferences.alarmWindowEnd,
            [0, 1, 2, 3, 4, 5, 6], // Schedule every day
            7 // Schedule 7 days ahead
          );
          
          if (scheduledTimes.length > 0) {
            setAlarmStatus({ isScheduled: true, nextAlarmTime: scheduledTimes[0] });
            console.log(`✅ Recurring alarms enabled - ${scheduledTimes.length} alarms scheduled, next: ${scheduledTimes[0].toLocaleString()}`);
          }
        } else {
          const scheduledTime = await scheduleSmartAlarm(
            userPreferences.alarmWindowStart,
            userPreferences.alarmWindowEnd
          );
          
          if (scheduledTime) {
            setAlarmStatus({ isScheduled: true, nextAlarmTime: scheduledTime });
            console.log(`✅ Single smart alarm enabled - scheduled for ${scheduledTime.toLocaleString()}`);
          }
        }
      } catch (error) {
        console.error('Failed to schedule alarm:', error);
      }
    } else if (!value) {
      // User disabled smart alarm - cancel all
      await cancelSmartAlarm();
      setAlarmStatus({ isScheduled: false, nextAlarmTime: null });
      console.log('🚫 Smart alarm disabled - all alarms cancelled');
    }
  };

  // Handle recurring alarm toggle
  const handleToggleRecurringAlarms = async (value: boolean) => {
    setUserPreferences({ enableRecurringAlarms: value });
    
    // If smart alarm is enabled, reschedule with new recurring setting
    if (userPreferences.enableSmartWakeup && userPreferences.alarmWindowStart && userPreferences.alarmWindowEnd) {
      try {
        await cancelSmartAlarm();
        
        if (value) {
          const scheduledTimes = await scheduleRecurringSmartAlarms(
            userPreferences.alarmWindowStart,
            userPreferences.alarmWindowEnd,
            [0, 1, 2, 3, 4, 5, 6],
            7
          );
          
          if (scheduledTimes.length > 0) {
            setAlarmStatus({ isScheduled: true, nextAlarmTime: scheduledTimes[0] });
            console.log(`✅ Switched to recurring alarms - ${scheduledTimes.length} scheduled`);
          }
        } else {
          const scheduledTime = await scheduleSmartAlarm(
            userPreferences.alarmWindowStart,
            userPreferences.alarmWindowEnd
          );
          
          if (scheduledTime) {
            setAlarmStatus({ isScheduled: true, nextAlarmTime: scheduledTime });
            console.log(`✅ Switched to single alarm - scheduled for ${scheduledTime.toLocaleString()}`);
          }
        }
      } catch (error) {
        console.error('Failed to reschedule alarm:', error);
      }
    }
  };

  // Handle time window changes - only reschedule if smart alarm is currently enabled
  const handleTimeWindowChange = async () => {
    if (userPreferences.enableSmartWakeup && userPreferences.alarmWindowStart && userPreferences.alarmWindowEnd) {
      try {
        await cancelSmartAlarm();
        
        if (userPreferences.enableRecurringAlarms) {
          const scheduledTimes = await scheduleRecurringSmartAlarms(
            userPreferences.alarmWindowStart,
            userPreferences.alarmWindowEnd,
            [0, 1, 2, 3, 4, 5, 6],
            7
          );
          
          if (scheduledTimes.length > 0) {
            setAlarmStatus({ isScheduled: true, nextAlarmTime: scheduledTimes[0] });
            console.log(`⏰ Time window changed - rescheduled ${scheduledTimes.length} recurring alarms`);
          }
        } else {
          const scheduledTime = await scheduleSmartAlarm(
            userPreferences.alarmWindowStart,
            userPreferences.alarmWindowEnd
          );
          
          if (scheduledTime) {
            setAlarmStatus({ isScheduled: true, nextAlarmTime: scheduledTime });
            console.log(`⏰ Time window changed - rescheduled single alarm for ${scheduledTime.toLocaleString()}`);
          }
        }
      } catch (error) {
        console.error('Failed to reschedule alarm after time change:', error);
      }
    }
  };

  // Replay onboarding tour
  const replayOnboarding = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setIsFirstLaunch(true);
    router.push('/onboarding');
  };
  
  // Clear sleep data
  const handleClearSleepData = () => {
    Alert.alert(
      'Clear Sleep Data',
      'This will permanently delete all your sleep tracking data. Are you sure?',
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: 'Clear Data',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearSleepData();
              if (Platform.OS !== 'web') {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              }
              Alert.alert('Success', 'Sleep data has been cleared successfully');
            } catch (error) {
              console.error('Error clearing sleep data:', error);
              Alert.alert('Error', 'Failed to clear sleep data');
            }
          }
        }
      ]
    );
  };
  
  // Load sample sleep data for testing
  const handleLoadSampleData = async () => {
    try {
      await loadMockSleepData();
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
      Alert.alert('Success', 'Sample sleep data has been loaded for testing the chart');
    } catch (error) {
      console.error('Error loading sample data:', error);
      Alert.alert('Error', 'Failed to load sample data');
    }
  };
  
  // Date picker handlers
  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setSelectedAlarmDate(selectedDate);
    }
  };

  const handleScheduleSpecificDate = async () => {
    if (!userPreferences.alarmWindowStart || !userPreferences.alarmWindowEnd) {
      Alert.alert('Error', 'Please set your wake time window first');
      return;
    }

    try {
      console.log('=== SCHEDULING SPECIFIC DATE ALARM ===');
      console.log('Selected date:', selectedAlarmDate.toLocaleString());
      console.log('Wake window:', userPreferences.alarmWindowStart, '-', userPreferences.alarmWindowEnd);
      
      // Calculate optimal time for the selected date
      const alarmWindow = {
        startTime: userPreferences.alarmWindowStart,
        endTime: userPreferences.alarmWindowEnd
      };
      
      const optimalTime = await calculateOptimalWakeTimeForDate(
        alarmWindow,
        selectedAlarmDate
      );
      
      console.log('Calculated optimal time:', optimalTime.toLocaleString());
      console.log('Time until alarm (minutes):', Math.floor((optimalTime.getTime() - Date.now()) / (1000 * 60)));
      
      const identifier = await scheduleAlarmForDate(optimalTime);
      
      if (identifier) {
        console.log('Alarm scheduled successfully with ID:', identifier);
        setAlarmStatus({ isScheduled: true, nextAlarmTime: optimalTime });
        Alert.alert(
          'Alarm Scheduled', 
          `Alarm set for ${optimalTime.toLocaleDateString()} at ${optimalTime.toLocaleTimeString()}`,
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert('Error', 'Failed to schedule alarm for selected date');
      }
    } catch (error) {
      console.error('Error scheduling specific date alarm:', error);
      Alert.alert('Error', 'Failed to schedule alarm');
    }
  };
  
  return (
    <PhaseBackgroundImage>
      <StatusBar style="auto" />
      
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ChevronLeft size={24} color={Colors.light.primary} />
        </Pressable>
        
        <View style={styles.headerContent}>
          <Text style={styles.title}>Settings</Text>
          <Text style={styles.subtitle}>Customize your experience</Text>
        </View>
      </View>
      
      <ScrollView 
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 40 + insets.bottom }
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* User Preferences */}
        <TouchableOpacity 
          style={styles.sectionHeader} 
          onPress={() => toggleSection('preferences')}
        >
          <View style={styles.sectionTitleContainer}>
            <User size={20} color={Colors.light.text} />
            <Text style={styles.sectionTitle}>User Preferences</Text>
          </View>
          {expandedSection === 'preferences' ? (
            <ChevronUp size={20} color={Colors.light.text} />
          ) : (
            <ChevronDown size={20} color={Colors.light.text} />
          )}
        </TouchableOpacity>
        
        <Animated.View 
          style={[
            styles.sectionContent,
            {
              maxHeight: sectionAnimations.preferences.interpolate({
                inputRange: [0, 1],
                outputRange: [0, maxHeight.preferences]
              }),
              opacity: sectionAnimations.preferences
            }
          ]}
        >
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Your Name</Text>
            <TextInput
              style={styles.textInput}
              value={userPreferences.name}
              onChangeText={(value) => handleTextChange('name', value)}
              placeholder="Enter your name"
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Enable Weather Alerts</Text>
            <Switch
              value={userPreferences.enableWeatherAlerts}
              onValueChange={(value) => handleToggle('enableWeatherAlerts', value)}
              trackColor={{ false: Colors.light.inactive, true: Colors.light.primary }}
              thumbColor={Platform.OS === 'ios' ? undefined : Colors.light.card}
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Enable AI Insights</Text>
            <Switch
              value={userPreferences.enableAIInsights}
              onValueChange={(value) => handleToggle('enableAIInsights', value)}
              trackColor={{ false: Colors.light.inactive, true: Colors.light.primary }}
              thumbColor={Platform.OS === 'ios' ? undefined : Colors.light.card}
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Automatic Phase Transition</Text>
            <Switch
              value={userPreferences.enableAutomaticPhaseTransition}
              onValueChange={(value) => handleToggle('enableAutomaticPhaseTransition', value)}
              trackColor={{ false: Colors.light.inactive, true: Colors.light.primary }}
              thumbColor={Platform.OS === 'ios' ? undefined : Colors.light.card}
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Enable Badges</Text>
            <Switch
              value={userPreferences.enableBadges}
              onValueChange={(value) => handleToggle('enableBadges', value)}
              trackColor={{ false: Colors.light.inactive, true: Colors.light.primary }}
              thumbColor={Platform.OS === 'ios' ? undefined : Colors.light.card}
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Show Badge Progress</Text>
            <Switch
              value={userPreferences.showBadgeProgress}
              onValueChange={(value) => handleToggle('showBadgeProgress', value)}
              trackColor={{ false: Colors.light.inactive, true: Colors.light.primary }}
              thumbColor={Platform.OS === 'ios' ? undefined : Colors.light.card}
            />
          </View>
        </Animated.View>
        
        {/* Daily Phases */}
        <TouchableOpacity 
          style={styles.sectionHeader} 
          onPress={() => toggleSection('dailyPhases')}
        >
          <View style={styles.sectionTitleContainer}>
            <Clock size={20} color={Colors.light.text} />
            <Text style={styles.sectionTitle}>Daily Phases</Text>
          </View>
          {expandedSection === 'dailyPhases' ? (
            <ChevronUp size={20} color={Colors.light.text} />
          ) : (
            <ChevronDown size={20} color={Colors.light.text} />
          )}
        </TouchableOpacity>
        
        <Animated.View 
          style={[
            styles.sectionContent,
            {
              maxHeight: sectionAnimations.dailyPhases.interpolate({
                inputRange: [0, 1],
                outputRange: [0, maxHeight.dailyPhases]
              }),
              opacity: sectionAnimations.dailyPhases
            }
          ]}
        >
          <View style={styles.subsectionHeader}>
            <Sun size={16} color={Colors.light.morning.primary} />
            <Text style={[styles.subsectionTitle, { color: Colors.light.morning.primary }]}>Morning</Text>
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Wake Time Start</Text>
            <TextInput
              style={styles.timeInput}
              value={userPreferences.wakeTimeWindow.start}
              onChangeText={(value) => handleTimeChange('wakeTimeWindow', 'start', value)}
              placeholder="HH:MM"
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Wake Time End</Text>
            <TextInput
              style={styles.timeInput}
              value={userPreferences.wakeTimeWindow.end}
              onChangeText={(value) => handleTimeChange('wakeTimeWindow', 'end', value)}
              placeholder="HH:MM"
            />
          </View>
          
          <View style={styles.subsectionHeader}>
            <Clock size={16} color={Colors.light.work.primary} />
            <Text style={[styles.subsectionTitle, { color: Colors.light.work.primary }]}>Work</Text>
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Work Time Start</Text>
            <TextInput
              style={styles.timeInput}
              value={userPreferences.workTimeWindow.start}
              onChangeText={(value) => handleTimeChange('workTimeWindow', 'start', value)}
              placeholder="HH:MM"
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Work Time End</Text>
            <TextInput
              style={styles.timeInput}
              value={userPreferences.workTimeWindow.end}
              onChangeText={(value) => handleTimeChange('workTimeWindow', 'end', value)}
              placeholder="HH:MM"
            />
          </View>
          
          <View style={styles.subsectionHeader}>
            <Moon size={16} color={Colors.light.evening.primary} />
            <Text style={[styles.subsectionTitle, { color: Colors.light.evening.primary }]}>Evening</Text>
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Evening Time Start</Text>
            <TextInput
              style={styles.timeInput}
              value={userPreferences.eveningTimeWindow.start}
              onChangeText={(value) => handleTimeChange('eveningTimeWindow', 'start', value)}
              placeholder="HH:MM"
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Evening Time End</Text>
            <TextInput
              style={styles.timeInput}
              value={userPreferences.eveningTimeWindow.end}
              onChangeText={(value) => handleTimeChange('eveningTimeWindow', 'end', value)}
              placeholder="HH:MM"
            />
          </View>
          
          <View style={styles.subsectionHeader}>
            <Moon size={16} color={Colors.light.night.primary} />
            <Text style={[styles.subsectionTitle, { color: Colors.light.night.primary }]}>Night</Text>
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Night Time Start</Text>
            <TextInput
              style={styles.timeInput}
              value={userPreferences.nightTimeWindow.start}
              onChangeText={(value) => handleTimeChange('nightTimeWindow', 'start', value)}
              placeholder="HH:MM"
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Night Time End</Text>
            <TextInput
              style={styles.timeInput}
              value={userPreferences.nightTimeWindow.end}
              onChangeText={(value) => handleTimeChange('nightTimeWindow', 'end', value)}
              placeholder="HH:MM"
            />
          </View>
          
          <View style={styles.subsectionHeader}>
            <Coffee size={16} color={Colors.light.noon.primary} />
            <Text style={[styles.subsectionTitle, { color: Colors.light.noon.primary }]}>Weekend/Noon</Text>
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Enable Noon Mode</Text>
            <Switch
              value={userPreferences.enableNoonMode}
              onValueChange={(value) => handleToggle('enableNoonMode', value)}
              trackColor={{ false: Colors.light.inactive, true: Colors.light.noon.primary }}
              thumbColor={Platform.OS === 'ios' ? undefined : Colors.light.card}
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Noon Time Window</Text>
            <View style={styles.timeRangeContainer}>
              <TextInput
                style={styles.timeInput}
                value={userPreferences.noonTimeWindow.start}
                onChangeText={(value) => handleTimeChange('noonTimeWindow', 'start', value)}
                placeholder="HH:MM"
              />
              <Text style={styles.timeRangeSeparator}>-</Text>
              <TextInput
                style={styles.timeInput}
                value={userPreferences.noonTimeWindow.end}
                onChangeText={(value) => handleTimeChange('noonTimeWindow', 'end', value)}
                placeholder="HH:MM"
              />
            </View>
          </View>
        </Animated.View>
        
        {/* Achievements */}
        <TouchableOpacity 
          style={styles.sectionHeader} 
          onPress={() => toggleSection('achievements')}
        >
          <View style={styles.sectionTitleContainer}>
            <Award size={20} color={Colors.light.text} />
            <Text style={styles.sectionTitle}>Achievements</Text>
          </View>
          {expandedSection === 'achievements' ? (
            <ChevronUp size={20} color={Colors.light.text} />
          ) : (
            <ChevronDown size={20} color={Colors.light.text} />
          )}
        </TouchableOpacity>
        
        <Animated.View 
          style={[
            styles.sectionContent,
            {
              maxHeight: sectionAnimations.achievements.interpolate({
                inputRange: [0, 1],
                outputRange: [0, maxHeight.achievements]
              }),
              opacity: sectionAnimations.achievements
            }
          ]}
        >
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Enable Badges</Text>
            <Switch
              value={userPreferences.enableBadges}
              onValueChange={(value) => handleToggle('enableBadges', value)}
              trackColor={{ false: Colors.light.inactive, true: Colors.light.primary }}
              thumbColor={Platform.OS === 'ios' ? undefined : Colors.light.card}
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Show Badge Progress</Text>
            <Switch
              value={userPreferences.showBadgeProgress}
              onValueChange={(value) => handleToggle('showBadgeProgress', value)}
              trackColor={{ false: Colors.light.inactive, true: Colors.light.primary }}
              thumbColor={Platform.OS === 'ios' ? undefined : Colors.light.card}
            />
          </View>
        </Animated.View>
        
        {/* Wellness */}
        <TouchableOpacity 
          style={styles.sectionHeader} 
          onPress={() => toggleSection('wellness')}
        >
          <View style={styles.sectionTitleContainer}>
            <HeartIcon size={20} color={Colors.light.text} />
            <Text style={styles.sectionTitle}>Wellness</Text>
          </View>
          {expandedSection === 'wellness' ? (
            <ChevronUp size={20} color={Colors.light.text} />
          ) : (
            <ChevronDown size={20} color={Colors.light.text} />
          )}
        </TouchableOpacity>
        
        <Animated.View 
          style={[
            styles.sectionContent,
            {
              maxHeight: sectionAnimations.wellness.interpolate({
                inputRange: [0, 1],
                outputRange: [0, maxHeight.wellness]
              }),
              opacity: sectionAnimations.wellness
            }
          ]}
        >
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Daily Water Goal (glasses)</Text>
            <TextInput
              style={styles.numberInput}
              value={userPreferences.dailyWaterGoal.toString()}
              onChangeText={(value) => handleNumberChange('dailyWaterGoal', value)}
              keyboardType="number-pad"
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Meditation Duration (min)</Text>
            <TextInput
              style={styles.numberInput}
              value={userPreferences.preferredMeditationDuration.toString()}
              onChangeText={(value) => handleNumberChange('preferredMeditationDuration', value)}
              keyboardType="number-pad"
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Voice Guidance</Text>
            <Switch
              value={userPreferences.enableVoiceGuidance}
              onValueChange={(value) => handleToggle('enableVoiceGuidance', value)}
              trackColor={{ false: Colors.light.inactive, true: Colors.light.primary }}
              thumbColor={Platform.OS === 'ios' ? undefined : Colors.light.card}
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Journal Reminders</Text>
            <Switch
              value={userPreferences.journalReminders}
              onValueChange={(value) => handleToggle('journalReminders', value)}
              trackColor={{ false: Colors.light.inactive, true: Colors.light.primary }}
              thumbColor={Platform.OS === 'ios' ? undefined : Colors.light.card}
            />
          </View>
        </Animated.View>
        
        {/* Smart Alarm */}
        <TouchableOpacity 
          style={styles.sectionHeader} 
          onPress={() => toggleSection('smartAlarm')}
        >
          <View style={styles.sectionTitleContainer}>
            <Bell size={20} color={Colors.light.text} />
            <Text style={styles.sectionTitle}>Smart Alarm</Text>
          </View>
          {expandedSection === 'smartAlarm' ? (
            <ChevronUp size={20} color={Colors.light.text} />
          ) : (
            <ChevronDown size={20} color={Colors.light.text} />
          )}
        </TouchableOpacity>
        
        <Animated.View 
          style={[
            styles.sectionContent,
            {
              maxHeight: sectionAnimations.smartAlarm.interpolate({
                inputRange: [0, 1],
                outputRange: [0, maxHeight.smartAlarm]
              }),
              opacity: sectionAnimations.smartAlarm
            }
          ]}
        >
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Enable Smart Alarm</Text>
            <Switch
              value={userPreferences.enableSmartWakeup}
              onValueChange={handleToggleSmartAlarm}
              trackColor={{ false: Colors.light.border, true: Colors.light.morning.primary }}
              thumbColor={userPreferences.enableSmartWakeup ? Colors.light.card : Colors.light.subtext}
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Recurring Daily Alarms</Text>
            <Switch
              value={userPreferences.enableRecurringAlarms}
              onValueChange={(value) => handleToggle('enableRecurringAlarms', value)}
              trackColor={{ false: Colors.light.border, true: Colors.light.morning.primary }}
              thumbColor={userPreferences.enableRecurringAlarms ? Colors.light.card : Colors.light.subtext}
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Gentle Wake-up</Text>
            <Switch
              value={userPreferences.enableGentleWakeup}
              onValueChange={(value) => handleToggle('enableGentleWakeup', value)}
              trackColor={{ false: Colors.light.border, true: Colors.light.morning.primary }}
              thumbColor={userPreferences.enableGentleWakeup ? Colors.light.card : Colors.light.subtext}
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Alarm Vibration</Text>
            <Switch
              value={userPreferences.enableAlarmVibration}
              onValueChange={(value) => handleToggle('enableAlarmVibration', value)}
              trackColor={{ false: Colors.light.border, true: Colors.light.morning.primary }}
              thumbColor={userPreferences.enableAlarmVibration ? Colors.light.card : Colors.light.subtext}
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Earliest Wake Time</Text>
            <TouchableOpacity 
              onPress={() => setShowStartTimePicker(true)} 
              style={styles.timeInputButton}
            >
              <Clock size={16} color={Colors.light.text} />
              <Text style={styles.timeInputText}>
                {userPreferences.alarmWindowStart || "Set Time"}
              </Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Latest Wake Time</Text>
            <TouchableOpacity 
              onPress={() => setShowEndTimePicker(true)} 
              style={styles.timeInputButton}
            >
              <Clock size={16} color={Colors.light.text} />
              <Text style={styles.timeInputText}>
                {userPreferences.alarmWindowEnd || "Set Time"}
              </Text>
            </TouchableOpacity>
          </View>
          
          {/* Time Pickers */}
          {showStartTimePicker && (
            <DateTimePicker
              value={timeStringToDate(userPreferences.alarmWindowStart || "06:00")}
              mode="time"
              is24Hour={true}
              display="spinner"
              onChange={handleStartTimeChange}
            />
          )}
          
          {showEndTimePicker && (
            <DateTimePicker
              value={timeStringToDate(userPreferences.alarmWindowEnd || "06:30")}
              mode="time"
              is24Hour={true}
              display="spinner"
              onChange={handleEndTimeChange}
            />
          )}
          
          {/* Date Picker for Specific Date Alarm */}
          {showDatePicker && (
            <DateTimePicker
              value={selectedAlarmDate}
              mode="date"
              display="default"
              onChange={handleDateChange}
            />
          )}
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Schedule for Specific Date</Text>
            <TouchableOpacity 
              onPress={() => setShowDatePicker(true)} 
              style={styles.timeInputButton}
            >
              <Calendar size={16} color={Colors.light.text} />
              <Text style={styles.timeInputText}>
                {selectedAlarmDate.toLocaleDateString()}
              </Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.settingRow}>
            <TouchableOpacity 
              onPress={handleScheduleSpecificDate}
              style={styles.actionButton}
            >
              <Text style={styles.actionButtonText}>Schedule Alarm for Selected Date</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* About */}
        <TouchableOpacity 
          style={styles.sectionHeader} 
          onPress={() => toggleSection('about')}
        >
          <View style={styles.sectionTitleContainer}>
            <Info size={20} color={Colors.light.text} />
            <Text style={styles.sectionTitle}>About</Text>
          </View>
          {expandedSection === 'about' ? (
            <ChevronUp size={20} color={Colors.light.text} />
          ) : (
            <ChevronDown size={20} color={Colors.light.text} />
          )}
        </TouchableOpacity>
        
        <Animated.View 
          style={[
            styles.sectionContent,
            {
              maxHeight: sectionAnimations.about.interpolate({
                inputRange: [0, 1],
                outputRange: [0, maxHeight.about]
              }),
              opacity: sectionAnimations.about
            }
          ]}
        >
          <Text style={styles.aboutText}>
            Morning Mind v1.0.0
          </Text>
          <Text style={styles.aboutDescription}>
            A cognitive phase-aware productivity app designed to optimize your day based on your natural energy cycles.
          </Text>
          <Text style={styles.aboutCopyright}>
            © 2023 Morning Mind
          </Text>
          
          <TouchableOpacity 
            style={styles.replayButton}
            onPress={replayOnboarding}
          >
            <RotateCcw size={16} color={Colors.light.card} style={styles.replayIcon} />
            <Text style={styles.replayButtonText}>Replay Onboarding Tour</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.replayButton, { backgroundColor: Colors.light.success, marginTop: 12 }]}
            onPress={handleLoadSampleData}
          >
            <RotateCcw size={16} color={Colors.light.card} style={styles.replayIcon} />
            <Text style={styles.replayButtonText}>Load Sample Sleep Data</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.replayButton, { backgroundColor: Colors.light.error, marginTop: 12 }]}
            onPress={handleClearSleepData}
          >
            <RotateCcw size={16} color={Colors.light.card} style={styles.replayIcon} />
            <Text style={styles.replayButtonText}>Clear Sleep Data</Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </PhaseBackgroundImage>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.light.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.light.subtext,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
  },
  sectionContent: {
    overflow: 'hidden',
  },
  subsectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
    marginBottom: 8,
  },
  subsectionTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  settingLabel: {
    fontSize: 16,
    color: Colors.light.text,
    flex: 1,
  },
  textInput: {
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minWidth: 120,
    fontSize: 16,
  },
  timeInput: {
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    width: 80,
    fontSize: 16,
    textAlign: 'center',
  },
  numberInput: {
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    width: 60,
    fontSize: 16,
    textAlign: 'center',
  },
  timeRangeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timeRangeSeparator: {
    fontSize: 16,
    color: Colors.light.text,
  },
  daysContainer: {
    flexDirection: 'row',
    gap: 4,
  },
  dayButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: Colors.light.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.text,
  },
  aboutText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  aboutDescription: {
    fontSize: 14,
    color: Colors.light.subtext,
    marginBottom: 16,
    textAlign: 'center',
    lineHeight: 20,
  },
  aboutCopyright: {
    fontSize: 12,
    color: Colors.light.subtext,
    textAlign: 'center',
  },
  replayButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.primary,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginTop: 8,
  },
  replayIcon: {
    marginRight: 8,
  },
  replayButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.light.card,
  },
  timeInputButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  timeInputText: {
    fontSize: 16,
    color: Colors.light.text,
  },
  actionButton: {
    backgroundColor: Colors.light.primary,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.light.card,
  },
});
