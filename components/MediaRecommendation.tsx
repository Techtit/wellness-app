import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Image, Linking } from 'react-native';
import { Tv, ExternalLink, ThumbsUp, ThumbsDown } from 'lucide-react-native';
import Colors, { getPhaseCardColor, getPhaseCardTextColor } from '@/constants/colors';
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '@/store/appStore';

interface MediaRecommendationProps {
  compact?: boolean;
}

// Sample media recommendations
const MEDIA_RECOMMENDATIONS = [
  {
    id: '1',
    title: "Guided Evening Meditation for Deep Relaxation",
    creator: "Mindful Living",
    description: "A 15-minute guided meditation designed to help you release the day's tension and prepare for restful sleep.",
    thumbnailUrl: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80",
    url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    duration: "15:23",
    category: "meditation"
  },
  {
    id: '2',
    title: "Evening Stretching Routine for Better Sleep",
    creator: "Wellness Journey",
    description: "Gentle stretches to release physical tension and prepare your body for a night of quality sleep.",
    thumbnailUrl: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80",
    url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    duration: "10:45",
    category: "fitness"
  },
  {
    id: '3',
    title: "Calming Piano Music for Evening Relaxation",
    creator: "Peaceful Melodies",
    description: "Soft piano compositions to help you unwind and create a peaceful atmosphere in your home.",
    thumbnailUrl: "https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80",
    url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    duration: "45:12",
    category: "music"
  },
  {
    id: '4',
    title: "The Science of Sleep: How to Optimize Your Rest",
    creator: "Health Insights",
    description: "Learn about the latest research on sleep quality and practical tips to improve your sleep habits.",
    thumbnailUrl: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80",
    url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    duration: "18:37",
    category: "education"
  },
  {
    id: '5',
    title: "Nature Sounds: Evening Forest Ambience",
    creator: "Natural World",
    description: "Immerse yourself in the peaceful sounds of a forest at dusk to help calm your mind before sleep.",
    thumbnailUrl: "https://images.unsplash.com/photo-1511497584788-876760111969?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80",
    url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    duration: "60:00",
    category: "ambient"
  }
];

