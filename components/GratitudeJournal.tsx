import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, ScrollView, Platform } from 'react-native';
import { Heart, Plus, Check } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Colors, { getPhaseCardColor, getPhaseCardTextColor } from '@/constants/colors';
import { GratitudeEntry } from '@/types';
import { useAppStore } from '@/store/appStore';

interface GratitudeJournalProps {
  entries?: GratitudeEntry[];
  onSave?: (entry: GratitudeEntry) => void;
  compact?: boolean;
}

export default function GratitudeJournal({ entries = [], onSave, compact = false }: GratitudeJournalProps) {
  const { currentPhase } = useAppStore();
  const [newEntry, setNewEntry] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  
  // Get phase-aware colors
  const cardColor = getPhaseCardColor(currentPhase);
  const textColor = getPhaseCardTextColor(currentPhase);
  
  const handleAddEntry = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setIsAdding(true);
  };

  const handleCancel = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setIsAdding(false);
    setNewEntry('');
  };
  
  const handleSave = () => {
    if (newEntry.trim() && onSave) {
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      onSave({
        id: Date.now().toString(),
        date: new Date().toISOString(),
        content: newEntry.trim()
      });
      setNewEntry('');
      setIsAdding(false);
    }
  };
  
  // Format date to readable format
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  // Get random gratitude prompt
  const getRandomPrompt = () => {
    const prompts = [
      "What made you smile today?",
      "Name someone who helped you recently",
      "What's something beautiful you noticed today?",
      "What's a small win you had today?",
      "What's something you're looking forward to?",
      "What's a quality you appreciate about yourself?",
      "What's something you take for granted that you're grateful for?",
      "Who made a positive difference in your life recently?",
      "What's a challenge you're grateful for?",
      "What's something in nature you appreciate?"
    ];
    
    return prompts[Math.floor(Math.random() * prompts.length)];
  };
  
  if (compact) {
    return (
      <View style={[styles.compactContainer, { backgroundColor: cardColor }]}>
        <View style={styles.compactHeader}>
          <Heart size={16} color={Colors.light.primary} />
          <Text style={[styles.compactTitle, { color: textColor }]}>Gratitude</Text>
        </View>
        
        {entries.length > 0 ? (
          <View style={styles.compactEntryContainer}>
            <Text style={styles.compactDate}>
              {formatDate(entries[0].date)}
            </Text>
            <Text 
              style={styles.compactContent}
              numberOfLines={2}
            >
              {entries[0].content}
            </Text>
          </View>
        ) : (
          <View style={styles.compactPromptContainer}>
            <Text style={styles.compactPrompt} numberOfLines={2}>
              {getRandomPrompt()}
            </Text>
            <Pressable 
              style={styles.compactAddButton}
              onPress={handleAddEntry}
            >
              <Plus size={12} color={Colors.light.primary} />
            </Pressable>
          </View>
        )}
      </View>
    );
  }
  
  return (
    <View style={[styles.container, { backgroundColor: cardColor }]}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Heart size={18} color={Colors.light.primary} />
          <Text style={[styles.title, { color: textColor }]}>Gratitude Journal</Text>
        </View>
        
        {!isAdding && (
          <Pressable 
            style={styles.addButton}
            onPress={handleAddEntry}
          >
            <Plus size={16} color={Colors.light.primary} />
          </Pressable>
        )}
      </View>
      
      {isAdding ? (
        <View style={styles.addContainer}>
          <Text style={styles.prompt}>{getRandomPrompt()}</Text>
          
          <TextInput
            style={styles.input}
            placeholder="I'm grateful for..."
            value={newEntry}
            onChangeText={setNewEntry}
            multiline
            autoFocus
          />
          
          <View style={styles.buttonRow}>
            <Pressable 
              style={styles.cancelButton}
              onPress={handleCancel}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </Pressable>
            
            <Pressable 
              style={[
                styles.saveButton,
                !newEntry.trim() && styles.disabledButton
              ]}
              onPress={handleSave}
              disabled={!newEntry.trim()}
            >
              <Text style={styles.saveButtonText}>Save</Text>
              <Check size={16} color="white" />
            </Pressable>
          </View>
        </View>
      ) : entries.length > 0 ? (
        <ScrollView 
          style={styles.entriesContainer}
          showsVerticalScrollIndicator={false}
        >
          {entries.slice(0, 3).map((entry) => (
            <View key={entry.id} style={styles.entryCard}>
              <Text style={styles.entryDate}>{formatDate(entry.date)}</Text>
              <Text style={styles.entryContent}>{entry.content}</Text>
            </View>
          ))}
        </ScrollView>
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No gratitude entries yet</Text>
          <Text style={styles.emptySubtext}>
            Taking time to appreciate the good things in your life can improve your well-being
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 157, 125, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addContainer: {
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  prompt: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.light.text,
    marginBottom: 12,
  },
  input: {
    backgroundColor: 'white',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.light.border,
    padding: 12,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  cancelButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.subtext,
  },
  saveButton: {
    backgroundColor: Colors.light.primary,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  disabledButton: {
    opacity: 0.5,
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: 'white',
  },
  entriesContainer: {
    maxHeight: 300,
  },
  entryCard: {
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  entryDate: {
    fontSize: 12,
    color: Colors.light.subtext,
    marginBottom: 4,
  },
  entryContent: {
    fontSize: 14,
    color: Colors.light.text,
    lineHeight: 20,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.light.text,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.light.subtext,
    textAlign: 'center',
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  compactTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  compactEntryContainer: {
    flex: 1,
  },
  compactDate: {
    fontSize: 10,
    color: Colors.light.subtext,
    marginBottom: 4,
  },
  compactContent: {
    fontSize: 12,
    color: Colors.light.text,
    lineHeight: 16,
  },
  compactPromptContainer: {
    flex: 1,
    justifyContent: 'space-between',
    flexDirection: 'row',
    alignItems: 'center',
  },
  compactPrompt: {
    fontSize: 12,
    color: Colors.light.subtext,
    fontStyle: 'italic',
    flex: 1,
  },
  compactAddButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 157, 125, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
});
