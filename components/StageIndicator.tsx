import React from 'react';
import { View, Text, StyleSheet, Pressable, Animated } from 'react-native';
import { CognitiveStage, DayPhase } from '@/types';
import Colors from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import { useEffect, useRef } from 'react';

// Custom debounce implementation
function debounce(func: (...args: any[]) => void, delay: number) {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: any[]) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
}

interface StageIndicatorProps {
  onStageChange?: (stage: CognitiveStage) => void;
}

export default function StageIndicator({ onStageChange }: StageIndicatorProps) {
  const { cognitiveStage, currentPhase, setCognitiveStage } = useAppStore();
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef([
    new Animated.Value(1),
    new Animated.Value(1),
    new Animated.Value(1)
  ]).current;
  
  // Get the relative stage (1-3) within the current phase
  const getRelativeStage = (): number => {
    if (currentPhase === 'morning') return cognitiveStage;
    if (currentPhase === 'work') return cognitiveStage - 3;
    if (currentPhase === 'evening') return cognitiveStage - 6;
    return cognitiveStage - 9; // noon phase
  };
  
  // Debounced version of setCognitiveStage
  const debouncedSetCognitiveStage = debounce((stage, setCognitiveStage, onStageChange) => {
    setCognitiveStage(stage);
    if (onStageChange) {
      onStageChange(stage);
    }
  }, 300); // 300ms debounce delay
  
  // Handle stage press
  const handleStagePress = (relativeStage: number) => {
    let newStage: CognitiveStage;
    
    if (currentPhase === 'morning') {
      newStage = relativeStage as CognitiveStage;
    } else if (currentPhase === 'work') {
      newStage = (relativeStage + 3) as CognitiveStage;
    } else if (currentPhase === 'evening') {
      newStage = (relativeStage + 6) as CognitiveStage;
    } else { // noon phase
      newStage = (relativeStage + 9) as CognitiveStage;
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
    
    // Animate the selected stage button
    Animated.sequence([
      Animated.timing(scaleAnim[relativeStage - 1], {
        toValue: 1.2,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim[relativeStage - 1], {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      })
    ]).start();
    
    // Use custom debounced function
    debouncedSetCognitiveStage(newStage, setCognitiveStage, onStageChange);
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
      case 'night':
        return Colors.light.night.primary;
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
      case 'night':
        return "Night";
      case 'noon':
        return "Leisure";
      default:
        return "Morning";
    }
  };

  // Get text color for night phase
  const getTextColor = () => {
    return currentPhase === 'night' ? Colors.light.night.text : Colors.light.text;
  };
  
  // Get stage description
  const getStageDescription = (): string => {
    // For stage 1, show phase-appropriate message
    if (cognitiveStage === 1) {
      if (currentPhase === 'morning') return "Just woke up";
      if (currentPhase === 'work') return "I am energized";
      if (currentPhase === 'evening') return "Almost tired";
      if (currentPhase === 'night') return "Omw to sleep";
      return "Free time"; // noon phase
    }
    
    switch (cognitiveStage) {
      // Morning stages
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
        // Return phase-appropriate default message
        if (currentPhase === 'morning') return "Just woke up";
        if (currentPhase === 'work') return "I am energized";
        if (currentPhase === 'evening') return "Almost tired";
        if (currentPhase === 'night') return "Omw to sleep";
        return "Free time"; // noon phase
    }
  };
  
  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      {/* Phase indicator */}
      <View style={styles.phaseIndicator}>
        <Text style={[styles.phaseName, { color: getPhaseColor(currentPhase) }]}>
          {getPhaseName(currentPhase)}
        </Text>
      </View>
      
      {/* Stage selector */}
      <View style={styles.stagesContainer}>
        {[1, 2, 3].map((relativeStage) => (
          <Animated.View 
            key={relativeStage}
            style={{ 
              transform: [{ scale: scaleAnim[relativeStage - 1] }]
            }}
          >
            <Pressable
              style={[
                styles.stageButton,
                getRelativeStage() === relativeStage && [
                  styles.activeStage,
                  { backgroundColor: getPhaseColor(currentPhase), borderColor: getPhaseColor(currentPhase) }
                ]
              ]}
              onPress={() => handleStagePress(relativeStage)}
            >
              <Text 
                style={[
                  styles.stageText,
                  getRelativeStage() === relativeStage && styles.activeStageText
                ]}
              >
                {relativeStage}
              </Text>
            </Pressable>
          </Animated.View>
        ))}
      </View>
      
      <Text style={[styles.stageDescription, { color: currentPhase === 'night' ? Colors.light.night.text : getPhaseColor(currentPhase) }]}>
        {getStageDescription()}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 10,
  },
  phaseIndicator: {
    marginBottom: 12,
  },
  phaseName: {
    fontSize: 16,
    fontWeight: '600',
  },
  stagesContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  stageButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.light.card,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.light.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  activeStage: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  stageText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.subtext,
  },
  activeStageText: {
    color: 'white',
  },
  stageDescription: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.primary,
    marginTop: 8,
  },
});
