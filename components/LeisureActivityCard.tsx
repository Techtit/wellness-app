import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Image, Platform } from 'react-native';
import { MapPin, Clock, Check, X, Camera, Heart } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { LeisureActivity } from '@/types';
import * as Haptics from 'expo-haptics';

interface LeisureActivityCardProps {
  activity?: LeisureActivity;
  onComplete?: (id: string) => void;
  onSave?: (activity: LeisureActivity) => void;
  compact?: boolean;
}

export default function LeisureActivityCard({ 
  activity, 
  onComplete, 
  onSave,
  compact = false 
}: LeisureActivityCardProps) {
  const [saved, setSaved] = useState(false);
  
  // Sample activities if none provided
  const sampleActivities = [
    {
      id: 'l1',
      title: 'Visit a local farmers market',
      category: 'outdoor' as const,
      duration: 60,
      weatherDependent: true,
      description: 'Explore fresh local produce and artisanal goods at your nearest farmers market.',
      completed: false,
      date: new Date().toISOString().split('T')[0]
    },
    {
      id: 'l2',
      title: 'Try a new coffee shop',
      category: 'social' as const,
      duration: 45,
      weatherDependent: false,
      description: 'Discover a new café in your area and enjoy a specialty drink.',
      completed: false,
      date: new Date().toISOString().split('T')[0]
    },
    {
      id: 'l3',
      title: 'Nature photography walk',
      category: 'creative' as const,
      duration: 90,
      weatherDependent: true,
      description: 'Take your camera or phone and capture beautiful moments in nature.',
      completed: false,
      date: new Date().toISOString().split('T')[0]
    },
    {
      id: 'l4',
      title: 'Read in the park',
      category: 'relaxation' as const,
      duration: 60,
      weatherDependent: true,
      description: 'Find a peaceful spot outdoors to enjoy your current book.',
      completed: false,
      date: new Date().toISOString().split('T')[0]
    }
  ];
  
  const currentActivity = activity || sampleActivities[Math.floor(Math.random() * sampleActivities.length)];
  
  // Get image based on category
  const getActivityImage = (category: string) => {
    switch (category) {
      case 'outdoor':
        return 'https://images.unsplash.com/photo-1551632811-561732d1e306?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80';
      case 'indoor':
        return 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80';
      case 'social':
        return 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80';
      case 'creative':
        return 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80';
      case 'relaxation':
        return 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80';
      default:
        return 'https://images.unsplash.com/photo-1551632811-561732d1e306?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80';
    }
  };
  
  const handleComplete = () => {
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    if (onComplete && currentActivity) {
      onComplete(currentActivity.id);
    }
  };
  
  const handleSave = () => {
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    if (onSave && currentActivity) {
      onSave(currentActivity);
      setSaved(true);
    }
  };

  const handleSkip = () => {
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    // Skip functionality can be added here
  };
  
  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <View style={styles.compactHeader}>
          <Text style={styles.compactTitle}>{currentActivity.title}</Text>
          <View style={styles.compactDuration}>
            <Clock size={14} color={Colors.light.noon.primary} />
            <Text style={styles.compactDurationText}>{currentActivity.duration} min</Text>
          </View>
        </View>
        <View style={styles.compactActions}>
          <Pressable 
            style={[styles.compactButton, styles.compactSaveButton]}
            onPress={handleSave}
            disabled={saved}
          >
            <Heart size={16} color={saved ? Colors.light.inactive : Colors.light.noon.primary} />
          </Pressable>
          <Pressable 
            style={[styles.compactButton, styles.compactCompleteButton]}
            onPress={handleComplete}
          >
            <Check size={16} color="white" />
          </Pressable>
        </View>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <Image 
        source={{ uri: getActivityImage(currentActivity.category) }}
        style={styles.image}
      />
      
      <View style={styles.content}>
        <Text style={styles.title}>{currentActivity.title}</Text>
        
        <Text style={styles.description}>{currentActivity.description}</Text>
        
        <View style={styles.metaContainer}>
          <View style={styles.metaItem}>
            <Clock size={16} color={Colors.light.noon.primary} />
            <Text style={styles.metaText}>{currentActivity.duration} min</Text>
          </View>
          
          <View style={styles.metaItem}>
            <MapPin size={16} color={Colors.light.noon.primary} />
            <Text style={styles.metaText}>
              {currentActivity.weatherDependent ? 'Outdoor' : 'Indoor'}
            </Text>
          </View>
        </View>
        
        <View style={styles.actions}>
          <Pressable 
            style={[styles.button, styles.dismissButton]}
            onPress={handleSkip}
          >
            <X size={20} color={Colors.light.subtext} />
            <Text style={styles.dismissButtonText}>Skip</Text>
          </Pressable>
          
          <Pressable 
            style={[styles.button, styles.saveButton]}
            onPress={handleSave}
            disabled={saved}
          >
            <Heart size={20} color={saved ? Colors.light.inactive : Colors.light.noon.primary} />
            <Text style={[styles.saveButtonText, saved && styles.disabledButtonText]}>
              {saved ? 'Saved' : 'Save'}
            </Text>
          </Pressable>
          
          <Pressable 
            style={[styles.button, styles.completeButton]}
            onPress={handleComplete}
          >
            <Check size={20} color="white" />
            <Text style={styles.completeButtonText}>Do it</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  image: {
    width: '100%',
    height: 160,
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: Colors.light.subtext,
    marginBottom: 16,
    lineHeight: 20,
  },
  metaContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 14,
    color: Colors.light.subtext,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 6,
  },
  dismissButton: {
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  dismissButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.subtext,
  },
  saveButton: {
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.noon.primary,
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.noon.primary,
  },
  disabledButtonText: {
    color: Colors.light.inactive,
  },
  completeButton: {
    backgroundColor: Colors.light.noon.primary,
  },
  completeButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: 'white',
  },
  
  // Compact styles
  compactContainer: {
    backgroundColor: Colors.light.card,
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  compactHeader: {
    flex: 1,
  },
  compactTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.light.text,
    marginBottom: 4,
  },
  compactDuration: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  compactDurationText: {
    fontSize: 13,
    color: Colors.light.subtext,
  },
  compactActions: {
    flexDirection: 'row',
    gap: 8,
  },
  compactButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  compactSaveButton: {
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.noon.primary,
  },
  compactCompleteButton: {
    backgroundColor: Colors.light.noon.primary,
  },
});
