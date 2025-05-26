import React from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { Heart, PenSquare } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import * as Haptics from 'expo-haptics';

interface MoodGratitudeWidgetProps {
  compact?: boolean;
}

export default function MoodGratitudeWidget({ compact = false }: MoodGratitudeWidgetProps) {
  const { moodEntries, gratitudeEntries } = useAppStore();
  
  const latestMood = moodEntries.length > 0 ? moodEntries[0].mood : null;
  const todayDate = new Date().toISOString().split('T')[0];
  const todayGratitude = gratitudeEntries.find(entry => entry.date.startsWith(todayDate));
  
  const getMoodEmoji = (mood: string | null) => {
    switch (mood) {
      case 'terrible':
        return '😞';
      case 'bad':
        return '😕';
      case 'neutral':
        return '😐';
      case 'good':
        return '🙂';
      case 'great':
        return '😄';
      default:
        return '😐';
    }
  };
  
  const addGratitude = () => {
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    // In a real app, this would navigate to the gratitude entry screen
    console.log('Add gratitude entry');
  };
  
  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <View style={styles.compactHeader}>
          <Heart size={16} color={Colors.light.primary} />
          <Text style={styles.compactTitle}>Mood & Gratitude</Text>
        </View>
        <View style={styles.compactContent}>
          {latestMood && (
            <Text style={styles.compactMood}>{getMoodEmoji(latestMood)}</Text>
          )}
          {todayGratitude ? (
            <Text style={styles.compactGratitude} numberOfLines={1}>
              {todayGratitude.content}
            </Text>
          ) : (
            <Pressable style={styles.compactAddButton} onPress={addGratitude}>
              <PenSquare size={14} color={Colors.light.primary} />
            </Pressable>
          )}
        </View>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mood & Gratitude</Text>
      </View>
      
      <View style={styles.moodSection}>
        <Text style={styles.sectionTitle}>Today's Mood</Text>
        {latestMood ? (
          <View style={styles.moodDisplay}>
            <Text style={styles.moodEmoji}>{getMoodEmoji(latestMood)}</Text>
            <Text style={styles.moodText}>
              {latestMood.charAt(0).toUpperCase() + latestMood.slice(1)}
            </Text>
          </View>
        ) : (
          <Pressable style={styles.addMoodButton}>
            <Text style={styles.addButtonText}>Log Mood</Text>
          </Pressable>
        )}
      </View>
      
      <View style={styles.gratitudeSection}>
        <Text style={styles.sectionTitle}>Today's Gratitude</Text>
        {todayGratitude ? (
          <View style={styles.gratitudeDisplay}>
            <Text style={styles.gratitudeText} numberOfLines={3}>
              {todayGratitude.content}
            </Text>
          </View>
        ) : (
          <Pressable style={styles.addGratitudeButton} onPress={addGratitude}>
            <Heart size={16} color="white" />
            <Text style={styles.addButtonText}>Add Gratitude</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 16,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
  },
  moodSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.subtext,
    marginBottom: 8,
  },
  moodDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 12,
  },
  moodEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  moodText: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.light.text,
  },
  addMoodButton: {
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  gratitudeSection: {
    marginBottom: 8,
  },
  gratitudeDisplay: {
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 12,
  },
  gratitudeText: {
    fontSize: 14,
    color: Colors.light.text,
    lineHeight: 20,
  },
  addGratitudeButton: {
    backgroundColor: Colors.light.primary,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
  },
  compactContainer: {
    backgroundColor: Colors.light.card,
    borderRadius: 12,
    padding: 12,
    height: 120,
  },
  compactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  compactTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
  },
  compactContent: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  compactMood: {
    fontSize: 28,
    marginBottom: 8,
  },
  compactGratitude: {
    fontSize: 12,
    color: Colors.light.text,
    textAlign: 'center',
  },
  compactAddButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.light.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
