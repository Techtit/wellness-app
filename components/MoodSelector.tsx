import React from 'react';
import { View, Text, StyleSheet, TextInput } from 'react-native';
import { MoodEntry } from '@/types';
import Colors, { getPhaseCardColor, getPhaseCardTextColor } from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import { getTodayISODate } from '@/utils/dateUtils';
import { updateMoodMusicWidgetData } from '@/utils/widgetUtils';
import HapticButton from './HapticButton';
import { MoodIcon } from './MoodIcon';

export default function MoodSelector() {
  const { addMoodEntry, moodEntries, userPreferences, currentPhase } = useAppStore();
  const [selectedMood, setSelectedMood] = React.useState<MoodEntry['mood'] | null>(null);
  const [notes, setNotes] = React.useState('');
  const [showMusicSuggestion, setShowMusicSuggestion] = React.useState(false);
  
  // Get the appropriate card background color and text color based on current phase
  const cardBackgroundColor = getPhaseCardColor(currentPhase);
  const cardTextColor = getPhaseCardTextColor(currentPhase);
  
  // Check if user already logged mood today
  const todayEntry = React.useMemo(() => {
    return moodEntries.find(entry => entry.date === getTodayISODate());
  }, [moodEntries]);
  
  React.useEffect(() => {
    if (todayEntry) {
      setSelectedMood(todayEntry.mood);
      setNotes(todayEntry.notes || '');
    }
  }, [todayEntry]);
  
  const handleMoodSelect = (mood: MoodEntry['mood']) => {
    setSelectedMood(mood);
    
    // Save mood immediately
    const entry: MoodEntry = {
      date: getTodayISODate(),
      mood,
      notes,
    };
    
    addMoodEntry(entry);
    
    // Update widget data for mood music
    updateMoodMusicWidgetData(mood);
    
    // Show music suggestion if enabled
    if (userPreferences.enableMoodMusicSync) {
      setShowMusicSuggestion(true);
    }
  };
  
  const handleNotesChange = (text: string) => {
    setNotes(text);
    
    // Only save notes if mood is already selected
    if (selectedMood) {
      const entry: MoodEntry = {
        date: getTodayISODate(),
        mood: selectedMood,
        notes: text,
      };
      
      addMoodEntry(entry);
    }
  };
  
  const getMoodPlaylistName = (mood: MoodEntry['mood']) => {
    switch (mood) {
      case 'terrible':
        return 'Calm & Soothing';
      case 'bad':
        return 'Uplifting Vibes';
      case 'neutral':
        return 'Balanced Energy';
      case 'good':
        return 'Good Mood Boost';
      case 'great':
        return 'Euphoric Mix';
      default:
        return 'Balanced Energy';
    }
  };
  
  const moods: Array<{ value: MoodEntry['mood'] }> = [
    { value: 'terrible' },
    { value: 'bad' },
    { value: 'neutral' },
    { value: 'good' },
    { value: 'great' },
  ];
  
  return (
    <View style={[styles.container, { backgroundColor: cardBackgroundColor }]}>
      <Text style={[styles.title, { color: cardTextColor }]}>How are you feeling today?</Text>
      
      <View style={styles.moodContainer}>
        {moods.map((mood) => (
          <HapticButton
            key={mood.value}
            style={[
              styles.moodButton,
              ...(selectedMood === mood.value ? [styles.selectedMood] : []),
            ]}
            onPress={() => handleMoodSelect(mood.value)}
          >
            <MoodIcon mood={mood.value} size={32} />
          </HapticButton>
        ))}
      </View>
      
      {selectedMood && (
        <View style={styles.notesContainer}>
          <TextInput
            style={[styles.notesInput, { color: cardTextColor }]}
            placeholder="Add notes about your mood (optional)"
            placeholderTextColor={cardTextColor}
            value={notes}
            onChangeText={handleNotesChange}
            multiline
          />
        </View>
      )}
      
      {showMusicSuggestion && selectedMood && (
        <View style={styles.musicSuggestion}>
          <Text style={styles.musicSuggestionText}>
            Suggested playlist: {getMoodPlaylistName(selectedMood)}
          </Text>
          <HapticButton
            style={styles.musicButton}
            onPress={() => console.log('Open Spotify button pressed')}
          >
            <Text style={styles.musicButtonText}>Open in Spotify</Text>
          </HapticButton>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
  },
  moodContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  moodButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  selectedMood: {
    borderColor: Colors.light.primary,
    borderWidth: 2,
    backgroundColor: `${Colors.light.primary}20`,
  },
  moodEmoji: {
    fontSize: 24,
  },
  notesContainer: {
    marginTop: 8,
  },
  notesInput: {
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.light.border,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  musicSuggestion: {
    marginTop: 16,
    backgroundColor: Colors.light.background,
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  musicSuggestionText: {
    fontSize: 14,
    color: Colors.light.text,
    marginBottom: 8,
  },
  musicButton: {
    backgroundColor: '#1DB954', // Spotify green
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignSelf: 'flex-start',
  },
  musicButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
});
