import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Droplet, Plus, Minus } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import { getTodayISODate } from '@/utils/dateUtils';
import { updateWidgetData } from '@/utils/widgetUtils';
import { Platform } from 'react-native';
import HapticButton from '../HapticButton';
import * as Haptics from 'expo-haptics';

interface WaterTrackerWidgetProps {
  compact?: boolean;
  onPress?: () => void;
}

export default function WaterTrackerWidget({ 
  compact = false,
  onPress
}: WaterTrackerWidgetProps) {
  const { userPreferences, waterLogs, updateWaterCount } = useAppStore();
  const [waterCount, setWaterCount] = useState(0);
  
  // Get today's water count
  useEffect(() => {
    const todayLog = waterLogs.find(log => log.date === getTodayISODate());
    if (todayLog) {
      setWaterCount(todayLog.count);
    } else {
      setWaterCount(0);
    }
  }, [waterLogs]);
  
  // Update widget data
  useEffect(() => {
    if (Platform.OS !== 'web') {
      updateWidgetData({
        waterCount,
        waterGoal: userPreferences.dailyWaterGoal,
        waterPercentage: Math.round((waterCount / userPreferences.dailyWaterGoal) * 100)
      });
    }
  }, [waterCount, userPreferences.dailyWaterGoal]);
  
  const handleIncrement = () => {
    const newCount = Math.min(waterCount + 1, userPreferences.dailyWaterGoal);
    
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      if (newCount === userPreferences.dailyWaterGoal) {
        // Goal reached
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        // Regular increment
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    }
    
    setWaterCount(newCount);
    updateWaterCount(getTodayISODate(), newCount);
  };
  
  const handleDecrement = () => {
    const newCount = Math.max(waterCount - 1, 0);
    
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    setWaterCount(newCount);
    updateWaterCount(getTodayISODate(), newCount);
  };
  
  const progressPercentage = (waterCount / userPreferences.dailyWaterGoal) * 100;
  
  // Compact widget for small screens
  if (compact) {
    return (
      <HapticButton
        style={styles.compactContainer}
        onPress={onPress || (() => console.log('Default onPress handler'))}
      >
        <View style={styles.compactHeader}>
          <View style={styles.compactTitleContainer}>
            <Droplet size={16} color={Colors.light.secondary} />
            <Text style={styles.compactTitle}>Water</Text>
          </View>
          <Text style={styles.compactCount}>
            {waterCount}/{userPreferences.dailyWaterGoal}
          </Text>
        </View>
        
        <View style={styles.compactProgressContainer}>
          <View 
            style={[
              styles.progressBar, 
              { width: `${progressPercentage}%`, backgroundColor: Colors.light.secondary }
            ]} 
          />
        </View>
        
        <View style={styles.compactControls}>
          <Pressable 
            onPress={handleDecrement} 
            style={styles.compactButton}
            disabled={waterCount === 0}
          >
            <Minus size={16} color={waterCount === 0 ? Colors.light.inactive : Colors.light.subtext} />
          </Pressable>
          
          <Pressable 
            onPress={handleIncrement} 
            style={styles.compactButton}
            disabled={waterCount === userPreferences.dailyWaterGoal}
          >
            <Plus size={16} color={waterCount === userPreferences.dailyWaterGoal ? Colors.light.inactive : Colors.light.secondary} />
          </Pressable>
        </View>
      </HapticButton>
    );
  }
  
  // Full widget
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Droplet size={24} color={Colors.light.secondary} />
          <Text style={styles.title}>Water Tracker</Text>
        </View>
        <Text style={styles.subtitle}>Stay hydrated throughout the day</Text>
      </View>
      
      <View style={styles.trackerContainer}>
        <View style={styles.countContainer}>
          <Text style={styles.count}>{waterCount}</Text>
          <Text style={styles.goal}>of {userPreferences.dailyWaterGoal} glasses</Text>
        </View>
        
        <View style={styles.progressContainer}>
          <View 
            style={[
              styles.progressBar, 
              { width: `${progressPercentage}%`, backgroundColor: Colors.light.secondary }
            ]} 
          />
        </View>
      </View>
      
      <View style={styles.controlsContainer}>
        <Pressable 
          style={[styles.controlButton, styles.decrementButton]} 
          onPress={handleDecrement}
          disabled={waterCount === 0}
        >
          <Minus size={20} color={waterCount === 0 ? Colors.light.inactive : Colors.light.text} />
        </Pressable>
        
        <Pressable 
          style={[styles.controlButton, styles.incrementButton]} 
          onPress={handleIncrement}
          disabled={waterCount === userPreferences.dailyWaterGoal}
        >
          <Plus size={20} color={waterCount === userPreferences.dailyWaterGoal ? Colors.light.inactive : Colors.light.text} />
        </Pressable>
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
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  compactTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
    marginLeft: 8,
  },
  compactTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
    marginLeft: 4,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.light.subtext,
  },
  trackerContainer: {
    marginBottom: 20,
  },
  countContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  count: {
    fontSize: 36,
    fontWeight: '600',
    color: Colors.light.secondary,
  },
  compactCount: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.secondary,
  },
  goal: {
    fontSize: 14,
    color: Colors.light.subtext,
  },
  progressContainer: {
    height: 8,
    backgroundColor: Colors.light.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  compactProgressContainer: {
    height: 4,
    backgroundColor: Colors.light.border,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBar: {
    height: '100%',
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
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  compactButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.background,
  },
  incrementButton: {
    borderColor: Colors.light.secondary,
  },
  decrementButton: {},
});
