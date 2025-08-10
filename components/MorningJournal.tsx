import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, Platform } from 'react-native';
import { Check } from 'lucide-react-native';
import Colors, { getPhaseCardColor, getPhaseCardTextColor } from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import { getTodayISODate } from '@/utils/dateUtils';
import * as Haptics from 'expo-haptics';

interface MorningJournalProps {
  compact?: boolean;
  title?: string;
  prompt?: string;
}

export default function MorningJournal({ 
  compact = false,
  title = "Morning Journal",
  prompt = "How do you want to feel today?"
}: MorningJournalProps) {
  const { journalEntries, addJournalEntry, currentPhase } = useAppStore();
  const [text, setText] = useState('');
  const [saved, setSaved] = useState(false);
  
  // Get phase-aware colors
  const cardColor = getPhaseCardColor(currentPhase);
  const textColor = getPhaseCardTextColor(currentPhase);
  
  // Check if we already have an entry for today
  const todayEntry = journalEntries.find(
    entry => entry.date === getTodayISODate() && entry.promptId === prompt
  );
  
  // Initialize with today's entry if it exists
  React.useEffect(() => {
    if (todayEntry) {
      setText(todayEntry.content);
      setSaved(true);
    }
  }, [todayEntry]);
  
  const handleSave = () => {
    if (!text.trim()) return;
    
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    
    addJournalEntry({
      id: todayEntry?.id || Date.now().toString(),
      date: getTodayISODate(),
      promptId: prompt,
      content: text
    });
    
    setSaved(true);
  };
  
  if (compact) {
    return (
      <View style={[styles.compactContainer, { backgroundColor: cardColor }]}>
        <View style={styles.compactHeader}>
          <Text style={[styles.compactTitle, { color: textColor }]}>{title}</Text>
          {saved && <Check size={16} color={Colors.light.success} />}
        </View>
        
        <TextInput
          style={styles.compactInput}
          placeholder={prompt}
          placeholderTextColor={Colors.light.subtext}
          value={text}
          onChangeText={setText}
          multiline
          numberOfLines={2}
          maxLength={100}
        />
        
        <Pressable 
          style={[
            styles.compactSaveButton,
            (!text.trim() || saved) && styles.disabledButton
          ]}
          onPress={handleSave}
          disabled={!text.trim() || saved}
        >
          <Text style={styles.compactButtonText}>Save</Text>
        </Pressable>
      </View>
    );
  }
  
  return (
    <View style={[styles.container, { backgroundColor: cardColor }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: textColor }]}>{title}</Text>
        {saved && <Check size={18} color={Colors.light.success} />}
      </View>
      
      <Text style={styles.prompt}>{prompt}</Text>
      
      <TextInput
        style={styles.input}
        placeholder="Write your thoughts here..."
        placeholderTextColor={Colors.light.subtext}
        value={text}
        onChangeText={setText}
        multiline
        numberOfLines={4}
      />
      
      <Pressable 
        style={[
          styles.saveButton,
          (!text.trim() || saved) && styles.disabledButton
        ]}
        onPress={handleSave}
        disabled={!text.trim() || saved}
      >
        <Text style={styles.buttonText}>
          {saved ? "Saved" : "Save Entry"}
        </Text>
      </Pressable>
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
    marginBottom: 12,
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
  },
  compactTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  prompt: {
    fontSize: 14,
    color: Colors.light.subtext,
    marginBottom: 16,
  },
  input: {
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    color: Colors.light.text,
    minHeight: 100,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  compactInput: {
    backgroundColor: Colors.light.background,
    borderRadius: 8,
    padding: 8,
    fontSize: 14,
    color: Colors.light.text,
    minHeight: 60,
    textAlignVertical: 'top',
    marginBottom: 8,
  },
  saveButton: {
    backgroundColor: Colors.light.primary,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  compactSaveButton: {
    backgroundColor: Colors.light.primary,
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
    alignSelf: 'flex-end',
    paddingHorizontal: 16,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  compactButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  disabledButton: {
    backgroundColor: Colors.light.inactive,
  },
});