export default function MediaRecommendation({ compact = false }: MediaRecommendationProps) {
  const { currentPhase } = useAppStore();
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [likedMedia, setLikedMedia] = useState<string[]>([]);
  const [dislikedMedia, setDislikedMedia] = useState<string[]>([]);
  
  // Get phase-aware colors
  const cardColor = getPhaseCardColor(currentPhase);
  const textColor = getPhaseCardTextColor(currentPhase);
  
  const currentMedia = MEDIA_RECOMMENDATIONS[currentMediaIndex];
  const isLiked = likedMedia.includes(currentMedia.id);
  const isDisliked = dislikedMedia.includes(currentMedia.id);
  
  const nextMedia = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setCurrentMediaIndex((currentMediaIndex + 1) % MEDIA_RECOMMENDATIONS.length);
  };
  
  const handleLike = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    if (isLiked) {
      setLikedMedia(likedMedia.filter(id => id !== currentMedia.id));
    } else {
      setLikedMedia([...likedMedia, currentMedia.id]);
      setDislikedMedia(dislikedMedia.filter(id => id !== currentMedia.id));
    }
  };
  
  const handleDislike = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    if (isDisliked) {
      setDislikedMedia(dislikedMedia.filter(id => id !== currentMedia.id));
    } else {
      setDislikedMedia([...dislikedMedia, currentMedia.id]);
      setLikedMedia(likedMedia.filter(id => id !== currentMedia.id));
    }
  };
  
  const openMedia = () => {
    Linking.openURL(currentMedia.url).catch(err => console.error("Couldn't open URL: ", err));
  };
  
  if (compact) {
    return (
      <View style={[styles.compactContainer, { backgroundColor: cardColor }]}>
        <View style={styles.compactHeader}>
          <View style={styles.compactTitleContainer}>
            <Tv size={16} color={Colors.light.evening.primary} />
            <Text style={[styles.compactTitle, { color: textColor }]}>Evening Media</Text>
          </View>
        </View>
        
        <View style={styles.compactContent}>
          <Text style={styles.compactMediaTitle} numberOfLines={1}>
            {currentMedia.title}
          </Text>
          <Text style={styles.compactMediaCreator} numberOfLines={1}>
            {currentMedia.creator} • {currentMedia.duration}
          </Text>
        </View>
      </View>
    );
  }
  
  return (
    <View style={[styles.container, { backgroundColor: cardColor }]}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Tv size={24} color={Colors.light.evening.primary} />
          <Text style={[styles.title, { color: textColor }]}>Evening Viewing</Text>
        </View>
      </View>
      
      <View style={styles.mediaContainer}>
        <Pressable onPress={openMedia}>
          <View style={styles.thumbnailContainer}>
            <Image 
              source={{ uri: currentMedia.thumbnailUrl }}
              style={styles.thumbnail}
            />
            <View style={styles.durationPill}>
              <Text style={styles.durationText}>{currentMedia.duration}</Text>
            </View>
          </View>
        </Pressable>
        
        <View style={styles.mediaInfo}>
          <Text style={[styles.mediaTitle, { color: '#FFFFFF' }]}>{currentMedia.title}</Text>
          <Text style={[styles.mediaCreator, { color: '#FFFFFF' }]}>{currentMedia.creator}</Text>
          
          <View style={styles.categoryPill}>
            <Text style={styles.categoryText}>{currentMedia.category}</Text>
          </View>
          
          <Text style={[styles.mediaDescription, { color: '#FFFFFF' }]}>{currentMedia.description}</Text>
        </View>
        
        <View style={styles.actionButtons}>
          <View style={styles.feedbackButtons}>
            <Pressable 
              style={[styles.feedbackButton, isLiked && styles.likedButton]}
              onPress={handleLike}
            >
              <ThumbsUp 
                size={16} 
                color={isLiked ? 'white' : Colors.light.evening.primary}
                fill={isLiked ? 'white' : 'transparent'}
              />
            </Pressable>
            
            <Pressable 
              style={[styles.feedbackButton, isDisliked && styles.dislikedButton]}
              onPress={handleDislike}
            >
              <ThumbsDown 
                size={16} 
                color={isDisliked ? 'white' : Colors.light.evening.primary}
                fill={isDisliked ? 'white' : 'transparent'}
              />
            </Pressable>
          </View>
          
          <View style={styles.mainButtons}>
            <Pressable 
              style={styles.watchButton}
              onPress={openMedia}
            >
              <ExternalLink size={16} color="white" />
              <Text style={styles.watchButtonText}>Watch</Text>
            </Pressable>
            
            <Pressable 
              style={styles.nextButton}
              onPress={nextMedia}
            >
              <Text style={styles.nextButtonText}>Next</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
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
    marginBottom: 8,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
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
  mediaContainer: {
    gap: 16,
  },
  thumbnailContainer: {
    position: 'relative',
    borderRadius: 12,
    overflow: 'hidden',
  },
  thumbnail: {
    width: '100%',
    height: 180,
    backgroundColor: Colors.light.border,
  },
  durationPill: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  durationText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
  mediaInfo: {
    gap: 8,
  },
  mediaTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
  },
  mediaCreator: {
    fontSize: 14,
    color: Colors.light.subtext,
  },
  categoryPill: {
    backgroundColor: `${Colors.light.evening.primary}20`,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  categoryText: {
    fontSize: 12,
    color: Colors.light.evening.primary,
    fontWeight: '500',
  },
  mediaDescription: {
    fontSize: 14,
    color: Colors.light.text,
    lineHeight: 20,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  feedbackButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  feedbackButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: `${Colors.light.evening.primary}10`,
  },
  likedButton: {
    backgroundColor: Colors.light.evening.primary,
  },
  dislikedButton: {
    backgroundColor: Colors.light.subtext,
  },
  mainButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  watchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: Colors.light.evening.primary,
    gap: 8,
  },
  watchButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: 'white',
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: `${Colors.light.evening.primary}10`,
  },
  nextButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.evening.primary,
  },
  compactContent: {
    gap: 4,
  },
  compactMediaTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.text,
  },
  compactMediaCreator: {
    fontSize: 12,
    color: Colors.light.subtext,
  },
});
