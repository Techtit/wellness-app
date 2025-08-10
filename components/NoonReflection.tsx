import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, ScrollView, Platform } from 'react-native';
import { Star, Camera, Send, Plus, Smile, Frown } from 'lucide-react-native';
import Colors, { getPhaseCardColor, getPhaseCardTextColor } from '@/constants/colors';
import { NoonReflection as NoonReflectionType } from '@/types';
import { getTodayISODate } from '@/utils/dateUtils';
import * as Haptics from 'expo-haptics';
import { MoodIcon } from './MoodIcon';
import { useAppStore } from '@/store/appStore';

interface NoonReflectionProps {
  onSave?: (reflection: NoonReflectionType) => void;
  compact?: boolean;
}

export default function NoonReflection({ onSave, compact = false }: NoonReflectionProps) {
  const { currentPhase } = useAppStore();
  const [mood, setMood] = useState<'terrible' | 'bad' | 'neutral' | 'good' | 'great' | ''>('');
  const [activities, setActivities] = useState<string[]>([]);
  const [insights, setInsights] = useState('');
  const [currentActivity, setCurrentActivity] = useState('');

  // Get phase-aware colors
  const cardColor = getPhaseCardColor(currentPhase);
  const textColor = getPhaseCardTextColor(currentPhase);
  const isNightPhase = currentPhase === 'night';
  
  // Dynamic title based on phase
  const getTitle = () => {
    if (isNightPhase) return 'Night Reflection';
    return 'Noon Reflection';
  };

  const handleAddActivity = () => {
    if (currentActivity.trim()) {
      // Provide haptic feedback
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      
      setActivities([...activities, currentActivity.trim()]);
      setCurrentActivity('');
    }
  };

  const handleSave = () => {
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    
    if (onSave && mood) {
      onSave({
        id: Date.now().toString(),
        date: getTodayISODate(),
        mood: mood as 'terrible' | 'bad' | 'neutral' | 'good' | 'great',
        activities,
        insights
      });
    }
  };

  const renderMoodButtons = () => {
    const moods: Array<{value: 'terrible' | 'bad' | 'neutral' | 'good' | 'great', label: string}> = [
      { value: 'terrible', label: 'Terrible' },
      { value: 'bad', label: 'Bad' },
      { value: 'neutral', label: 'Neutral' },
      { value: 'good', label: 'Good' },
      { value: 'great', label: 'Great' }
    ];

    return (
      <View style={styles.moodContainer}>
        {moods.map((moodOption) => (
          <Pressable
            key={moodOption.value}
            style={[
              styles.moodButton,
              mood === moodOption.value && styles.selectedMoodButton
            ]}
            onPress={() => {
              // Provide haptic feedback
              if (Platform.OS !== 'web') {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
              setMood(moodOption.value);
            }}
          >
            <MoodIcon mood={moodOption.value} size={20} style={{ marginBottom: 4 }} />
            <Text style={[
              styles.moodLabel,
              mood === moodOption.value && styles.selectedMoodLabel,
              isNightPhase && mood !== moodOption.value && { color: textColor }
            ]}>
              {moodOption.label}
            </Text>
          </Pressable>
        ))}
      </View>
    );
  };

  if (compact) {
    return (
      <View style={[styles.compactContainer, { backgroundColor: cardColor }]}>
        <View style={styles.compactHeader}>
          <Text style={[styles.compactTitle, { color: textColor }]}>{getTitle()}</Text>
        </View>
        
        <View style={styles.compactMoodRow}>
          <Text style={[styles.compactLabel, { color: textColor }]}>How's your day?</Text>
          {renderMoodButtons()}
        </View>
        
        <View style={styles.compactInputContainer}>
          <TextInput
            style={[
              styles.compactInput,
              isNightPhase && {
                backgroundColor: '#FFFFFF',
                color: Colors.light.text,
                borderColor: '#E5E5E5'
              }
            ]}
            placeholder="What insights do you have..."
            placeholderTextColor={isNightPhase ? Colors.light.subtext : undefined}
            value={insights}
            onChangeText={setInsights}
            multiline
            numberOfLines={2}
          />
        </View>
        
        <Pressable 
          style={[
            styles.compactSaveButton,
            (!mood || !insights.trim()) && styles.disabledButton
          ]}
          onPress={handleSave}
          disabled={!mood || !insights.trim()}
        >
          <Text style={styles.compactSaveButtonText}>Save Reflection</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: cardColor }]}>
      <Text style={[styles.title, { color: textColor }]}>{getTitle()}</Text>
      
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: textColor }]}>How's your day going?</Text>
        {renderMoodButtons()}
      </View>
      
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: textColor }]}>Activities I did today:</Text>
        
        <View style={styles.inputContainer}>
          <TextInput
            style={[
              styles.input,
              isNightPhase && {
                backgroundColor: '#FFFFFF',
                color: Colors.light.text,
                borderColor: '#E5E5E5'
              }
            ]}
            placeholder="Add an activity..."
            placeholderTextColor={isNightPhase ? Colors.light.subtext : undefined}
            value={currentActivity}
            onChangeText={setCurrentActivity}
            onSubmitEditing={handleAddActivity}
          />
          <Pressable 
            style={styles.addButton}
            onPress={handleAddActivity}
          >
            <Plus size={20} color="white" />
          </Pressable>
        </View>
        
        <ScrollView style={styles.listContainer}>
          {activities.map((activity, index) => (
            <View key={index} style={[
              styles.listItem,
              isNightPhase && {
                backgroundColor: '#FFFFFF',
                borderColor: '#E5E5E5'
              }
            ]}>
              <Text style={[
                styles.listItemText,
                isNightPhase && { color: Colors.light.text }
              ]}>{activity}</Text>
            </View>
          ))}
        </ScrollView>
      </View>
      
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: textColor }]}>Insights and reflections:</Text>
        
        <TextInput
          style={[
            styles.insightsInput,
            isNightPhase && {
              backgroundColor: '#FFFFFF',
              color: Colors.light.text,
              borderColor: '#E5E5E5'
            }
          ]}
          placeholder="Share your thoughts and insights from today..."
          placeholderTextColor={isNightPhase ? Colors.light.subtext : undefined}
          value={insights}
          onChangeText={setInsights}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />
      </View>
      
      <Pressable 
        style={[
          styles.saveButton,
          (!mood || !insights.trim()) && styles.disabledButton
        ]}
        onPress={handleSave}
        disabled={!mood || !insights.trim()}
      >
        <Text style={styles.saveButtonText}>Save Reflection</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 8,
  },
  moodContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  moodButton: {
    alignItems: 'center',
    padding: 8,
    borderRadius: 12,
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.border,
    minWidth: 60,
  },
  selectedMoodButton: {
    backgroundColor: Colors.light.noon.primary,
    borderColor: Colors.light.noon.primary,
  },
  moodEmoji: {
    fontSize: 20,
    marginBottom: 4,
  },
  moodLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.light.text,
  },
  selectedMoodLabel: {
    color: 'white',
  },
  inputContainer: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.light.background,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: Colors.light.text,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  insightsInput: {
    backgroundColor: Colors.light.background,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: Colors.light.text,
    borderWidth: 1,
    borderColor: Colors.light.border,
    minHeight: 80,
  },
  addButton: {
    backgroundColor: Colors.light.noon.primary,
    width: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    marginLeft: 8,
  },
  listContainer: {
    maxHeight: 100,
  },
  listItem: {
    backgroundColor: Colors.light.background,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  listItemText: {
    fontSize: 14,
    color: Colors.light.text,
  },
  saveButton: {
    backgroundColor: Colors.light.noon.primary,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  disabledButton: {
    backgroundColor: Colors.light.inactive,
  },
  
  // Compact styles
  compactContainer: {
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  compactHeader: {
    marginBottom: 12,
  },
  compactTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  compactMoodRow: {
    marginBottom: 12,
  },
  compactLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  compactInputContainer: {
    marginBottom: 12,
  },
  compactInput: {
    backgroundColor: Colors.light.background,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: Colors.light.text,
    borderWidth: 1,
    borderColor: Colors.light.border,
    minHeight: 60,
  },
  compactSaveButton: {
    backgroundColor: Colors.light.noon.primary,
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  compactSaveButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
  },
});
