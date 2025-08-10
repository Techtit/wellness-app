import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  TextInput,
  Alert,
  Pressable
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { 
  ChevronLeft,
  Moon, 
  Sun,
  Coffee,
  Smartphone,
  Activity,
  Brain,
  Clock,
  Calculator,
  TrendingUp,
  Zap
} from 'lucide-react-native';
import { router } from 'expo-router';
import Colors from '@/constants/colors';
import PhaseBackgroundImage from '@/components/PhaseBackgroundImage';
import Slider from '@react-native-community/slider';
import * as Haptics from 'expo-haptics';
import { SleepData, saveSleepData, loadSleepData } from '@/utils/sleepUtils';

interface SleepCalculation {
  duration: number; // minutes
  efficiency: number; // percentage
  deepSleepPercent: number;
  remSleepPercent: number;
  sleepDebt: number; // minutes
  quality: 'poor' | 'fair' | 'good' | 'very good' | 'excellent';
}

export default function RecordSleepScreen() {
  const insets = useSafeAreaInsets();
  
  // Form state
  const [sleepTime, setSleepTime] = useState(new Date());
  const [wakeTime, setWakeTime] = useState(new Date());
  const [interruptions, setInterruptions] = useState('');
  const [caffeineIntake, setCaffeineIntake] = useState('');
  const [phoneUsage, setPhoneUsage] = useState('');  const [stressLevel, setStressLevel] = useState(5);
  
  // UI state
  const [showSleepTimePicker, setShowSleepTimePicker] = useState(false);
  const [showWakeTimePicker, setShowWakeTimePicker] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);

  const calculateSleepMetrics = async () => {
    try {
      setIsCalculating(true);
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      
      // Calculate time in bed (total time from sleep to wake)
      const timeInBedMs = Math.abs(wakeTime.getTime() - sleepTime.getTime());
      const timeInBedMinutes = timeInBedMs / (1000 * 60); // Total time in bed
      
      // Parse inputs
      const interruptionCount = parseInt(interruptions) || 0;
      const caffeine = parseInt(caffeineIntake) || 0;
      const screenTime = parseInt(phoneUsage) || 0;
      
      // Estimate time awake in bed based on factors
      let timeAwakeInBed = 0;
      timeAwakeInBed += interruptionCount * 10; // 10 minutes per interruption
      timeAwakeInBed += Math.min(screenTime, 60); // Phone usage adds to awake time (max 60 min)
      timeAwakeInBed += (stressLevel - 1) * 5; // Stress adds wake time
      timeAwakeInBed = Math.min(timeAwakeInBed, timeInBedMinutes * 0.3); // Max 30% of time in bed
      
      // Calculate actual sleep duration
      const actualSleepDuration = timeInBedMinutes - timeAwakeInBed;
      
      // 🟢 Sleep Efficiency Calculation using your formula
      // Sleep Efficiency = (Total Sleep Duration / Time in Bed) × 100
      const efficiency = Math.max(Math.min((actualSleepDuration / timeInBedMinutes) * 100, 98), 40);
      
      // 🔴 Deep Sleep % Calculation using your formula
      // Deep Sleep Duration ≈ 0.15 × Total Sleep Duration (baseline 15%)
      let deepSleepMultiplier = 0.15;
      deepSleepMultiplier -= Math.min(caffeine / 1000, 0.05); // Caffeine reduces deep sleep
      deepSleepMultiplier -= (stressLevel - 1) * 0.01; // Stress reduces deep sleep
      deepSleepMultiplier -= Math.min(interruptionCount * 0.01, 0.05); // Interruptions reduce deep sleep
      deepSleepMultiplier = Math.max(Math.min(deepSleepMultiplier, 0.23), 0.08); // Keep between 8-23%
      
      const deepSleepDuration = actualSleepDuration * deepSleepMultiplier;
      const deepSleepPercent = (deepSleepDuration / actualSleepDuration) * 100;
      
      // 🔵 REM Sleep % Calculation using your formula  
      // REM Duration ≈ 0.20 × Total Sleep Duration (baseline 20%)
      let remSleepMultiplier = 0.20;
      remSleepMultiplier -= Math.min(caffeine / 1500, 0.05); // Caffeine affects REM
      remSleepMultiplier -= Math.min(screenTime / 120, 0.05); // Screen time affects REM
      remSleepMultiplier -= (stressLevel - 1) * 0.005; // Stress slightly affects REM
      remSleepMultiplier = Math.max(Math.min(remSleepMultiplier, 0.25), 0.15); // Keep between 15-25%
      
      const remSleepDuration = actualSleepDuration * remSleepMultiplier;
      const remSleepPercent = (remSleepDuration / actualSleepDuration) * 100;
      
      // Simple Sleep Debt Calculation: 7.5 hours - your sleep time
      const optimalSleep = 7.5 * 60; // 7.5 hours in minutes
      const sleepDebtMinutes = Math.max(optimalSleep - actualSleepDuration, 0);
      const sleepDebt = sleepDebtMinutes / 60; // Convert to hours
      
      // Quality determination based on efficiency and sleep stages
      let quality: 'poor' | 'fair' | 'good' | 'very good' | 'excellent';
      if (efficiency >= 90 && actualSleepDuration >= 420 && deepSleepPercent >= 15 && remSleepPercent >= 18) {
        quality = 'excellent';
      } else if (efficiency >= 85 && actualSleepDuration >= 390 && deepSleepPercent >= 13) {
        quality = 'very good';      } else if (efficiency >= 80 && actualSleepDuration >= 360) {
        quality = 'good';
      } else if (efficiency >= 70 && actualSleepDuration >= 300) {
        quality = 'fair';
      } else {
        quality = 'poor';
      }
      
      const calculation: SleepCalculation = {
        duration: actualSleepDuration,
        efficiency,
        deepSleepPercent,
        remSleepPercent,
        sleepDebt,
        quality
      };
      
      // Save the sleep data immediately and navigate to analytics
      const sleepData: SleepData = {
        date: new Date().toISOString().split('T')[0],
        bedtime: sleepTime,
        wakeTime: wakeTime,
        totalSleep: actualSleepDuration,
        deepSleep: deepSleepDuration,
        lightSleep: actualSleepDuration - deepSleepDuration - remSleepDuration,
        remSleep: remSleepDuration,
        interruptions: interruptionCount,
        sleepEfficiency: efficiency,
        quality: quality
      };
      
      // Load existing data and add new entry
      const existingData = await loadSleepData();
      const updatedData = [...existingData, sleepData];
      await saveSleepData(updatedData);
      
      // Navigate directly to sleep analytics page
      router.push('/sleep-analytics');
      
    } catch (error) {
      console.error('Error calculating sleep metrics:', error);
      Alert.alert('Error', 'Failed to calculate sleep metrics. Please check your inputs.');
    } finally {
      setIsCalculating(false);
    }
  };
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return `${hours}h ${mins}m`;
  };

  const getQualityColor = (quality: string) => {
    switch (quality) {
      case 'excellent': return '#4CAF50';
      case 'good': return '#8BC34A';
      case 'fair': return '#FF9800';
      case 'poor': return '#F44336';
      default: return Colors.light.subtext;
    }
  };

  const getStressLevelText = (level: number) => {
    if (level <= 2) return 'Very Low';
    if (level <= 4) return 'Low';
    if (level <= 6) return 'Moderate';
    if (level <= 8) return 'High';
    return 'Very High';
  };

  return (
    <PhaseBackgroundImage>
      <StatusBar style="light" />
      <View style={[styles.container, { paddingTop: insets.top }]}>
        
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={() => router.back()} 
            style={styles.backButton}
          >
            <ChevronLeft size={24} color="white" />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Moon size={28} color={Colors.light.evening.primary} />
            <Text style={styles.headerTitle}>Record Your Sleep</Text>
          </View>
        </View>

        <ScrollView 
          style={styles.content} 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          
          {/* Sleep Time Input */}
          <View style={styles.inputSection}>
            <View style={styles.inputHeader}>
              <Moon size={20} color={Colors.light.evening.primary} />
              <Text style={styles.inputLabel}>Sleep Time</Text>
            </View>
            <TouchableOpacity 
              style={styles.timeButton}
              onPress={() => setShowSleepTimePicker(true)}
            >
              <Clock size={18} color={Colors.light.text} />
              <Text style={styles.timeText}>{formatTime(sleepTime)}</Text>
            </TouchableOpacity>
          </View>

          {/* Wake Time Input */}
          <View style={styles.inputSection}>
            <View style={styles.inputHeader}>
              <Sun size={20} color={Colors.light.morning.primary} />
              <Text style={styles.inputLabel}>Wake Time</Text>
            </View>
            <TouchableOpacity 
              style={styles.timeButton}
              onPress={() => setShowWakeTimePicker(true)}
            >
              <Clock size={18} color={Colors.light.text} />
              <Text style={styles.timeText}>{formatTime(wakeTime)}</Text>
            </TouchableOpacity>
          </View>

          {/* Sleep Interruptions */}
          <View style={styles.inputSection}>
            <View style={styles.inputHeader}>
              <Activity size={20} color={Colors.light.work.primary} />
              <Text style={styles.inputLabel}>Sleep Interruptions</Text>
            </View>
            <TextInput
              style={styles.numberInput}
              value={interruptions}
              onChangeText={setInterruptions}
              placeholder="Number of times you woke up"
              placeholderTextColor={Colors.light.subtext}
              keyboardType="numeric"
              maxLength={2}
            />
          </View>

          {/* Caffeine Intake */}
          <View style={styles.inputSection}>
            <View style={styles.inputHeader}>
              <Coffee size={20} color={Colors.light.work.primary} />
              <Text style={styles.inputLabel}>Caffeine Intake (mg)</Text>
            </View>
            <TextInput
              style={styles.numberInput}
              value={caffeineIntake}
              onChangeText={setCaffeineIntake}
              placeholder="Total caffeine consumed yesterday"
              placeholderTextColor={Colors.light.subtext}
              keyboardType="numeric"
              maxLength={4}
            />
          </View>

          {/* Bedtime Phone Usage */}
          <View style={styles.inputSection}>
            <View style={styles.inputHeader}>
              <Smartphone size={20} color={Colors.light.noon.primary} />
              <Text style={styles.inputLabel}>Bedtime Phone Usage (minutes)</Text>
            </View>
            <TextInput
              style={styles.numberInput}
              value={phoneUsage}
              onChangeText={setPhoneUsage}
              placeholder="Screen time before bed"
              placeholderTextColor={Colors.light.subtext}
              keyboardType="numeric"
              maxLength={3}
            />
          </View>

          {/* Stress Level */}
          <View style={styles.inputSection}>
            <View style={styles.inputHeader}>
              <Brain size={20} color={Colors.light.evening.primary} />
              <Text style={styles.inputLabel}>Stress Level</Text>
            </View>
            <View style={styles.sliderContainer}>
              <Text style={styles.sliderLabel}>1 (Very Low)</Text>
              <Slider
                style={styles.slider}                minimumValue={1}
                maximumValue={10}
                step={1}
                value={stressLevel}
                onValueChange={setStressLevel}
                minimumTrackTintColor={Colors.light.morning.primary}
                maximumTrackTintColor={Colors.light.border}
              />
              <Text style={styles.sliderLabel}>10 (Very High)</Text>
            </View>
            <Text style={styles.stressValue}>
              Current: {stressLevel} ({getStressLevelText(stressLevel)})
            </Text>
          </View>

          {/* Calculate Button */}          <TouchableOpacity 
            style={styles.calculateButton}
            onPress={calculateSleepMetrics}
            disabled={isCalculating}
          >
            <Calculator size={20} color="white" />            <Text style={styles.calculateButtonText}>
              {isCalculating ? 'Calculating & Analyzing...' : 'Calculate & View Analytics'}
            </Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Time Pickers */}
        {showSleepTimePicker && (
          <DateTimePicker
            value={sleepTime}
            mode="time"
            is24Hour={false}
            display="default"
            onChange={(event, selectedTime) => {
              setShowSleepTimePicker(false);
              if (selectedTime) setSleepTime(selectedTime);
            }}
          />
        )}

        {showWakeTimePicker && (
          <DateTimePicker
            value={wakeTime}
            mode="time"
            is24Hour={false}
            display="default"
            onChange={(event, selectedTime) => {
              setShowWakeTimePicker(false);
              if (selectedTime) setWakeTime(selectedTime);
            }}
          />
        )}
      </View>
    </PhaseBackgroundImage>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  backButton: {
    marginRight: 12,
    padding: 8,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: 'white',
    marginLeft: 12,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  inputSection: {
    marginBottom: 24,
  },
  inputHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: 'white',
    marginLeft: 8,
  },
  timeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  timeText: {
    fontSize: 16,
    color: 'white',
    marginLeft: 8,
  },
  numberInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    fontSize: 16,
    color: 'white',
  },
  sliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
  },
  slider: {
    flex: 1,
    height: 40,
    marginHorizontal: 16,
  },
  sliderThumb: {
    backgroundColor: Colors.light.morning.primary,
    width: 20,
    height: 20,
  },
  sliderLabel: {
    fontSize: 12,
    color: Colors.light.subtext,
  },
  stressValue: {
    fontSize: 14,
    color: Colors.light.morning.primary,
    textAlign: 'center',
    marginTop: 8,
  },
  calculateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.morning.primary,
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 12,
    marginBottom: 24,
  },
  calculateButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    marginLeft: 8,
  },
  resultsSection: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  resultsTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: 'white',
    marginLeft: 8,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  metricCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    width: '48%',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
    marginTop: 8,
  },
  metricLabel: {
    fontSize: 12,
    color: Colors.light.subtext,
    textAlign: 'center',
    marginTop: 4,
  },
  qualitySection: {
    alignItems: 'center',
    marginBottom: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  qualityLabel: {
    fontSize: 14,
    color: Colors.light.subtext,
    marginBottom: 4,
  },
  qualityValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  debtSection: {
    alignItems: 'center',
    marginBottom: 20,
    padding: 12,
    backgroundColor: 'rgba(244, 67, 54, 0.1)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(244, 67, 54, 0.3)',
  },  debtLabel: {
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 4,
  },
  debtValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  analyticsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.work.primary,
    paddingVertical: 14,
    borderRadius: 12,
  },
  analyticsButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    marginLeft: 8,
  },
});
