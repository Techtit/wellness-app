import React, { useState, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Switch, 
  TouchableOpacity, 
  TextInput,
  Animated,
  Platform
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { 
  ChevronDown, 
  ChevronUp, 
  User, 
  Bell, 
  Clock, 
  Calendar, 
  Droplet, 
  Moon, 
  Sun, 
  Award, 
  Briefcase, 
  Coffee, 
  Info,
  Settings as SettingsIcon,
  Heart as HeartIcon
} from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import TimeBasedBackground from '@/components/TimeBasedBackground';

// Define a type for section names
type SectionName = 'preferences' | 'dailyPhases' | 'achievements' | 'workSchedule' | 'workPreferences' | 'wellness' | 'smartAlarm' | 'about';

export default function SettingsScreen() {
  const { userPreferences, setUserPreferences } = useAppStore();
  const insets = useSafeAreaInsets();
  
  // State for expanded sections
  const [expandedSection, setExpandedSection] = useState<SectionName | null>('preferences');
  
  // Animation values for each section
  const sectionAnimations: Record<SectionName, Animated.Value> = {
    preferences: useRef(new Animated.Value(expandedSection === 'preferences' ? 1 : 0)).current,
    dailyPhases: useRef(new Animated.Value(expandedSection === 'dailyPhases' ? 1 : 0)).current,
    achievements: useRef(new Animated.Value(expandedSection === 'achievements' ? 1 : 0)).current,
    workSchedule: useRef(new Animated.Value(expandedSection === 'workSchedule' ? 1 : 0)).current,
    workPreferences: useRef(new Animated.Value(expandedSection === 'workPreferences' ? 1 : 0)).current,
    wellness: useRef(new Animated.Value(expandedSection === 'wellness' ? 1 : 0)).current,
    smartAlarm: useRef(new Animated.Value(expandedSection === 'smartAlarm' ? 1 : 0)).current,
    about: useRef(new Animated.Value(expandedSection === 'about' ? 1 : 0)).current,
  };
  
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
    dailyPhases: 400,
    achievements: 200,
    workSchedule: 350,
    workPreferences: 400,
    wellness: 300,
    smartAlarm: 250,
    about: 200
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
    windowName: 'wakeTimeWindow' | 'workTimeWindow' | 'eveningTimeWindow' | 'noonTimeWindow',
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
  
  return (
    <TimeBasedBackground>
      <StatusBar style="auto" />
      
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>Customize your experience</Text>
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
            <Briefcase size={16} color={Colors.light.work.primary} />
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
        
        {/* Work Schedule */}
        <TouchableOpacity 
          style={styles.sectionHeader} 
          onPress={() => toggleSection('workSchedule')}
        >
          <View style={styles.sectionTitleContainer}>
            <Calendar size={20} color={Colors.light.text} />
            <Text style={styles.sectionTitle}>Work Schedule</Text>
          </View>
          {expandedSection === 'workSchedule' ? (
            <ChevronUp size={20} color={Colors.light.text} />
          ) : (
            <ChevronDown size={20} color={Colors.light.text} />
          )}
        </TouchableOpacity>
        
        <Animated.View 
          style={[
            styles.sectionContent,
            {
              maxHeight: sectionAnimations.workSchedule.interpolate({
                inputRange: [0, 1],
                outputRange: [0, maxHeight.workSchedule]
              }),
              opacity: sectionAnimations.workSchedule
            }
          ]}
        >
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Work Start Reminder</Text>
            <Switch
              value={userPreferences.workStartReminder}
              onValueChange={(value) => handleToggle('workStartReminder', value)}
              trackColor={{ false: Colors.light.inactive, true: Colors.light.work.primary }}
              thumbColor={Platform.OS === 'ios' ? undefined : Colors.light.card}
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Work End Reminder</Text>
            <Switch
              value={userPreferences.workEndReminder}
              onValueChange={(value) => handleToggle('workEndReminder', value)}
              trackColor={{ false: Colors.light.inactive, true: Colors.light.work.primary }}
              thumbColor={Platform.OS === 'ios' ? undefined : Colors.light.card}
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Lunch Reminder</Text>
            <Switch
              value={userPreferences.enableLunchReminder}
              onValueChange={(value) => handleToggle('enableLunchReminder', value)}
              trackColor={{ false: Colors.light.inactive, true: Colors.light.work.primary }}
              thumbColor={Platform.OS === 'ios' ? undefined : Colors.light.card}
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Lunch Time</Text>
            <TextInput
              style={styles.timeInput}
              value={userPreferences.lunchTime}
              onChangeText={(value) => handleTextChange('lunchTime', value)}
              placeholder="HH:MM"
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Lunch Duration (min)</Text>
            <TextInput
              style={styles.numberInput}
              value={userPreferences.lunchDuration.toString()}
              onChangeText={(value) => handleNumberChange('lunchDuration', value)}
              keyboardType="number-pad"
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Meeting Prep Time (min)</Text>
            <TextInput
              style={styles.numberInput}
              value={userPreferences.meetingPreparationTime.toString()}
              onChangeText={(value) => handleNumberChange('meetingPreparationTime', value)}
              keyboardType="number-pad"
            />
          </View>
        </Animated.View>
        
        {/* Work Preferences */}
        <TouchableOpacity 
          style={styles.sectionHeader} 
          onPress={() => toggleSection('workPreferences')}
        >
          <View style={styles.sectionTitleContainer}>
            <Briefcase size={20} color={Colors.light.text} />
            <Text style={styles.sectionTitle}>Work Preferences</Text>
          </View>
          {expandedSection === 'workPreferences' ? (
            <ChevronUp size={20} color={Colors.light.text} />
          ) : (
            <ChevronDown size={20} color={Colors.light.text} />
          )}
        </TouchableOpacity>
        
        <Animated.View 
          style={[
            styles.sectionContent,
            {
              maxHeight: sectionAnimations.workPreferences.interpolate({
                inputRange: [0, 1],
                outputRange: [0, maxHeight.workPreferences]
              }),
              opacity: sectionAnimations.workPreferences
            }
          ]}
        >
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Focus Timer Duration (min)</Text>
            <TextInput
              style={styles.numberInput}
              value={userPreferences.focusTimerDuration.toString()}
              onChangeText={(value) => handleNumberChange('focusTimerDuration', value)}
              keyboardType="number-pad"
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Break Duration (min)</Text>
            <TextInput
              style={styles.numberInput}
              value={userPreferences.breakDuration.toString()}
              onChangeText={(value) => handleNumberChange('breakDuration', value)}
              keyboardType="number-pad"
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Break Reminders</Text>
            <Switch
              value={userPreferences.enableWorkBreakReminders}
              onValueChange={(value) => handleToggle('enableWorkBreakReminders', value)}
              trackColor={{ false: Colors.light.inactive, true: Colors.light.work.primary }}
              thumbColor={Platform.OS === 'ios' ? undefined : Colors.light.card}
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Productivity Tracking</Text>
            <Switch
              value={userPreferences.enableProductivityTracking}
              onValueChange={(value) => handleToggle('enableProductivityTracking', value)}
              trackColor={{ false: Colors.light.inactive, true: Colors.light.work.primary }}
              thumbColor={Platform.OS === 'ios' ? undefined : Colors.light.card}
            />
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Breathing Reminders</Text>
            <Switch
              value={userPreferences.enableBreathingReminders}
              onValueChange={(value) => handleToggle('enableBreathingReminders', value)}
              trackColor={{ false: Colors.light.inactive, true: Colors.light.work.primary }}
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
            <Text style={styles.settingLabel}>Wake Days</Text>
            <View style={styles.daysContainer}>
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.dayButton,
                    userPreferences.wakeDays.includes(index) && { 
                      backgroundColor: Colors.light.morning.primary,
                      borderColor: Colors.light.morning.primary
                    }
                  ]}
                  onPress={() => {
                    const newWakeDays = userPreferences.wakeDays.includes(index)
                      ? userPreferences.wakeDays.filter(d => d !== index)
                      : [...userPreferences.wakeDays, index];
                    setUserPreferences({ wakeDays: newWakeDays });
                  }}
                >
                  <Text 
                    style={[
                      styles.dayText,
                      userPreferences.wakeDays.includes(index) && { color: Colors.light.card }
                    ]}
                  >
                    {day}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Work Days</Text>
            <View style={styles.daysContainer}>
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.dayButton,
                    userPreferences.workDays.includes(index) && { 
                      backgroundColor: Colors.light.work.primary,
                      borderColor: Colors.light.work.primary
                    }
                  ]}
                  onPress={() => {
                    const newWorkDays = userPreferences.workDays.includes(index)
                      ? userPreferences.workDays.filter(d => d !== index)
                      : [...userPreferences.workDays, index];
                    setUserPreferences({ workDays: newWorkDays });
                  }}
                >
                  <Text 
                    style={[
                      styles.dayText,
                      userPreferences.workDays.includes(index) && { color: Colors.light.card }
                    ]}
                  >
                    {day}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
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
        </Animated.View>
      </ScrollView>
    </TimeBasedBackground>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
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
});
