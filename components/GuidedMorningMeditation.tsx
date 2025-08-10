import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { Play, Pause } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Colors, { getPhaseCardColor, getPhaseCardTextColor } from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import { getTimeOfDay } from '@/utils/dateUtils';

export interface GuidedMorningMeditationProps {
  onComplete?: () => void;
  compact?: boolean;
  title?: string;
  description?: string;
}

export default function GuidedMorningMeditation({ 
  onComplete, 
  compact = false,
  title,
  description
}: GuidedMorningMeditationProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const { userPreferences, currentPhase } = useAppStore();
  
  // Get phase-aware colors
  const cardColor = getPhaseCardColor(currentPhase);
  const textColor = getPhaseCardTextColor(currentPhase);
  
  const duration = userPreferences.preferredMeditationDuration || 5; // Default 5 minutes
  const currentTimePhase = getTimeOfDay(new Date());
  
  // Get phase-aware content
  const getPhaseContent = () => {
    switch (currentTimePhase) {
      case 'morning':
        return {
          title: 'Morning Meditation',
          description: 'Start your day with mindfulness and intention',
          guidance: 'Focus on setting positive intentions for the day ahead'
        };
      case 'afternoon':
        return {
          title: 'Morning Meditation',
          description: 'Reset and recharge your mind',
          guidance: 'Take a mindful break to restore your energy'
        };
      case 'evening':
        return {
          title: 'Evening Meditation',
          description: 'Wind down and reflect on your day',
          guidance: 'Let go of the day\'s stress and prepare for rest'
        };
      case 'night':
        return {
          title: 'Night Meditation',
          description: 'Calm your mind for peaceful sleep',
          guidance: 'Release tension and embrace tranquility'
        };
      default:
        return {
          title: 'Meditation',
          description: 'Take a moment for mindfulness',
          guidance: 'Focus on your breath and be present'
        };
    }
  };

  const phaseContent = getPhaseContent();
  const displayTitle = title || phaseContent.title;
  const displayDescription = description || phaseContent.description;
  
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
  
  React.useEffect(() => {
    let interval: number | null = null;

    if (isPlaying) {
      interval = window.setInterval(() => {
        setProgress((prev) => {
          const newProgress = prev + (100 / (duration * 60));

          if (newProgress >= 100) {
            clearInterval(interval!);
            setIsPlaying(false);
            if (onComplete) onComplete();
            return 100;
          }

          return newProgress;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, duration, onComplete]);

  const togglePlay = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setIsPlaying(!isPlaying);
  };
  
  if (compact) {
    return (
      <View style={[styles.compactContainer, { backgroundColor: cardColor }]}>
        <Text style={[styles.compactTitle, { color: textColor }]}>{displayTitle}</Text>
        <Text style={styles.compactSubtitle}>{displayDescription}</Text>
        
        <View style={styles.compactContent}>
          <View style={styles.compactPlayContainer}>
            <Pressable 
              style={[styles.compactPlayButton, { backgroundColor: getPhaseColor() }]}
              onPress={togglePlay}
            >
              {isPlaying ? (
                <Pause size={16} color="white" />
              ) : (
                <Play size={16} color="white" />
              )}
            </Pressable>
            <Text style={styles.compactDurationText}>{duration} minutes</Text>
          </View>
        </View>
        
        <View style={styles.compactProgressContainer}>
          <View 
            style={[
              styles.compactProgressBar, 
              { width: `${progress}%`, backgroundColor: getPhaseColor() }
            ]} 
          />
        </View>
      </View>
    );
  }
  
  return (
    <View style={[styles.container, { backgroundColor: cardColor }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: textColor }]}>{displayTitle}</Text>
        <Text style={styles.subtitle}>{displayDescription}</Text>
      </View>
      
      <View style={styles.progressContainer}>
        <View 
          style={[
            styles.progressBar,
            { width: `${progress}%`, backgroundColor: getPhaseColor() }
          ]} 
        />
      </View>
      
      <View style={styles.controlsContainer}>
        <Pressable 
          style={[styles.playButton, { backgroundColor: getPhaseColor() }]}
          onPress={togglePlay}
        >
          {isPlaying ? (
            <Pause size={24} color="white" />
          ) : (
            <Play size={24} color="white" />
          )}
        </Pressable>
        
        <Text style={styles.durationText}>{duration} minutes</Text>
      </View>
      
      {/* Phase-specific guidance */}
      <View style={styles.guidanceContainer}>
        <Text style={styles.guidanceText}>{phaseContent.guidance}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  compactContainer: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  compactTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  compactSubtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 16,
  },
  compactContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  compactPlayContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
    marginLeft: 20,
  },
  compactPlayButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  compactDurationText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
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
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.light.subtext,
  },
  compactDuration: {
    fontSize: 12,
    color: Colors.light.subtext,
  },
  progressContainer: {
    height: 8,
    backgroundColor: Colors.light.border,
    borderRadius: 4,
    marginBottom: 20,
    overflow: 'hidden',
  },
  compactProgressContainer: {
    height: 4,
    backgroundColor: Colors.light.border,
    borderRadius: 2,
    marginBottom: 8,
    overflow: 'hidden',
  },
  compactProgressBar: {
    height: '100%',
    borderRadius: 2,
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  controlsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  playButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  durationText: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.light.subtext,
  },
  guidanceContainer: {
    marginTop: 16,
    padding: 12,
    backgroundColor: Colors.light.background,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: Colors.light.primary,
  },
  guidanceText: {
    fontSize: 14,
    color: Colors.light.subtext,
    fontStyle: 'italic',
    lineHeight: 20,
  },
});
