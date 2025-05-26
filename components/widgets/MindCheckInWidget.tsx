import React from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { Brain, ArrowRight } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppStore } from '@/store/appStore';
import Colors from '@/constants/colors';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';

interface MindCheckInWidgetProps {
  compact?: boolean;
}

export default function MindCheckInWidget({ compact = false }: MindCheckInWidgetProps) {
  const { checkInResponses, checkInQuestions } = useAppStore();
  const router = useRouter();
  
  // Get the most recent check-in response
  const recentResponses = checkInResponses
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 3);
  
  const hasRecentCheckIn = recentResponses.length > 0;
  const lastCheckInDate = hasRecentCheckIn ? new Date(recentResponses[0].date) : null;
  
  // Format date to readable format
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  // Get a random check-in question for preview
  const getRandomQuestion = () => {
    if (checkInQuestions.length === 0) return "How are you feeling today?";
    const randomIndex = Math.floor(Math.random() * checkInQuestions.length);
    return checkInQuestions[randomIndex].text;
  };
  
  // Navigate to check-in screen
  const navigateToCheckIn = () => {
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    router.push('/(tabs)/wellness');
  };
  
  if (compact) {
    return (
      <Pressable 
        style={styles.compactContainer}
        onPress={navigateToCheckIn}
      >
        <LinearGradient
          colors={['#D1C4E9', '#B39CD0', '#FFFFFF']}
          style={styles.compactGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.compactHeader}>
            <Brain size={16} color={Colors.light.tertiary} />
            <Text style={styles.compactTitle}>Mind Check-In</Text>
          </View>
          
          {hasRecentCheckIn ? (
            <View style={styles.compactContentContainer}>
              <Text style={styles.compactLastCheckIn}>
                Last check-in: {formatDate(lastCheckInDate!)}
              </Text>
              <Text 
                style={styles.compactResponsePreview}
                numberOfLines={1}
              >
                {recentResponses[0].question}: {recentResponses[0].answer}
              </Text>
            </View>
          ) : (
            <View style={styles.compactContentContainer}>
              <Text 
                style={styles.compactQuestionPreview}
                numberOfLines={2}
              >
                {getRandomQuestion()}
              </Text>
              <Text style={styles.compactPrompt}>Tap to check in</Text>
            </View>
          )}
        </LinearGradient>
      </Pressable>
    );
  }
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Brain size={18} color={Colors.light.tertiary} />
          <Text style={styles.title}>Mind Check-In</Text>
        </View>
        {hasRecentCheckIn && (
          <Text style={styles.lastCheckIn}>
            Last: {formatDate(lastCheckInDate!)}
          </Text>
        )}
      </View>
      
      {hasRecentCheckIn ? (
        <View style={styles.responsesContainer}>
          {recentResponses.map((response, index) => (
            <View key={response.id} style={styles.responseCard}>
              <Text style={styles.responseQuestion}>{response.question}</Text>
              <Text style={styles.responseAnswer}>{response.answer}</Text>
              {response.journalResponse && (
                <Text style={styles.journalResponse}>
                  "{response.journalResponse}"
                </Text>
              )}
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>No recent check-ins</Text>
          <Text style={styles.emptySubtitle}>
            Take a moment to reflect on your thoughts and feelings
          </Text>
        </View>
      )}
      
      <Pressable 
        style={styles.checkInButton}
        onPress={navigateToCheckIn}
      >
        <Text style={styles.checkInButtonText}>
          {hasRecentCheckIn ? "New Check-In" : "Start Check-In"}
        </Text>
        <ArrowRight size={16} color="white" />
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
    color: Colors.light.text,
  },
  lastCheckIn: {
    fontSize: 12,
    color: Colors.light.subtext,
  },
  responsesContainer: {
    gap: 12,
    marginBottom: 16,
  },
  responseCard: {
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  responseQuestion: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.subtext,
    marginBottom: 4,
  },
  responseAnswer: {
    fontSize: 16,
    color: Colors.light.text,
    fontWeight: '500',
    marginBottom: 8,
  },
  journalResponse: {
    fontSize: 14,
    color: Colors.light.text,
    fontStyle: 'italic',
    backgroundColor: 'rgba(0, 0, 0, 0.03)',
    padding: 8,
    borderRadius: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.light.text,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Colors.light.subtext,
    textAlign: 'center',
  },
  checkInButton: {
    backgroundColor: Colors.light.tertiary,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  checkInButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  
  // Compact styles
  compactContainer: {
    borderRadius: 16,
    overflow: 'hidden',
    height: 120,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  compactGradient: {
    flex: 1,
    padding: 12,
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
    color: Colors.light.text,
  },
  compactContentContainer: {
    flex: 1,
    justifyContent: 'space-between',
  },
  compactLastCheckIn: {
    fontSize: 10,
    color: Colors.light.subtext,
    marginBottom: 4,
  },
  compactResponsePreview: {
    fontSize: 12,
    color: Colors.light.text,
    fontWeight: '500',
  },
  compactQuestionPreview: {
    fontSize: 12,
    color: Colors.light.text,
    fontWeight: '500',
    marginBottom: 4,
  },
  compactPrompt: {
    fontSize: 10,
    color: Colors.light.subtext,
    fontStyle: 'italic',
  },
});
