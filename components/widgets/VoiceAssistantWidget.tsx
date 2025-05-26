import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Animated, Platform } from 'react-native';
import { Mic, X, Volume2 } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import * as Haptics from 'expo-haptics';

interface VoiceAssistantWidgetProps {
  compact?: boolean;
}

export default function VoiceAssistantWidget({ compact = false }: VoiceAssistantWidgetProps) {
  const { userPreferences, workTasks, focusSessions, moodEntries } = useAppStore();
  const [isListening, setIsListening] = useState(false);
  const [responseText, setResponseText] = useState<string | null>(null);
  const [isResponding, setIsResponding] = useState(false);
  
  // Animation for voice visualization
  const [animation] = useState(new Animated.Value(0));
  
  useEffect(() => {
    if (isListening) {
      // Create a repeating animation for the voice visualization
      Animated.loop(
        Animated.sequence([
          Animated.timing(animation, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(animation, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      // Stop the animation
      animation.stopAnimation();
      animation.setValue(0);
    }
  }, [isListening]);
  
  const startListening = () => {
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    setIsListening(true);
    setResponseText(null);
    
    // Simulate voice recognition (in a real app, this would use a voice recognition API)
    setTimeout(() => {
      setIsListening(false);
      processVoiceCommand();
    }, 2000);
  };
  
  const stopListening = () => {
    setIsListening(false);
  };
  
  const processVoiceCommand = () => {
    setIsResponding(true);
    
    // Simulate AI processing (in a real app, this would process the actual voice command)
    setTimeout(() => {
      // Generate a response based on app data
      const responses = [
        `Good ${getTimeOfDay()}, ${userPreferences.name}. You have ${workTasks.filter(t => !t.completed).length} tasks remaining today. Your energy level seems ${getMoodSummary()}.`,
        `Today you've completed ${focusSessions.filter(s => s.completed).length} focus sessions. Your next scheduled activity is in 45 minutes.`,
        `Based on your recent activity patterns, this is a good time for a short break. Would you like me to start a 5-minute breathing exercise?`,
        `Your calendar shows a meeting at 2:00 PM. Would you like me to prepare a summary of the related documents?`,
        `The weather today is partly cloudy with a high of 72°F. It's a good day for your outdoor walk that you scheduled.`
      ];
      
      setResponseText(responses[Math.floor(Math.random() * responses.length)]);
      setIsResponding(false);
    }, 1500);
  };
  
  const getTimeOfDay = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "morning";
    if (hour < 17) return "afternoon";
    return "evening";
  };
  
  const getMoodSummary = () => {
    if (moodEntries.length === 0) return "good";
    
    const latestMood = moodEntries[0].mood;
    switch (latestMood) {
      case 'terrible':
      case 'bad':
        return "low";
      case 'neutral':
        return "moderate";
      case 'good':
      case 'great':
        return "high";
      default:
        return "good";
    }
  };
  
  // Animation interpolation for voice visualization
  const barHeight1 = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [3, 15],
  });
  
  const barHeight2 = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [5, 20],
  });
  
  const barHeight3 = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [7, 25],
  });
  
  const barHeight4 = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [4, 18],
  });
  
  const barHeight5 = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [6, 22],
  });
  
  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <View style={styles.compactHeader}>
          <Volume2 size={16} color={Colors.light.primary} />
          <Text style={styles.compactTitle}>Voice Assistant</Text>
        </View>
        <Pressable 
          style={styles.compactMicButton}
          onPress={startListening}
        >
          <Mic size={20} color="white" />
        </Pressable>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Voice Assistant</Text>
        <Text style={styles.subtitle}>Ask me anything</Text>
      </View>
      
      {!isListening && !responseText && (
        <View style={styles.promptContainer}>
          <Text style={styles.promptText}>Try saying:</Text>
          <View style={styles.exampleContainer}>
            <Text style={styles.exampleText}>"What's my day look like?"</Text>
            <Text style={styles.exampleText}>"How many tasks do I have left?"</Text>
            <Text style={styles.exampleText}>"Start a breathing exercise"</Text>
          </View>
          
          <Pressable 
            style={styles.micButton}
            onPress={startListening}
          >
            <Mic size={24} color="white" />
          </Pressable>
        </View>
      )}
      
      {isListening && (
        <View style={styles.listeningContainer}>
          <Text style={styles.listeningText}>Listening...</Text>
          
          <View style={styles.visualizerContainer}>
            <Animated.View style={[styles.visualizerBar, { height: barHeight1 }]} />
            <Animated.View style={[styles.visualizerBar, { height: barHeight2 }]} />
            <Animated.View style={[styles.visualizerBar, { height: barHeight3 }]} />
            <Animated.View style={[styles.visualizerBar, { height: barHeight4 }]} />
            <Animated.View style={[styles.visualizerBar, { height: barHeight5 }]} />
          </View>
          
          <Pressable 
            style={styles.cancelButton}
            onPress={stopListening}
          >
            <X size={20} color="white" />
          </Pressable>
        </View>
      )}
      
      {responseText && (
        <View style={styles.responseContainer}>
          <View style={styles.assistantIcon}>
            <Volume2 size={24} color={Colors.light.primary} />
          </View>
          
          <Text style={styles.responseText}>{responseText}</Text>
          
          <Pressable 
            style={styles.newQueryButton}
            onPress={startListening}
          >
            <Mic size={18} color="white" />
            <Text style={styles.newQueryText}>New Question</Text>
          </Pressable>
        </View>
      )}
      
      {isResponding && (
        <View style={styles.thinkingContainer}>
          <Text style={styles.thinkingText}>Thinking...</Text>
          <View style={styles.loadingDots}>
            <View style={styles.loadingDot} />
            <View style={[styles.loadingDot, styles.loadingDotMiddle]} />
            <View style={styles.loadingDot} />
          </View>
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
  promptContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  promptText: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.light.text,
    marginBottom: 12,
  },
  exampleContainer: {
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 12,
    width: '100%',
    marginBottom: 20,
  },
  exampleText: {
    fontSize: 14,
    color: Colors.light.text,
    marginBottom: 8,
  },
  micButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.light.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listeningContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  listeningText: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.primary,
    marginBottom: 16,
  },
  visualizerContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 40,
    marginBottom: 20,
  },
  visualizerBar: {
    width: 4,
    backgroundColor: Colors.light.primary,
    marginHorizontal: 3,
    borderRadius: 2,
  },
  cancelButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FF4757',
    justifyContent: 'center',
    alignItems: 'center',
  },
  responseContainer: {
    paddingVertical: 16,
  },
  assistantIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: `${Colors.light.primary}20`,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  responseText: {
    fontSize: 16,
    color: Colors.light.text,
    backgroundColor: Colors.light.background,
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    lineHeight: 22,
  },
  newQueryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.primary,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  newQueryText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  thinkingContainer: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  thinkingText: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.light.text,
    marginBottom: 16,
  },
  loadingDots: {
    flexDirection: 'row',
  },
  loadingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.light.primary,
    marginHorizontal: 3,
    opacity: 0.6,
  },
  loadingDotMiddle: {
    opacity: 0.9,
    transform: [{ scale: 1.2 }],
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
  compactMicButton: {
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
