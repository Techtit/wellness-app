import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Heart, RefreshCw } from 'lucide-react-native';
import Colors, { getPhaseCardColor, getPhaseCardTextColor } from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import { Affirmation } from '@/types';
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

interface PersonalizedAffirmationProps {
  compact?: boolean;
  category?: 'confidence' | 'calm' | 'gratitude' | 'focus' | 'energy' | 'leisure' | 'work' | 'evening' | 'morning';
}

export default function PersonalizedAffirmation({ 
  compact = false,
  category
}: PersonalizedAffirmationProps) {
  const { currentAffirmation, setCurrentAffirmation, currentPhase } = useAppStore();
  
  useEffect(() => {
    if (!currentAffirmation) {
      generateAffirmation();
    }
  }, []);
  
  // Get phase color
  const getPhaseColor = () => {
    switch (currentPhase) {
      case 'morning':
        return Colors.light.morning.primary;
      case 'work':
        return Colors.light.work.primary;
      case 'evening':
        return Colors.light.evening.primary;
      case 'noon':
        return Colors.light.noon.primary;
      default:
        return Colors.light.primary;
    }
  };
  
  // Get the appropriate card background color and text color based on current phase
  const cardBackgroundColor = getPhaseCardColor(currentPhase);
  const cardTextColor = getPhaseCardTextColor(currentPhase);
  
  // Affirmation categories
  const affirmations: Record<string, string[]> = {
    confidence: [
      "I am capable of achieving my goals.",
      "I trust my abilities and decisions.",
      "I am worthy of success and happiness.",
      "I embrace challenges as opportunities to grow.",
      "I am becoming stronger and more confident each day.",
      "I believe in myself and my potential.",
      "I am enough exactly as I am.",
      "I face difficulties with courage and determination.",
      "I am proud of my progress and achievements.",
      "I am deserving of respect and kindness."
    ],
    calm: [
      "I am calm and centered in any situation.",
      "I release tension and embrace peace.",
      "I am in control of my thoughts and emotions.",
      "I breathe in calmness and breathe out stress.",
      "I am surrounded by tranquility and serenity.",
      "I choose peace over worry.",
      "My mind is clear and my body is relaxed.",
      "I am patient with myself and others.",
      "I let go of what I cannot control.",
      "I am grounded and present in this moment."
    ],
    gratitude: [
      "I am grateful for all the blessings in my life.",
      "I appreciate the small joys in each day.",
      "I am thankful for the people who support me.",
      "I recognize the abundance that surrounds me.",
      "I find beauty and wonder in everyday moments.",
      "I am blessed with opportunities to grow and learn.",
      "I express gratitude for my health and wellbeing.",
      "I acknowledge the gifts that challenges bring.",
      "I am thankful for this new day and its possibilities.",
      "I appreciate my journey and all its lessons."
    ],
    focus: [
      "I direct my energy toward what matters most.",
      "I am fully present and engaged in my tasks.",
      "I maintain clarity and purpose in my work.",
      "I easily filter out distractions and stay on track.",
      "I complete one task at a time with full attention.",
      "My mind is sharp and my concentration is strong.",
      "I am productive and efficient in all I do.",
      "I prioritize effectively and focus on high-value activities.",
      "I am in control of my time and attention.",
      "I work with intention and achieve my goals."
    ],
    energy: [
      "I am filled with vitality and enthusiasm.",
      "I have abundant energy to accomplish my goals.",
      "I am refreshed and rejuvenated with each new day.",
      "My body is strong, healthy, and full of energy.",
      "I am motivated and inspired to take action.",
      "I channel my energy toward positive outcomes.",
      "I feel alive and vibrant in everything I do.",
      "I am energized by my purpose and passion.",
      "I maintain balance between activity and rest.",
      "I radiate positive energy to everyone around me."
    ],
    leisure: [
      "I give myself permission to fully enjoy my free time.",
      "I embrace the joy of unstructured time and spontaneity.",
      "I deserve to rest and recharge without guilt.",
      "I am present in each moment of leisure and relaxation.",
      "I find balance between productivity and enjoyment.",
      "I create space for play and creativity in my life.",
      "I honor my need for downtime and recreation.",
      "I am open to new experiences and adventures.",
      "I appreciate the restorative power of leisure time.",
      "I find joy in simple pleasures and everyday moments."
    ],
    // Work-specific affirmations
    work: [
      "I approach my work with purpose and dedication.",
      "I am capable of solving complex problems with ease.",
      "My contributions are valuable and meaningful.",
      "I balance ambition with well-being in my professional life.",
      "I communicate my ideas clearly and confidently.",
      "I collaborate effectively with others to achieve shared goals.",
      "I adapt quickly to new challenges and opportunities.",
      "I make decisions that align with my values and objectives.",
      "I set healthy boundaries to maintain work-life balance.",
      "I celebrate my professional accomplishments, both big and small."
    ],
    // Evening-specific affirmations
    evening: [
      "I release the day's tensions and welcome peaceful rest.",
      "I honor my body's need for restoration and sleep.",
      "I transition from doing to being with ease and grace.",
      "I reflect on today's experiences with kindness and wisdom.",
      "I prepare my mind and body for restorative sleep.",
      "I let go of today's concerns, knowing tomorrow brings new opportunities.",
      "I appreciate the quiet moments of the evening.",
      "I create a peaceful sanctuary for myself at night.",
      "I am deserving of deep, rejuvenating rest.",
      "I close the day with gratitude and open to peaceful dreams."
    ],
    // Morning-specific affirmations
    morning: [
      "I welcome this new day with an open heart and mind.",
      "I set positive intentions for the hours ahead.",
      "My morning routine sets me up for success and wellbeing.",
      "I approach this day with curiosity and enthusiasm.",
      "I am ready to receive the gifts this day has to offer.",
      "I begin today with clarity and purpose.",
      "I am grateful for the opportunity of a fresh start.",
      "I bring my full presence to this morning moment.",
      "I nurture my body and mind as I begin this day.",
      "I am the author of my day and choose how to write its story."
    ]
  };
  
  // Generate a random affirmation
  const generateAffirmation = () => {
    // Use provided category or select based on phase
    let selectedCategory = category;
    
    if (!selectedCategory) {
      switch (currentPhase) {
        case 'morning':
          selectedCategory = Math.random() > 0.5 ? 'morning' : 'energy';
          break;
        case 'work':
          selectedCategory = Math.random() > 0.5 ? 'work' : 'focus';
          break;
        case 'evening':
          selectedCategory = Math.random() > 0.5 ? 'evening' : 'calm';
          break;
        case 'noon':
          selectedCategory = Math.random() > 0.5 ? 'leisure' : 'gratitude';
          break;
        default:
          selectedCategory = 'confidence';
      }
    }
    
    // Get affirmations for the selected category
    const categoryAffirmations = affirmations[selectedCategory as keyof typeof affirmations];
    
    // Select a random affirmation
    const randomIndex = Math.floor(Math.random() * categoryAffirmations.length);
    const text = categoryAffirmations[randomIndex];
    
    // Provide haptic feedback when generating a new affirmation
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    setCurrentAffirmation({
      id: `affirmation-${Date.now()}`,
      text,
      category: selectedCategory as any
    });
  };
  
  // Compact version
  if (compact) {
    return (
      <Pressable
        style={[styles.compactContainer, { backgroundColor: cardBackgroundColor }]}
        onPress={generateAffirmation}
      >
        <View style={styles.compactContent}>
          <Heart size={20} color={currentPhase === 'morning' ? '#FFFFFF' : getPhaseColor()} />
          <View style={styles.compactTextContainer}>
            <Text style={[styles.compactTitle, { color: cardTextColor }]}>Daily Affirmation</Text>
            <Text style={[styles.compactAffirmation, { color: cardTextColor }]}>
              {currentAffirmation?.text || "I am capable of achieving my goals."}
            </Text>
          </View>
        </View>
      </Pressable>
    );
  }
  
  return (
    <View style={[styles.container, { backgroundColor: cardBackgroundColor }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: cardTextColor }]}>Daily Affirmation</Text>
        <Pressable 
          onPress={generateAffirmation}
          style={styles.refreshButton}
        >
          <RefreshCw size={20} color={currentPhase === 'morning' ? '#FFFFFF' : getPhaseColor()} />
        </Pressable>
      </View>
      
      <View 
        style={[
          styles.affirmationContainer,
          { borderColor: getPhaseColor(), backgroundColor: cardBackgroundColor }
        ]}
      >
        <Text style={[
          styles.affirmationText,
          { color: cardTextColor }
        ]}>
          {currentAffirmation?.text || "I am capable of achieving my goals."}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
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
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  refreshButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.background,
  },
  affirmationContainer: {
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
  },
  affirmationText: {
    fontSize: 18,
    fontWeight: '500',
    lineHeight: 26,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  eveningAffirmationText: {
    color: Colors.light.evening.text,
  },
  compactContainer: {
    borderRadius: 12,
    padding: 12,
  },
  compactContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  compactTextContainer: {
    flex: 1,
  },
  compactTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  compactAffirmation: {
    fontSize: 14,
    fontStyle: 'italic',
  },
});
