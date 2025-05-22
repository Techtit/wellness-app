import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Droplet } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import HapticButton from './HapticButton';

interface WaterTrackerProps {
  dailyGoal?: number; // in glasses
  compact?: boolean;
  onUpdate?: (count: number) => void;
}

export default function WaterTracker({ 
  dailyGoal = 8, 
  compact = false,
  onUpdate
}: WaterTrackerProps) {
  const [waterCount, setWaterCount] = useState(0);
  
  const handleIncrement = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    const newCount = Math.min(waterCount + 1, dailyGoal);
    setWaterCount(newCount);
    if (onUpdate) onUpdate(newCount);
  };
  
  const handleDecrement = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    const newCount = Math.max(waterCount - 1, 0);
    setWaterCount(newCount);
    if (onUpdate) onUpdate(newCount);
  };
  
  const progressPercentage = (waterCount / dailyGoal) * 100;
  
  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <View style={styles.compactHeader}>
          <View style={styles.compactTitleContainer}>
            <Droplet size={16} color={Colors.light.secondary} />
            <Text style={styles.compactTitle}>Water</Text>
          </View>
          <Text style={styles.compactCount}>
            {waterCount}/{dailyGoal}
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
          <HapticButton
            title="-"
            onPress={handleDecrement}
            hapticType="light"
            style={styles.compactButton}
            textStyle={{ color: Colors.light.subtext, fontSize: 16 }}
          />
          <HapticButton
            title="+"
            onPress={handleIncrement}
            hapticType="light"
            style={styles.compactButton}
            textStyle={{ color: Colors.light.secondary, fontSize: 16 }}
          />
        </View>
      </View>
    );
  }
  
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
          <Text style={styles.goal}>of {dailyGoal} glasses</Text>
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
          <Text style={{ fontSize: 20, color: waterCount === 0 ? Colors.light.inactive : Colors.light.text }}>-</Text>
        </Pressable>
        
        <Pressable 
          style={[styles.controlButton, styles.incrementButton]} 
          onPress={handleIncrement}
          disabled={waterCount === dailyGoal}
        >
          <Text style={{ fontSize: 20, color: waterCount === dailyGoal ? Colors.light.inactive : Colors.light.text }}>+</Text>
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
    marginVertical: 4,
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
