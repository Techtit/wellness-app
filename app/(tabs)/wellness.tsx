import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Colors from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import { getTodayISODate } from '@/utils/dateUtils';

// Components
import FocusTimer from '@/components/FocusTimer';
import WaterTracker from '@/components/WaterTracker';
import GratitudeJournal from '@/components/GratitudeJournal';
import BreathingExercise from '@/components/BreathingExercise';
import SleepQualityTracker from '@/components/SleepQualityTracker';
import DailyQuote from '@/components/DailyQuote';
import PersonalizedAffirmation from '@/components/PersonalizedAffirmation';
import GuidedMorningMeditation from '@/components/GuidedMorningMeditation';
import MorningJournal from '@/components/MorningJournal';
import PeriodTrackerWidget from '@/components/widgets/PeriodTrackerWidget';
import { getQuoteOfTheDay } from '@/utils/quoteUtils';

export default function WellnessScreen() {
  const { 
    userPreferences,
    gratitudeEntries,
    addGratitudeEntry,
    updateWaterCount,
    sleepQualities,
    addSleepQuality,
    dailyQuote,
    setDailyQuote,
    addFocusSession,
    addMeditationSession
  } = useAppStore();
  
  // Handle water tracking
  const handleWaterUpdate = (count: number) => {
    updateWaterCount(getTodayISODate(), count);
  };
  
  // Handle gratitude entry
  const handleGratitudeEntry = (entry: any) => {
    addGratitudeEntry(entry);
  };
  
  // Handle sleep quality rating
  const handleSleepRating = (rating: number) => {
    addSleepQuality({
      date: getTodayISODate(),
      rating
    });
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
  
  // Get today's sleep quality if available
  const todaySleepQuality = sleepQualities.find(q => q.date === getTodayISODate());
  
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
    <View style={styles.container}>
      <StatusBar style="auto" />
      
      <View style={styles.header}>
        <Text style={styles.title}>Wellness</Text>
        <Text style={styles.subtitle}>Tools for your mental and physical wellbeing</Text>
      </View>
      
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <PersonalizedAffirmation />
        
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
        
        <GuidedMorningMeditation onComplete={handleMeditationComplete} />
        
        <BreathingExercise />
        
        <MorningJournal />
        
        <FocusTimer 
          defaultDuration={userPreferences.focusTimerDuration} 
          onComplete={handleFocusComplete}
        />
        
        <WaterTracker 
          dailyGoal={userPreferences.dailyWaterGoal}
          onUpdate={handleWaterUpdate}
        />
        
        <SleepQualityTracker 
          initialRating={todaySleepQuality?.rating || 0}
          onRate={handleSleepRating}
        />
        
        <GratitudeJournal 
          entries={gratitudeEntries}
          onSave={handleGratitudeEntry}
        />
        
        {dailyQuote && (
          <DailyQuote 
            quote={dailyQuote.text}
            author={dailyQuote.author}
            onRefresh={() => setDailyQuote(getQuoteOfTheDay())}
          />
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: Colors.light.background,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.light.subtext,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 12,
  },
  recommendationsContainer: {
    marginBottom: 24,
  },
  recommendationCard: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  recommendationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 8,
  },
  recommendationDescription: {
    fontSize: 14,
    color: Colors.light.subtext,
    lineHeight: 20,
  },
});
