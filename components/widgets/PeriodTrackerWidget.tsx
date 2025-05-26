import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Platform } from 'react-native';
import { Calendar, Heart, Droplet, Moon, Sun, Activity } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppStore } from '@/store/appStore';
import Colors from '@/constants/colors';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';

const PeriodTrackerWidget = ({ compact = false }) => {
  const { userPreferences, periodDays, addPeriodSymptom } = useAppStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [cycleDay, setCycleDay] = useState(0);
  const [phase, setPhase] = useState<string>('');
  const [daysUntilNext, setDaysUntilNext] = useState(0);
  const [isActivePeriod, setIsActivePeriod] = useState(false);

  useEffect(() => {
    if (userPreferences.enablePeriodTracking && userPreferences.periodTracking) {
      const { lastPeriodStartDate, cycleLength, periodLength } = userPreferences.periodTracking;
      
      // Calculate current cycle day
      const lastStart = new Date(lastPeriodStartDate);
      const today = new Date();
      const diffTime = Math.abs(today.getTime() - lastStart.getTime());
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      
      // Calculate cycle day (1-based)
      const currentCycleDay = (diffDays % cycleLength) + 1;
      setCycleDay(currentCycleDay);
      
      // Determine if currently on period
      setIsActivePeriod(currentCycleDay <= periodLength);
      
      // Determine cycle phase
      let currentPhase = '';
      if (currentCycleDay <= periodLength) {
        currentPhase = 'menstrual';
      } else if (currentCycleDay <= 14) {
        currentPhase = 'follicular';
      } else if (currentCycleDay <= 17) {
        currentPhase = 'ovulatory';
      } else {
        currentPhase = 'luteal';
      }
      setPhase(currentPhase);
      
      // Calculate days until next period
      const daysToNext = cycleLength - currentCycleDay + 1;
      setDaysUntilNext(daysToNext);
    }
  }, [userPreferences.periodTracking, currentDate]);

  if (!userPreferences.enablePeriodTracking) {
    return null;
  }

  const getPhaseColor = () => {
    switch (phase) {
      case 'menstrual':
        return '#FF84B7'; // Pink
      case 'follicular':
        return '#FFB6C1'; // Light pink
      case 'ovulatory':
        return '#87CEFA'; // Light blue
      case 'luteal':
        return '#DDA0DD'; // Plum
      default:
        return Colors.light.primary;
    }
  };

  const getPhaseIcon = () => {
    switch (phase) {
      case 'menstrual':
        return <Droplet size={compact ? 16 : 20} color="#FF84B7" />;
      case 'follicular':
        return <Sun size={compact ? 16 : 20} color="#FFB6C1" />;
      case 'ovulatory':
        return <Moon size={compact ? 16 : 20} color="#87CEFA" />;
      case 'luteal':
        return <Activity size={compact ? 16 : 20} color="#DDA0DD" />;
      default:
        return <Calendar size={compact ? 16 : 20} color={Colors.light.primary} />;
    }
  };

  const getPhaseDescription = () => {
    switch (phase) {
      case 'menstrual':
        return 'Focus on rest and self-care';
      case 'follicular':
        return 'Energy rising, good for new projects';
      case 'ovulatory':
        return 'Peak energy and communication';
      case 'luteal':
        return 'Winding down, focus on completion';
      default:
        return '';
    }
  };

  const getRecommendations = () => {
    switch (phase) {
      case 'menstrual':
        return [
          'Gentle yoga or stretching',
          'Warm baths with epsom salts',
          'Iron-rich foods like leafy greens',
          'Extra hydration and rest'
        ];
      case 'follicular':
        return [
          'Cardio and strength training',
          'Creative projects and brainstorming',
          'Social activities and networking',
          'Protein-rich foods for energy'
        ];
      case 'ovulatory':
        return [
          'High-intensity workouts',
          'Important presentations or meetings',
          'Social gatherings and events',
          'Antioxidant-rich foods'
        ];
      case 'luteal':
        return [
          'Strength training and pilates',
          'Organizational tasks and planning',
          'Journaling and reflection',
          'Magnesium-rich foods like nuts'
        ];
      default:
        return [];
    }
  };

  if (compact) {
    const handlePress = () => {
      // Provide haptic feedback
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      // Navigate to period tracker (placeholder for now)
      console.log('Navigate to period tracker');
    };

    return (
      <Pressable 
        style={styles.compactContainer}
        onPress={handlePress}
      >
        <LinearGradient
          colors={[`${getPhaseColor()}20`, `${getPhaseColor()}10`]}
          style={styles.compactGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.compactHeader}>
            <Heart size={16} color={getPhaseColor()} />
            <Text style={[styles.compactTitle, { color: getPhaseColor() }]}>Cycle Tracker</Text>
          </View>
          
          <View style={styles.compactContent}>
            <View style={styles.compactInfo}>
              {getPhaseIcon()}
              <Text style={styles.compactPhase}>{phase.charAt(0).toUpperCase() + phase.slice(1)} Phase</Text>
            </View>
            
            <View style={styles.compactDayInfo}>
              <Text style={styles.compactDay}>Day {cycleDay}</Text>
              {isActivePeriod ? (
                <Text style={styles.compactPeriod}>Period active</Text>
              ) : (
                <Text style={styles.compactNext}>{daysUntilNext} days until next</Text>
              )}
            </View>
          </View>
        </LinearGradient>
      </Pressable>
    );
  }

  const handleMainPress = () => {
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    // Navigate to period tracker (placeholder for now)
    console.log('Navigate to period tracker');
  };

  return (
    <Pressable 
      style={styles.container}
      onPress={handleMainPress}
    >
      <LinearGradient
        colors={[`${getPhaseColor()}20`, `${getPhaseColor()}10`]}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Heart size={20} color={getPhaseColor()} />
            <Text style={[styles.title, { color: getPhaseColor() }]}>Cycle Tracker</Text>
          </View>
          <Calendar size={20} color={Colors.light.subtext} />
        </View>
        
        <View style={styles.content}>
          <View style={styles.phaseContainer}>
            <View style={styles.phaseIconContainer}>
              {getPhaseIcon()}
            </View>
            <View style={styles.phaseInfo}>
              <Text style={[styles.phaseName, { color: getPhaseColor() }]}>
                {phase.charAt(0).toUpperCase() + phase.slice(1)} Phase
              </Text>
              <Text style={styles.phaseDescription}>{getPhaseDescription()}</Text>
            </View>
          </View>
          
          <View style={styles.cycleInfo}>
            <View style={styles.cycleDay}>
              <Text style={styles.cycleDayNumber}>Day {cycleDay}</Text>
              <Text style={styles.cycleDayLabel}>of {userPreferences.periodTracking?.cycleLength}</Text>
            </View>
            
            {isActivePeriod ? (
              <View style={[styles.periodStatus, { backgroundColor: `${getPhaseColor()}30` }]}>
                <Text style={[styles.periodStatusText, { color: getPhaseColor() }]}>Period Active</Text>
              </View>
            ) : (
              <View style={styles.nextPeriod}>
                <Text style={styles.nextPeriodText}>{daysUntilNext} days until next period</Text>
              </View>
            )}
          </View>
          
          <View style={styles.recommendationsContainer}>
            <Text style={styles.recommendationsTitle}>Recommendations for this phase:</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.recommendationsList}
            >
              {getRecommendations().map((recommendation, index) => (
                <View 
                  key={index} 
                  style={[styles.recommendationItem, { backgroundColor: `${getPhaseColor()}15` }]}
                >
                  <Text style={styles.recommendationText}>{recommendation}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </LinearGradient>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  gradient: {
    borderRadius: 16,
    padding: 16,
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
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  content: {
    gap: 16,
  },
  phaseContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  phaseIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  phaseInfo: {
    flex: 1,
  },
  phaseName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  phaseDescription: {
    fontSize: 14,
    color: Colors.light.subtext,
  },
  cycleInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cycleDay: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  cycleDayNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.light.text,
  },
  cycleDayLabel: {
    fontSize: 14,
    color: Colors.light.subtext,
    marginLeft: 4,
  },
  periodStatus: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  periodStatusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  nextPeriod: {},
  nextPeriodText: {
    fontSize: 14,
    color: Colors.light.subtext,
  },
  recommendationsContainer: {
    marginTop: 8,
  },
  recommendationsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 8,
  },
  recommendationsList: {
    paddingBottom: 8,
    gap: 8,
  },
  recommendationItem: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    marginRight: 8,
  },
  recommendationText: {
    fontSize: 13,
    color: Colors.light.text,
  },
  
  // Compact styles
  compactContainer: {
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    height: 120,
  },
  compactGradient: {
    borderRadius: 16,
    padding: 12,
    height: '100%',
  },
  compactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  compactTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  compactContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  compactInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  compactPhase: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.text,
    marginLeft: 8,
  },
  compactDayInfo: {
    marginTop: 'auto',
  },
  compactDay: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: 2,
  },
  compactPeriod: {
    fontSize: 12,
    color: '#FF84B7',
    fontWeight: '500',
  },
  compactNext: {
    fontSize: 12,
    color: Colors.light.subtext,
  },
});

export default PeriodTrackerWidget;
