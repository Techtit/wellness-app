import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, ScrollView, Platform } from 'react-native';
import { Star, Camera, Send, Plus, Smile, Frown } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { NoonReflection as NoonReflectionType } from '@/types';
import { getTodayISODate } from '@/utils/dateUtils';
import * as Haptics from 'expo-haptics';

interface NoonReflectionProps {
  onSave?: (reflection: NoonReflectionType) => void;
  compact?: boolean;
}

export default function NoonReflection({ onSave, compact = false }: NoonReflectionProps) {
  const [mood, setMood] = useState<'terrible' | 'bad' | 'neutral' | 'good' | 'great' | ''>('');
  const [activities, setActivities] = useState<string[]>([]);
  const [insights, setInsights] = useState('');
  const [currentActivity, setCurrentActivity] = useState('');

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
    const moods: Array<{value: 'terrible' | 'bad' | 'neutral' | 'good' | 'great', emoji: string, label: string}> = [
      { value: 'terrible', emoji: '😢', label: 'Terrible' },
      { value: 'bad', emoji: '😞', label: 'Bad' },
      { value: 'neutral', emoji: '😐', label: 'Neutral' },
      { value: 'good', emoji: '😊', label: 'Good' },
      { value: 'great', emoji: '😍', label: 'Great' }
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
            <Text style={styles.moodEmoji}>{moodOption.emoji}</Text>
            <Text style={[
              styles.moodLabel,
              mood === moodOption.value && styles.selectedMoodLabel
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
      <View style={styles.compactContainer}>
        <View style={styles.compactHeader}>
          <Text style={styles.compactTitle}>Noon Reflection</Text>
        </View>
        
        <View style={styles.compactMoodRow}>
          <Text style={styles.compactLabel}>How's your day?</Text>
          {renderMoodButtons()}
        </View>
        
        <View style={styles.compactInputContainer}>
          <TextInput
            style={styles.compactInput}
            placeholder="What insights do you have..."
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
    <View style={styles.container}>
      <Text style={styles.title}>Noon Reflection</Text>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>How's your day going?</Text>
        {renderMoodButtons()}
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Activities I did today:</Text>
        
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Add an activity..."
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
            <View key={index} style={styles.listItem}>
              <Text style={styles.listItemText}>{activity}</Text>
            </View>
          ))}
        </ScrollView>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Insights and reflections:</Text>
        
        <TextInput
          style={styles.insightsInput}
          placeholder="Share your thoughts and insights from today..."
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
    backgroundColor: Colors.light.card,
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
    color: Colors.light.text,
    marginBottom: 16,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.light.text,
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
    backgroundColor: Colors.light.card,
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
    color: Colors.light.text,
  },
  compactMoodRow: {
    marginBottom: 12,
  },
  compactLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.text,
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
