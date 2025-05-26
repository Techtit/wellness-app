import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { Mic, Square, Send, FileText } from 'lucide-react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withRepeat } from 'react-native-reanimated';
import Colors from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import * as Haptics from 'expo-haptics';

interface VoiceNoteWidgetProps {
  compact?: boolean;
}

export default function VoiceNoteWidget({ compact = false }: VoiceNoteWidgetProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [transcribedText, setTranscribedText] = useState<string | null>(null);
  const { addJournalEntry } = useAppStore();
  
  // Animation for recording indicator
  const pulseAnimation = useSharedValue(1);
  
  useEffect(() => {
    if (isRecording) {
      pulseAnimation.value = withRepeat(
        withTiming(1.2, { duration: 1000 }),
        -1,
        true
      );
      
      // Timer for recording duration
      const timer = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);
      
      return () => clearInterval(timer);
    } else {
      pulseAnimation.value = withTiming(1, { duration: 300 });
      setRecordingDuration(0);
    }
  }, [isRecording]);
  
  const pulseStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: pulseAnimation.value }],
    };
  });
  
  const startRecording = () => {
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    // In a real app, this would use the device's microphone
    setIsRecording(true);
    setTranscribedText(null);
  };
  
  const stopRecording = () => {
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    setIsRecording(false);
    
    // Mock transcription - in a real app, this would send audio to a speech-to-text service
    setTimeout(() => {
      const mockTranscriptions = [
        "Today I'm feeling energized and ready to tackle my goals. The morning meditation really helped center me.",
        "Feeling a bit tired today, but looking forward to my afternoon walk to clear my head.",
        "Had a great conversation with Sarah about the project. Need to follow up with the team tomorrow.",
        "Grateful for the quiet morning and the chance to reflect before the day gets busy."
      ];
      
      setTranscribedText(mockTranscriptions[Math.floor(Math.random() * mockTranscriptions.length)]);
    }, 1000);
  };
  
  const saveTranscription = () => {
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    
    if (transcribedText) {
      // Save to journal
      addJournalEntry({
        id: Date.now().toString(),
        date: new Date().toISOString(),
        content: transcribedText,
        promptId: 'voice-note',
      });
      
      // Reset
      setTranscribedText(null);
    }
  };
  
  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <View style={styles.compactHeader}>
          <FileText size={16} color={Colors.light.primary} />
          <Text style={styles.compactTitle}>Voice Notes</Text>
        </View>
        <Pressable 
          style={styles.compactRecordButton}
          onPress={startRecording}
        >
          <Mic size={20} color="white" />
        </Pressable>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Voice Journal</Text>
        <Text style={styles.subtitle}>Record your thoughts</Text>
      </View>
      
      {!isRecording && !transcribedText && (
        <View style={styles.startContainer}>
          <Pressable 
            style={styles.recordButton}
            onPress={startRecording}
          >
            <Mic size={24} color="white" />
          </Pressable>
          <Text style={styles.instructionText}>Tap to start recording</Text>
        </View>
      )}
      
      {isRecording && (
        <View style={styles.recordingContainer}>
          <Text style={styles.recordingText}>Recording...</Text>
          <Text style={styles.durationText}>
            {Math.floor(recordingDuration / 60).toString().padStart(2, '0')}:
            {(recordingDuration % 60).toString().padStart(2, '0')}
          </Text>
          
          <Animated.View style={[styles.pulseCircle, pulseStyle]}>
            <Pressable 
              style={styles.stopButton}
              onPress={stopRecording}
            >
              <Square size={20} color="white" />
            </Pressable>
          </Animated.View>
        </View>
      )}
      
      {transcribedText && (
        <View style={styles.transcriptionContainer}>
          <Text style={styles.transcriptionLabel}>Transcription:</Text>
          <Text style={styles.transcriptionText}>{transcribedText}</Text>
          
          <Pressable 
            style={styles.saveButton}
            onPress={saveTranscription}
          >
            <Send size={18} color="white" />
            <Text style={styles.saveButtonText}>Save to Journal</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 16,
    minHeight: 200,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.light.subtext,
    marginTop: 4,
  },
  startContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  recordButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.light.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  instructionText: {
    fontSize: 14,
    color: Colors.light.subtext,
  },
  recordingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  recordingText: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.light.primary,
    marginBottom: 8,
  },
  durationText: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: 16,
  },
  pulseCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: `${Colors.light.primary}20`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stopButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FF4757',
    justifyContent: 'center',
    alignItems: 'center',
  },
  transcriptionContainer: {
    paddingVertical: 12,
  },
  transcriptionLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.text,
    marginBottom: 8,
  },
  transcriptionText: {
    fontSize: 14,
    color: Colors.light.text,
    backgroundColor: Colors.light.background,
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    minHeight: 80,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.primary,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  compactContainer: {
    backgroundColor: Colors.light.card,
    borderRadius: 12,
    padding: 12,
    height: 120,
    justifyContent: 'space-between',
  },
  compactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  compactTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
  },
  compactRecordButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.light.primary,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginTop: 8,
  },
});
