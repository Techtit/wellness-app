import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Moon, Star } from 'lucide-react-native';
import Colors, { getPhaseCardColor, getPhaseCardTextColor } from '@/constants/colors';
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '@/store/appStore';

interface SleepQualityTrackerProps {
  onRate?: (rating: number) => void;
  initialRating?: number;
  compact?: boolean;
}

export default function SleepQualityTracker({ 
  onRate,
  initialRating = 0,
  compact = false
}: SleepQualityTrackerProps) {
  const [rating, setRating] = useState(initialRating);
  const { currentPhase } = useAppStore();
  
  // Get phase-aware colors
  const cardColor = getPhaseCardColor(currentPhase);
  const textColor = getPhaseCardTextColor(currentPhase);
  
  const handleRating = (value: number) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setRating(value);
    if (onRate) onRate(value);
  };
  
  const renderStars = () => {
    return Array(5).fill(0).map((_, index) => {
      const starValue = index + 1;
      const isFilled = starValue <= rating;
      
      return (
        <Pressable
          key={index}
          onPress={() => handleRating(starValue)}
          style={[
            styles.star,
            compact ? styles.compactStar : null
          ]}
        >
          <Star 
            size={compact ? 20 : 28} 
            color={isFilled ? Colors.light.primary : Colors.light.border}
            fill={isFilled ? Colors.light.primary : 'transparent'}
          />
        </Pressable>
      );
    });
  };
  
  const getSleepQualityText = () => {
    if (rating === 0) return 'Not rated';
    if (rating === 1) return 'Poor';
    if (rating === 2) return 'Fair';
    if (rating === 3) return 'Good';
    if (rating === 4) return 'Very Good';
    return 'Excellent';
  };
  
  if (compact) {
    return (
      <View style={[styles.compactContainer, { backgroundColor: cardColor }]}>
        <View style={styles.compactHeader}>
          <View style={styles.compactTitleContainer}>
            <Moon size={16} color={textColor} />
            <Text style={[styles.compactTitle, { color: textColor }]}>Sleep Review</Text>
          </View>
          <Text style={[styles.compactQuality, { color: textColor }]}>{getSleepQualityText()}</Text>
        </View>
        
        <View style={styles.compactStarsContainer}>
          {renderStars()}
        </View>
      </View>
    );
  }
  
  return (
    <View style={[styles.container, { backgroundColor: cardColor }]}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Moon size={24} color={textColor} />
          <Text style={[styles.title, { color: textColor }]}>Sleep Review</Text>
        </View>
        <Text style={[styles.subtitle, { color: textColor }]}>How well did you sleep last night?</Text>
      </View>
      
      <View style={styles.ratingContainer}>
        <View style={styles.starsContainer}>
          {renderStars()}
        </View>
        
        <Text style={[styles.ratingText, { color: textColor }]}>
          {getSleepQualityText()}
        </Text>
        
        {rating > 0 ? (
          <Text style={[styles.feedbackText, { color: textColor }]}>
            {rating <= 2 
              ? "Try to improve your sleep environment tonight." 
              : "Great! Keep maintaining your sleep routine."}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 20,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  compactContainer: {
    borderRadius: 12,
    padding: 12,
    marginVertical: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  header: {
    marginBottom: 16,
  },
  compactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  compactTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  compactTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  subtitle: {
    fontSize: 14,
  },
  ratingContainer: {
    alignItems: 'center',
  },
  starsContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  compactStarsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  star: {
    padding: 8,
  },
  compactStar: {
    padding: 4,
  },
  ratingText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  compactQuality: {
    fontSize: 14,
    fontWeight: '500',
  },
  feedbackText: {
    fontSize: 14,
    textAlign: 'center',
  },
});
