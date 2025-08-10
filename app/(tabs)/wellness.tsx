import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Colors, { getPhaseCardTextColor } from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import { getTodayISODate } from '@/utils/dateUtils';

// Components
import FocusTimer from '@/components/FocusTimer';
import WaterTracker from '@/components/WaterTracker';
import BreathingExercise from '@/components/BreathingExercise';
import SleepAnalysisCard from '@/components/SleepAnalysisCard';
import GuidedMorningMeditation from '@/components/GuidedMorningMeditation';
import PeriodTrackerWidget from '@/components/widgets/PeriodTrackerWidget';
import PhaseBackgroundImage from '@/components/PhaseBackgroundImage';

export default function WellnessScreen() {
  const insets = useSafeAreaInsets();
  const { 
    userPreferences,
    currentPhase,
    updateWaterCount,
    addFocusSession,
    addMeditationSession
  } = useAppStore();
  
  // White font everywhere - consistent across all phases
  const titleColor = '#FFFFFF'; // White title for all phases
  
  // Handle water tracking
  const handleWaterUpdate = (count: number) => {
    updateWaterCount(getTodayISODate(), count);
  };
  
  // Handle focus session completion
  const handleFocusComplete = () => {
    addFocusSession({
      id: Date.now().toString(),
      date: new Date().toISOString(),
      duration: userPreferences.focusTimerDuration,
      completed: true
    });
  };
  
  // Handle meditation completion
  const handleMeditationComplete = () => {
    addMeditationSession({
      id: Date.now().toString(),
      date: new Date().toISOString(),
      duration: userPreferences.preferredMeditationDuration,
      completed: true
    });
  };
  
  // Determine if we should show period tracking
  const showPeriodTracking = userPreferences.enablePeriodTracking && 
                            userPreferences.physicalMetrics?.sex === 'female';
  
  // Get personalized wellness recommendations based on physical metrics
  const getPersonalizedRecommendations = () => {
    const metrics = userPreferences.physicalMetrics;
    if (!metrics) return null;
    
    let recommendations = [];
    
    // Calculate BMI if height and weight are available
    if (metrics.height && metrics.weight) {
      const heightInMeters = metrics.height / 100;
      const bmi = metrics.weight / (heightInMeters * heightInMeters);
      
      if (bmi < 18.5) {
        recommendations.push({
          title: "Healthy Weight",
          description: "Your BMI indicates you may be underweight. Focus on nutrient-dense foods and strength training.",
          icon: "Weight"
        });
      } else if (bmi >= 25) {
        recommendations.push({
          title: "Healthy Weight",
          description: "Consider incorporating more movement and balanced nutrition for optimal health.",
          icon: "Weight"
        });
      }
    }
    
    // Age-based recommendations
    if (metrics.age) {
      if (metrics.age < 30) {
        recommendations.push({
          title: "Build Healthy Habits",
          description: "Now is the perfect time to establish healthy routines that will benefit you for decades.",
          icon: "Calendar"
        });
      } else if (metrics.age >= 30 && metrics.age < 50) {
        recommendations.push({
          title: "Stress Management",
          description: "Focus on stress reduction techniques like meditation and regular exercise.",
          icon: "Brain"
        });
      } else {
        recommendations.push({
          title: "Joint Health",
          description: "Incorporate low-impact exercises like swimming or yoga to maintain joint flexibility.",
          icon: "Activity"
        });
      }
    }
    
    // Activity level recommendations
    if (metrics.activityLevel) {
      if (metrics.activityLevel === 'sedentary' || metrics.activityLevel === 'light') {
        recommendations.push({
          title: "Increase Movement",
          description: "Try to incorporate more movement throughout your day, even short walks can make a difference.",
          icon: "Activity"
        });
      }
    }
    
    // Health goals recommendations
    if (metrics.healthGoals && metrics.healthGoals.length > 0) {
      if (metrics.healthGoals.includes('better-sleep')) {
        recommendations.push({
          title: "Sleep Optimization",
          description: "Establish a consistent sleep schedule and create a relaxing bedtime routine.",
          icon: "Moon"
        });
      }
      
      if (metrics.healthGoals.includes('stress-reduction')) {
        recommendations.push({
          title: "Stress Management",
          description: "Try the breathing exercises and meditation sessions in our app daily.",
          icon: "Wind"
        });
      }
    }
    
    return recommendations.slice(0, 3); // Return up to 3 recommendations
  };
  
  const personalizedRecommendations = getPersonalizedRecommendations();
  
  return (
    <PhaseBackgroundImage>
      <StatusBar style="auto" />
      
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <Text style={[styles.title, { color: titleColor }]}>Wellness</Text>
        <Text style={styles.subtitle}>Tools for your mental and physical wellbeing</Text>
      </View>
      
      <ScrollView 
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 80 + insets.bottom }
        ]}
        showsVerticalScrollIndicator={false}
      >

        {showPeriodTracking && (
          <PeriodTrackerWidget />
        )}
        
        {personalizedRecommendations && personalizedRecommendations.length > 0 && (
          <View style={styles.recommendationsContainer}>
            <Text style={styles.sectionTitle}>Personalized Recommendations</Text>
            {personalizedRecommendations.map((rec, index) => (
              <View key={index} style={styles.recommendationCard}>
                <Text style={styles.recommendationTitle}>{rec.title}</Text>
                <Text style={styles.recommendationDescription}>{rec.description}</Text>
              </View>
            ))}
          </View>
        )}
        
        <SleepAnalysisCard />
        
        {/* 2x2 Wellness Grid */}
        <View style={styles.wellnessGrid}>
          <View style={styles.cardRow}>
            <View style={[styles.cardContainer, styles.halfWidth]}>
              <GuidedMorningMeditation 
                onComplete={handleMeditationComplete} 
                compact={true}
              />
            </View>
            <View style={[styles.cardContainer, styles.halfWidth]}>
              <BreathingExercise compact={true} />
            </View>
          </View>
          <View style={styles.cardRow}>
            <View style={[styles.cardContainer, styles.halfWidth]}>
              <FocusTimer 
                defaultDuration={userPreferences.focusTimerDuration} 
                onComplete={handleFocusComplete}
                compact={true}
              />
            </View>
            <View style={[styles.cardContainer, styles.halfWidth]}>
              <WaterTracker 
                dailyGoal={userPreferences.dailyWaterGoal}
                onUpdate={handleWaterUpdate}
                compact={true}
              />
            </View>
          </View>
        </View>
        
 </ScrollView>
    </PhaseBackgroundImage>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    marginBottom: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.light.subtext,
    lineHeight: 22,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 100,
    gap: 24, // Add consistent vertical spacing between all direct children
  },
  wellnessGrid: {
    gap: 8,
  },
  cardRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  cardContainer: {
    // Remove background, shadows, and padding - let the component handle its own styling
  },
  halfWidth: {
    flex: 1,
    minHeight: 140,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.primary,
    marginBottom: 16,
  },
  recommendationsContainer: {
    marginVertical: 24,
    backgroundColor: 'transparent',
    borderRadius: 20,
    padding: 16,
  },
  recommendationCard: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.light.border,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  recommendationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.primary,
    marginBottom: 8,
  },
  recommendationDescription: {
    fontSize: 14,
    color: Colors.light.subtext,
    lineHeight: 20,
  },
});
