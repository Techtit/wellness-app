import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, ScrollView } from 'react-native';
import { Star, Camera, Send, Plus, Smile, Frown } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { NoonReflection as NoonReflectionType } from '@/types';
import { getTodayISODate } from '@/utils/dateUtils';

interface NoonReflectionProps {
  onSave?: (reflection: NoonReflectionType) => void;
  compact?: boolean;
}

export default function NoonReflection({ onSave, compact = false }: NoonReflectionProps) {
  const [enjoymentRating, setEnjoymentRating] = useState(0);
  const [relaxationRating, setRelaxationRating] = useState(0);
  const [activities, setActivities] = useState<string[]>([]);
  const [highlights, setHighlights] = useState<string[]>([]);
  const [currentActivity, setCurrentActivity] = useState('');
  const [currentHighlight, setCurrentHighlight] = useState('');
  
  const handleAddActivity = () => {
    if (currentActivity.trim()) {
      setActivities([...activities, currentActivity.trim()]);
      setCurrentActivity('');
    }
  };
  
  const handleAddHighlight = () => {
    if (currentHighlight.trim()) {
      setHighlights([...highlights, currentHighlight.trim()]);
      setCurrentHighlight('');
    }
  };
  
  const handleSave = () => {
    if (onSave) {
      onSave({
        id: Date.now().toString(),
        date: getTodayISODate(),
        enjoymentRating,
        relaxationRating,
        activities,
        highlights
      });
    }
  };
  
  const renderRatingStars = (rating: number, setRating: (rating: number) => void) => {
    return (
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Pressable
            key={star}
            onPress={() => setRating(star)}
          >
            <Star
              size={24}
              color={star <= rating ? Colors.light.noon.primary : Colors.light.border}
              fill={star <= rating ? Colors.light.noon.primary : 'none'}
            />
          </Pressable>
        ))}
      </View>
    );
  };
  
  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <View style={styles.compactHeader}>
          <Text style={styles.compactTitle}>Weekend Reflection</Text>
        </View>
        
        <View style={styles.compactRatingRow}>
          <Smile size={18} color={Colors.light.noon.primary} />
          {renderRatingStars(enjoymentRating, setEnjoymentRating)}
        </View>
        
        <View style={styles.compactInputContainer}>
          <TextInput
            style={styles.compactInput}
            placeholder="Add a highlight from today..."
            value={currentHighlight}
            onChangeText={setCurrentHighlight}
            onSubmitEditing={handleAddHighlight}
          />
          <Pressable 
            style={styles.compactAddButton}
            onPress={handleAddHighlight}
          >
            <Plus size={18} color="white" />
          </Pressable>
        </View>
        
        <Pressable 
          style={styles.compactSaveButton}
          onPress={handleSave}
          disabled={enjoymentRating === 0 && highlights.length === 0}
        >
          <Text style={styles.compactSaveButtonText}>Save Reflection</Text>
        </Pressable>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Weekend Reflection</Text>
      
      <View style={styles.ratingContainer}>
        <View style={styles.ratingRow}>
          <Text style={styles.ratingLabel}>How enjoyable was your day?</Text>
          {renderRatingStars(enjoymentRating, setEnjoymentRating)}
        </View>
        
        <View style={styles.ratingRow}>
          <Text style={styles.ratingLabel}>How relaxing was your day?</Text>
          {renderRatingStars(relaxationRating, setRelaxationRating)}
        </View>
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
        <Text style={styles.sectionTitle}>Highlights of the day:</Text>
        
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Add a highlight..."
            value={currentHighlight}
            onChangeText={setCurrentHighlight}
            onSubmitEditing={handleAddHighlight}
          />
          <Pressable 
            style={styles.addButton}
            onPress={handleAddHighlight}
          >
            <Plus size={20} color="white" />
          </Pressable>
        </View>
        
        <ScrollView style={styles.listContainer}>
          {highlights.map((highlight, index) => (
            <View key={index} style={styles.listItem}>
              <Text style={styles.listItemText}>{highlight}</Text>
            </View>
          ))}
        </ScrollView>
      </View>
      
      <Pressable 
        style={styles.saveButton}
        onPress={handleSave}
        disabled={enjoymentRating === 0 && relaxationRating === 0 && activities.length === 0 && highlights.length === 0}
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
  ratingContainer: {
    marginBottom: 16,
  },
  ratingRow: {
    marginBottom: 12,
  },
  ratingLabel: {
    fontSize: 15,
    color: Colors.light.text,
    marginBottom: 8,
  },
  starsContainer: {
    flexDirection: 'row',
    gap: 8,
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
  compactRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  compactInputContainer: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  compactInput: {
    flex: 1,
    backgroundColor: Colors.light.background,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: Colors.light.text,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  compactAddButton: {
    backgroundColor: Colors.light.noon.primary,
    width: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    marginLeft: 8,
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
