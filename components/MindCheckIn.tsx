import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Pressable, 
  ScrollView, 
  Animated, 
  Dimensions,
  Platform,
  ColorValue
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowRight, ArrowLeft, Check, Heart, Brain, Calendar, Sparkles } from 'lucide-react-native';
import { useAppStore } from '@/store/appStore';
import Colors from '@/constants/colors';
import { CheckInQuestion, CheckInResponse, CheckInCategory } from '@/types';

const { width } = Dimensions.get('window');

interface MindCheckInProps {
  onComplete?: () => void;
  compact?: boolean;
  initialCategory?: CheckInCategory;
}

export default function MindCheckIn({ 
  onComplete, 
  compact = false,
  initialCategory = 'morning'
}: MindCheckInProps) {
  const { 
    checkInQuestions, 
    addCheckInResponse, 
    getRecentCheckInResponses,
    userPreferences
  } = useAppStore();
  
  const [currentCategory, setCurrentCategory] = useState<CheckInCategory>(initialCategory);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<{[key: string]: string}>({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [showJournalPrompt, setShowJournalPrompt] = useState(false);
  const [journalResponse, setJournalResponse] = useState('');
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  
  // Filter questions by category
  const categoryQuestions = checkInQuestions.filter(q => q.category === currentCategory);
  const currentQuestion = categoryQuestions[currentQuestionIndex];
  
  // Calculate progress
  const progress = (currentQuestionIndex / categoryQuestions.length) * 100;
  
  // Get recent responses
  const recentResponses = getRecentCheckInResponses(5);
  
  // Get category icon
  const getCategoryIcon = (category: CheckInCategory) => {
    switch (category) {
      case 'morning':
        return <Sparkles size={20} color={Colors.light.morning.primary} />;
      case 'mind':
        return <Brain size={20} color={Colors.light.tertiary} />;
      case 'focus':
        return <Calendar size={20} color={Colors.light.work.primary} />;
      case 'declutter':
        return <Check size={20} color={Colors.light.secondary} />;
      default:
        return <Heart size={20} color={Colors.light.primary} />;
    }
  };
  
  // Get category gradient
  const getCategoryGradient = (category: CheckInCategory): readonly [ColorValue, ColorValue, ColorValue] => {
    switch (category) {
      case 'morning':
        return ['#FFE5B4', '#FF9D7D', '#FFFFFF'];
      case 'mind':
        return ['#D1C4E9', '#B39CD0', '#FFFFFF'];
      case 'focus':
        return ['#D1E1FF', '#5B8AF9', '#FFFFFF'];
      case 'declutter':
        return ['#C8E6C9', '#7FDBDA', '#FFFFFF'];
      default:
        return ['#FFE5B4', '#FF9D7D', '#FFFFFF'];
    }
  };
  
  // Handle option selection
  const handleSelectOption = (option: string) => {
    // Animate selection
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true
      })
    ]).start();
    
    // Update selected options
    setSelectedOptions({
      ...selectedOptions,
      [currentQuestion.id]: option
    });
    
    // Provide haptic feedback on mobile
    if (Platform.OS !== 'web' && userPreferences.enableHapticFeedback) {
      try {
        const Haptics = require('expo-haptics');
        Haptics.selectionAsync();
      } catch (error) {
        console.log('Haptics not available');
      }
    }
    
    // Auto-advance after a short delay
    setTimeout(() => {
      if (currentQuestionIndex < categoryQuestions.length - 1) {
        goToNextQuestion();
      } else if (currentQuestion.followUpPrompt && !showJournalPrompt) {
        setShowJournalPrompt(true);
      } else {
        completeCheckIn();
      }
    }, 300);
  };
  
  // Go to next question with animation
  const goToNextQuestion = () => {
    // Animate transition
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true
      }),
      Animated.timing(slideAnim, {
        toValue: -50,
        duration: 200,
        useNativeDriver: true
      })
    ]).start(() => {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      slideAnim.setValue(50);
      
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true
        })
      ]).start();
    });
  };
  
  // Go to previous question with animation
  const goToPreviousQuestion = () => {
    if (showJournalPrompt) {
      setShowJournalPrompt(false);
      return;
    }
    
    if (currentQuestionIndex > 0) {
      // Animate transition
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true
        }),
        Animated.timing(slideAnim, {
          toValue: 50,
          duration: 200,
          useNativeDriver: true
        })
      ]).start(() => {
        setCurrentQuestionIndex(currentQuestionIndex - 1);
        slideAnim.setValue(-50);
        
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true
          }),
          Animated.timing(slideAnim, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true
          })
        ]).start();
      });
    }
  };
  
  // Complete check-in
  const completeCheckIn = () => {
    // Save responses
    Object.entries(selectedOptions).forEach(([questionId, answer]) => {
      const question = checkInQuestions.find(q => q.id === questionId);
      if (question) {
        const response: CheckInResponse = {
          id: Date.now().toString(),
          date: new Date().toISOString(),
          questionId,
          question: question.text,
          answer,
          category: question.category,
          journalResponse: question.id === currentQuestion.id ? journalResponse : undefined
        };
        
        addCheckInResponse(response);
      }
    });
    
    setIsCompleted(true);
    
    // Call onComplete callback
    if (onComplete) {
      onComplete();
    }
  };
  
  // Reset check-in
  const resetCheckIn = () => {
    setCurrentQuestionIndex(0);
    setSelectedOptions({});
    setIsCompleted(false);
    setShowJournalPrompt(false);
    setJournalResponse('');
  };
  
  // Render compact version
  if (compact) {
    return (
      <Pressable 
        style={styles.compactContainer}
        onPress={resetCheckIn}
      >
        <LinearGradient
          colors={getCategoryGradient(currentCategory)}
          style={styles.compactGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.compactHeader}>
            {getCategoryIcon(currentCategory)}
            <Text style={styles.compactTitle}>Mind Check-In</Text>
          </View>
          
          {isCompleted ? (
            <View style={styles.compactCompletedContainer}>
              <Text style={styles.compactCompletedText}>
                Check-in complete!
              </Text>
              <Text style={styles.compactCompletedSubtext}>
                Tap to start a new check-in
              </Text>
            </View>
          ) : (
            <View style={styles.compactQuestionContainer}>
              <Text style={styles.compactQuestionText} numberOfLines={2}>
                {currentQuestion?.text || "Ready for a quick check-in?"}
              </Text>
              <View style={styles.compactOptionsPreview}>
                <View style={styles.compactOptionDot} />
                <View style={styles.compactOptionDot} />
                <View style={styles.compactOptionDot} />
              </View>
            </View>
          )}
        </LinearGradient>
      </Pressable>
    );
  }
  
  // Render completed state
  if (isCompleted) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={getCategoryGradient(currentCategory)}
          style={styles.completedGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.completedContent}>
            <View style={styles.completedIconContainer}>
              <Check size={40} color="white" />
            </View>
            
            <Text style={styles.completedTitle}>Check-In Complete</Text>
            <Text style={styles.completedSubtitle}>
              Thank you for taking a moment for yourself
            </Text>
            
            <View style={styles.insightsContainer}>
              <Text style={styles.insightsTitle}>Your Insights</Text>
              
              {Object.entries(selectedOptions).map(([questionId, answer]) => {
                const question = checkInQuestions.find(q => q.id === questionId);
                if (!question) return null;
                
                return (
                  <View key={questionId} style={styles.insightItem}>
                    <Text style={styles.insightQuestion}>{question.text}</Text>
                    <Text style={styles.insightAnswer}>{answer}</Text>
                  </View>
                );
              })}
            </View>
            
            <Pressable 
              style={styles.newCheckInButton}
              onPress={resetCheckIn}
            >
              <Text style={styles.newCheckInButtonText}>New Check-In</Text>
            </Pressable>
          </View>
        </LinearGradient>
      </View>
    );
  }
  
  // Render journal prompt
  if (showJournalPrompt && currentQuestion?.followUpPrompt) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={getCategoryGradient(currentCategory)}
          style={styles.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.header}>
            <Pressable 
              style={styles.backButton}
              onPress={goToPreviousQuestion}
            >
              <ArrowLeft size={20} color={Colors.light.text} />
            </Pressable>
            
            <View style={styles.categoryContainer}>
              {getCategoryIcon(currentCategory)}
              <Text style={styles.categoryText}>
                {currentCategory.charAt(0).toUpperCase() + currentCategory.slice(1)}
              </Text>
            </View>
            
            <View style={{ width: 40 }} />
          </View>
          
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill,
                  { width: `${progress}%` }
                ]} 
              />
            </View>
          </View>
          
          <ScrollView 
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <Animated.View 
              style={[
                styles.questionContainer,
                {
                  opacity: fadeAnim,
                  transform: [
                    { translateX: slideAnim },
                    { scale: scaleAnim }
                  ]
                }
              ]}
            >
              <Text style={styles.journalPromptText}>
                {currentQuestion.followUpPrompt}
              </Text>
              
              <View style={styles.journalInputContainer}>
                <Text style={styles.journalInputPlaceholder}>
                  {journalResponse ? journalResponse : "Tap to write your thoughts..."}
                </Text>
              </View>
              
              <Pressable 
                style={styles.completeButton}
                onPress={completeCheckIn}
              >
                <Text style={styles.completeButtonText}>Complete Check-In</Text>
                <Check size={16} color="white" />
              </Pressable>
            </Animated.View>
          </ScrollView>
        </LinearGradient>
      </View>
    );
  }
  
  // Render main check-in UI
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={getCategoryGradient(currentCategory)}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.header}>
          {currentQuestionIndex > 0 ? (
            <Pressable 
              style={styles.backButton}
              onPress={goToPreviousQuestion}
            >
              <ArrowLeft size={20} color={Colors.light.text} />
            </Pressable>
          ) : (
            <View style={{ width: 40 }} />
          )}
          
          <View style={styles.categoryContainer}>
            {getCategoryIcon(currentCategory)}
            <Text style={styles.categoryText}>
              {currentCategory.charAt(0).toUpperCase() + currentCategory.slice(1)}
            </Text>
          </View>
          
          <View style={{ width: 40 }} />
        </View>
        
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill,
                { width: `${progress}%` }
              ]} 
            />
          </View>
        </View>
        
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {currentQuestion && (
            <Animated.View 
              style={[
                styles.questionContainer,
                {
                  opacity: fadeAnim,
                  transform: [
                    { translateX: slideAnim },
                    { scale: scaleAnim }
                  ]
                }
              ]}
            >
              <Text style={styles.questionText}>
                {currentQuestion.text}
              </Text>
              
              <View style={styles.optionsContainer}>
                {currentQuestion.options.map((option, index) => (
                  <Pressable
                    key={index}
                    style={[
                      styles.optionButton,
                      selectedOptions[currentQuestion.id] === option && styles.selectedOption
                    ]}
                    onPress={() => handleSelectOption(option)}
                  >
                    <Text 
                      style={[
                        styles.optionText,
                        selectedOptions[currentQuestion.id] === option && styles.selectedOptionText
                      ]}
                    >
                      {option}
                    </Text>
                    
                    {selectedOptions[currentQuestion.id] === option && (
                      <View style={styles.checkIconContainer}>
                        <Check size={16} color="white" />
                      </View>
                    )}
                  </Pressable>
                ))}
              </View>
              
              {currentQuestionIndex === categoryQuestions.length - 1 && (
                <Pressable 
                  style={[
                    styles.nextButton,
                    !selectedOptions[currentQuestion.id] && styles.disabledButton
                  ]}
                  onPress={() => {
                    if (selectedOptions[currentQuestion.id]) {
                      if (currentQuestion.followUpPrompt) {
                        setShowJournalPrompt(true);
                      } else {
                        completeCheckIn();
                      }
                    }
                  }}
                  disabled={!selectedOptions[currentQuestion.id]}
                >
                  <Text style={styles.nextButtonText}>Complete</Text>
                  <Check size={16} color="white" />
                </Pressable>
              )}
            </Animated.View>
          )}
        </ScrollView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  gradient: {
    minHeight: 400,
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
  },
  progressContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: 'white',
    borderRadius: 2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  questionContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  questionText: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 20,
    textAlign: 'center',
  },
  optionsContainer: {
    gap: 12,
  },
  optionButton: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  selectedOption: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  optionText: {
    fontSize: 16,
    color: Colors.light.text,
    flex: 1,
  },
  selectedOptionText: {
    color: 'white',
    fontWeight: '500',
  },
  checkIconContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  nextButton: {
    backgroundColor: Colors.light.primary,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    gap: 8,
  },
  disabledButton: {
    opacity: 0.5,
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  
  // Journal prompt styles
  journalPromptText: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 20,
    textAlign: 'center',
  },
  journalInputContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    minHeight: 120,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  journalInputPlaceholder: {
    fontSize: 16,
    color: Colors.light.subtext,
    fontStyle: 'italic',
  },
  completeButton: {
    backgroundColor: Colors.light.primary,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    gap: 8,
  },
  completeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  
  // Completed styles
  completedGradient: {
    minHeight: 400,
    paddingBottom: 20,
  },
  completedContent: {
    padding: 20,
    alignItems: 'center',
  },
  completedIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.light.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  completedTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  completedSubtitle: {
    fontSize: 16,
    color: Colors.light.subtext,
    marginBottom: 24,
    textAlign: 'center',
  },
  insightsContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    marginBottom: 24,
  },
  insightsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 16,
    textAlign: 'center',
  },
  insightItem: {
    marginBottom: 16,
  },
  insightQuestion: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.subtext,
    marginBottom: 4,
  },
  insightAnswer: {
    fontSize: 16,
    color: Colors.light.text,
    fontWeight: '500',
  },
  newCheckInButton: {
    backgroundColor: Colors.light.primary,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  newCheckInButtonText: {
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
    marginBottom: 12,
  },
  compactTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
  },
  compactQuestionContainer: {
    flex: 1,
    justifyContent: 'space-between',
  },
  compactQuestionText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.text,
  },
  compactOptionsPreview: {
    flexDirection: 'row',
    gap: 4,
  },
  compactOptionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
  compactCompletedContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  compactCompletedText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 4,
  },
  compactCompletedSubtext: {
    fontSize: 12,
    color: Colors.light.subtext,
  },
});
