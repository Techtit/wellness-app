import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Droplet } from 'lucide-react-native';
import Colors, { getPhaseCardColor, getPhaseCardTextColor } from '@/constants/colors';
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '@/store/appStore';
import HapticButton from './HapticButton';
import AnimatedWaterBottle from './AnimatedWaterBottle';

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
  const { currentPhase } = useAppStore();
  const [waterCount, setWaterCount] = useState(0);
  const [shouldAnimateBubbles, setShouldAnimateBubbles] = useState(false);
  
  // Get the appropriate card background color and text color based on current phase
  const cardBackgroundColor = getPhaseCardColor(currentPhase);
  const cardTextColor = getPhaseCardTextColor(currentPhase);
  
  const handleIncrement = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    const newCount = Math.min(waterCount + 1, dailyGoal);
    setWaterCount(newCount);
    setShouldAnimateBubbles(true);
    
    // Reset bubble animation trigger after a short delay
    setTimeout(() => setShouldAnimateBubbles(false), 100);
    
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
  
  const handleReset = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setWaterCount(0);
    if (onUpdate) onUpdate(0);  };
  
  const progressPercentage = (waterCount / dailyGoal) * 100;
  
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
    if (compact) {
    return (      <View style={[styles.compactContainer, { backgroundColor: cardBackgroundColor }]}>
        <View style={styles.compactHeader}>
          <Droplet size={18} color={getPhaseColor()} fill={getPhaseColor()} />
          <Text style={[styles.compactTitle, { color: cardTextColor }]}>Water Tracker</Text>
        </View>
        
        <Text style={[styles.compactSubtitle, { color: cardTextColor }]}>Stay hydrated throughout day</Text>
          <View style={styles.compactContent}>          <View style={styles.compactStats}>
            <Text style={[styles.compactWaterCount, { color: cardTextColor }]}>{waterCount}</Text>
            <Text style={[styles.compactGoalText, { color: cardTextColor }]}>of {dailyGoal} glasses</Text>
          </View>
            <View style={styles.compactBottleContainer}>
            <AnimatedWaterBottle 
              waterLevel={waterCount} 
              shouldAnimateBubbles={shouldAnimateBubbles}
            />
          </View>
        </View>          <View style={styles.compactControls}>          <Pressable 
            style={[styles.compactButton, { opacity: waterCount === 0 ? 0.5 : 1 }]} 
            onPress={handleDecrement}
            disabled={waterCount === 0}
          >
            <Text style={{ fontSize: 16, color: waterCount === 0 ? '#ccc' : getPhaseColor() }}>-</Text>
          </Pressable>
          
          <Pressable 
            style={[styles.compactResetButton]} 
            onPress={handleReset}
            disabled={waterCount === 0}
          >
            <Text style={{ fontSize: 12, color: waterCount === 0 ? '#ccc' : getPhaseColor() }}>Reset</Text>
          </Pressable>
          
          <Pressable 
            style={[styles.compactButton, { opacity: waterCount === dailyGoal ? 0.5 : 1 }]} 
            onPress={handleIncrement}
            disabled={waterCount === dailyGoal}
          >
            <Text style={{ fontSize: 16, color: waterCount === dailyGoal ? '#ccc' : getPhaseColor() }}>+</Text>
          </Pressable>
        </View>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Droplet size={24} color={getPhaseColor()} />
          <Text style={styles.title}>Water Tracker</Text>
        </View>
        <Text style={styles.subtitle}>Stay hydrated throughout the day</Text>
      </View>
      
      <View style={styles.trackerContainer}>
        <View style={styles.countContainer}>
          <Text style={styles.count}>{waterCount}</Text>
          <Text style={styles.goal}>of {dailyGoal} glasses</Text>
        </View>          <View style={styles.progressContainer}>
          <View 
            style={[
              styles.progressBar, 
              { width: `${progressPercentage}%`, backgroundColor: getPhaseColor() }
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
  },  compactContainer: {
    flex: 1,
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
  },  compactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
    paddingHorizontal: 2,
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
  },  compactTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    flex: 1,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.light.subtext,
  },  compactSubtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 16,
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
  },  progressContainer: {
    height: 8,
    backgroundColor: Colors.light.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },  compactContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  compactStats: {
    flex: 1,
  },  compactWaterCount: {
    fontSize: 32,
    fontWeight: '300',
    color: '#4A90E2',
    lineHeight: 36,
  },  compactGoalText: {
    fontSize: 14,
    color: '#FFFFFF',
    marginTop: 4,
  },compactBottleContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },

  compactControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },  controlsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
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
  },  compactButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0F0F0',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  compactResetButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0F0F0',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  incrementButton: {
    borderColor: Colors.light.secondary,
  },
  decrementButton: {},
});
