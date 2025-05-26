import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { Play, Pause } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useAppStore } from '@/store/appStore';

export interface GuidedMorningMeditationProps {
  onComplete?: () => void;
  compact?: boolean;
  title?: string;
  description?: string;
}

export default function GuidedMorningMeditation({ 
  onComplete, 
  compact = false,
  title = "Morning Meditation",
  description = "Start your day with mindfulness"
}: GuidedMorningMeditationProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const { userPreferences } = useAppStore();
  
  const duration = userPreferences.preferredMeditationDuration || 5; // Default 5 minutes
  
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
      <View style={styles.compactContainer}>
        <View style={styles.compactHeader}>
          <Text style={styles.compactTitle}>{title}</Text>
          <Text style={styles.compactDuration}>{duration} min</Text>
        </View>
        
        <View style={styles.compactProgressContainer}>
          <View 
            style={[
              styles.progressBar,
              { width: `${progress}%` }
            ]} 
          />
        </View>
        
        <Pressable 
          style={styles.compactPlayButton}
          onPress={togglePlay}
        >
          {isPlaying ? (
            <Pause size={16} color={Colors.light.primary} />
          ) : (
            <Play size={16} color={Colors.light.primary} />
          )}
        </Pressable>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{description}</Text>
      </View>
      
      <View style={styles.progressContainer}>
        <View 
          style={[
            styles.progressBar,
            { width: `${progress}%` }
          ]} 
        />
      </View>
      
      <View style={styles.controlsContainer}>
        <Pressable 
          style={styles.playButton}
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 20,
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
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 4,
  },
  compactTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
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
  progressBar: {
    height: '100%',
    backgroundColor: Colors.light.primary,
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
    backgroundColor: Colors.light.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  compactPlayButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.light.background,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-end',
  },
  durationText: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.light.subtext,
  },
});
