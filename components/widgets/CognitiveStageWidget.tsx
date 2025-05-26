import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Animated } from 'react-native';
import { Brain, ChevronRight, ChevronLeft } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import { CognitiveStage, DayPhase } from '@/types';
import { updateWidgetData } from '@/utils/widgetUtils';
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

interface CognitiveStageWidgetProps {
  compact?: boolean;
  onPress?: () => void;
}

export default function CognitiveStageWidget({ 
  compact = false,
  onPress
}: CognitiveStageWidgetProps) {
  const { cognitiveStage, currentPhase, setCognitiveStage, advanceToNextStage } = useAppStore();
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  
  // Update widget data
  useEffect(() => {
    if (Platform.OS !== 'web') {
      updateWidgetData({
        cognitiveStage,
        currentPhase,
        stageDescription: getStageDescription()
      });
    }
  }, [cognitiveStage, currentPhase]);
  
  // Handle stage change
  const handleStageChange = (direction: 'prev' | 'next') => {
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    let newStage: CognitiveStage;
    
    if (direction === 'next') {
      newStage = (cognitiveStage < 12 ? cognitiveStage + 1 : cognitiveStage) as CognitiveStage;
    } else {
      newStage = (cognitiveStage > 1 ? cognitiveStage - 1 : cognitiveStage) as CognitiveStage;
    }
    
    // Animate transition
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 0.7,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      })
    ]).start();
    
    // Animate scale
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.05,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      })
    ]).start();
    
    setCognitiveStage(newStage);
  };
  
  // Get phase color
  const getPhaseColor = (phase: DayPhase) => {
    switch (phase) {
      case 'morning':
        return Colors.light.morning.primary;
      case 'work':
        return Colors.light.work.primary;
      case 'evening':
        return Colors.light.evening.primary;
      case 'noon':
        return Colors.light.noon.primary;
      default:
        return Colors.light.primary;
    }
  };
  
  // Get phase name
  const getPhaseName = (phase: DayPhase): string => {
    switch (phase) {
      case 'morning':
        return "Morning";
      case 'work':
        return "Work";
      case 'evening':
        return "Evening";
      case 'noon':
        return "Leisure";
      default:
        return "Morning";
    }
  };
  
  // Get stage description
  const getStageDescription = (): string => {
    switch (cognitiveStage) {
      // Morning stages
      case 1:
        return "Just woke up";
      case 2:
        return "Morning routine";
      case 3:
        return "Day planning";
      
      // Work stages
      case 4:
        return "Deep focus";
      case 5:
        return "Task management";
      case 6:
        return "Wrapping up";
      
      // Evening stages
      case 7:
        return "Personal time";
      case 8:
        return "Wind down";
      case 9:
        return "Sleep prep";
      
      // Noon stages (weekend/non-work day)
      case 10:
        return "Free time";
      case 11:
        return "Activities";
      case 12:
        return "Relaxation";
      
      default:
        return "Just woke up";
    }
  };
  
  // Get the relative stage (1-3) within the current phase
  const getRelativeStage = (): number => {
    if (currentPhase === 'morning') return cognitiveStage;
    if (currentPhase === 'work') return cognitiveStage - 3;
    if (currentPhase === 'evening') return cognitiveStage - 6;
    return cognitiveStage - 9; // noon phase
  };
  
  // Compact widget for small screens
  if (compact) {
    return (
      <Pressable style={styles.compactContainer} onPress={onPress}>
        <View style={styles.compactHeader}>
          <Text style={[styles.compactPhase, { color: getPhaseColor(currentPhase) }]}>
            {getPhaseName(currentPhase)}
          </Text>
          <View 
            style={[
              styles.compactStageIndicator,
              { backgroundColor: getPhaseColor(currentPhase) }
            ]}
          >
            <Text style={styles.compactStageNumber}>{getRelativeStage()}</Text>
          </View>
        </View>
        
        <Text style={styles.compactDescription} numberOfLines={1}>
          {getStageDescription()}
        </Text>
      </Pressable>
    );
  }
  
  // Full widget
  return (
    <Animated.View 
      style={[
        styles.container,
        { 
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }]
        }
      ]}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Cognitive Stage</Text>
        <View 
          style={[
            styles.phaseIndicator,
            { backgroundColor: `${getPhaseColor(currentPhase)}20` }
          ]}
        >
          <Text style={[styles.phaseText, { color: getPhaseColor(currentPhase) }]}>
            {getPhaseName(currentPhase)}
          </Text>
        </View>
      </View>
      
      <View style={styles.stageContainer}>
        <Pressable 
          style={[
            styles.arrowButton,
            cognitiveStage === 1 && styles.disabledButton
          ]}
          onPress={() => handleStageChange('prev')}
          disabled={cognitiveStage === 1}
        >
          <ChevronLeft 
            size={20} 
            color={cognitiveStage === 1 ? Colors.light.inactive : Colors.light.subtext} 
          />
        </Pressable>
        
        <View style={styles.stageContent}>
          <View 
            style={[
              styles.stageCircle,
              { borderColor: getPhaseColor(currentPhase) }
            ]}
          >
            <Text style={[styles.stageNumber, { color: getPhaseColor(currentPhase) }]}>
              {cognitiveStage}
            </Text>
          </View>
          
          <Text style={styles.stageDescription}>
            {getStageDescription()}
          </Text>
        </View>
        
        <Pressable 
          style={[
            styles.arrowButton,
            cognitiveStage === 12 && styles.disabledButton
          ]}
          onPress={() => handleStageChange('next')}
          disabled={cognitiveStage === 12}
        >
          <ChevronRight 
            size={20} 
            color={cognitiveStage === 12 ? Colors.light.inactive : Colors.light.subtext} 
          />
        </Pressable>
      </View>
      
      <Pressable 
        style={[
          styles.advanceButton,
          { backgroundColor: getPhaseColor(currentPhase) }
        ]}
        onPress={advanceToNextStage}
        disabled={cognitiveStage === 12}
      >
        <Brain size={16} color="white" />
        <Text style={styles.advanceText}>Advance to Next Stage</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 16,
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  compactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
  },
  phaseIndicator: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  phaseText: {
    fontSize: 14,
    fontWeight: '500',
  },
  compactPhase: {
    fontSize: 14,
    fontWeight: '600',
  },
  compactStageIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  compactStageNumber: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
  },
  stageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  arrowButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.light.background,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  disabledButton: {
    backgroundColor: Colors.light.inactive + '20',
    borderColor: Colors.light.inactive,
  },
  stageContent: {
    alignItems: 'center',
  },
  stageCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  stageNumber: {
    fontSize: 24,
    fontWeight: '600',
  },
  stageDescription: {
    fontSize: 14,
    color: Colors.light.text,
    textAlign: 'center',
  },
  compactDescription: {
    fontSize: 12,
    color: Colors.light.subtext,
  },
  advanceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  advanceText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
});
