import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Image } from 'react-native';
import { BookOpen, ChevronDown, ChevronUp, Heart } from 'lucide-react-native';
import Colors, { getPhaseCardColor, getPhaseCardTextColor } from '@/constants/colors';
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '@/store/appStore';

interface ReadingRecommendationProps {
  compact?: boolean;
}

// Sample book recommendations with excerpts
const BOOK_RECOMMENDATIONS = [
  {
    id: '1',
    title: "Atomic Habits",
    author: "James Clear",
    excerpt: "Habits are the compound interest of self-improvement. The same way that money multiplies through compound interest, the effects of your habits multiply as you repeat them. They seem to make little difference on any given day and yet the impact they deliver over the months and years can be enormous.",
    coverUrl: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80",
    category: "personal development"
  },
  {
    id: '2',
    title: "Meditations",
    author: "Marcus Aurelius",
    excerpt: "When you wake up in the morning, tell yourself: the people I deal with today will be meddling, ungrateful, arrogant, dishonest, jealous and surly. They are like this because they cannot tell good from evil. But I have seen the beauty of good, and the ugliness of evil, and have recognized that the wrongdoer has a nature related to my own.",
    coverUrl: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80",
    category: "philosophy"
  },
  {
    id: '3',
    title: "Why We Sleep",
    author: "Matthew Walker",
    excerpt: "The best bridge between despair and hope is a good night's sleep. Sleep is the single most effective thing we can do to reset our brain and body health each day. Sleep is the Swiss army knife of health. When sleep is deficient, there is sickness and disease. And when sleep is abundant, there is vitality and health.",
    coverUrl: "https://images.unsplash.com/photo-1544164871-b3a2c9836c0b?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80",
    category: "science"
  },
  {
    id: '4',
    title: "The Power of Now",
    author: "Eckhart Tolle",
    excerpt: "Realize deeply that the present moment is all you ever have. Make the Now the primary focus of your life. Whereas before you dwelt in time and paid brief visits to the Now, have your dwelling place in the Now and pay brief visits to past and future when required to deal with the practical aspects of your life situation.",
    coverUrl: "https://images.unsplash.com/photo-1531072901881-d644216d4bf9?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80",
    category: "mindfulness"
  },
  {
    id: '5',
    title: "Thinking, Fast and Slow",
    author: "Daniel Kahneman",
    excerpt: "Nothing in life is as important as you think it is, while you are thinking about it. Our comforting conviction that the world makes sense rests on a secure foundation: our almost unlimited ability to ignore our ignorance.",
    coverUrl: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80",
    category: "psychology"
  }
];

export default function ReadingRecommendation({ compact = false }: ReadingRecommendationProps) {
  const { currentPhase } = useAppStore();
  const [expanded, setExpanded] = useState(false);
  const [currentBookIndex, setCurrentBookIndex] = useState(0);
  const [savedBooks, setSavedBooks] = useState<string[]>([]);
  
  // Get phase-aware colors
  const cardColor = getPhaseCardColor(currentPhase);
  const textColor = getPhaseCardTextColor(currentPhase);
  
  const currentBook = BOOK_RECOMMENDATIONS[currentBookIndex];
  const isSaved = savedBooks.includes(currentBook.id);
  
  const toggleExpanded = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setExpanded(!expanded);
  };
  
  const nextBook = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setCurrentBookIndex((currentBookIndex + 1) % BOOK_RECOMMENDATIONS.length);
  };
  
  const toggleSaveBook = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    if (isSaved) {
      setSavedBooks(savedBooks.filter(id => id !== currentBook.id));
    } else {
      setSavedBooks([...savedBooks, currentBook.id]);
    }
  };
  
  if (compact) {
    return (
      <View style={[styles.compactContainer, { backgroundColor: cardColor }]}>
        <View style={styles.compactHeader}>
          <View style={styles.compactTitleContainer}>
            <BookOpen size={16} color={Colors.light.evening.primary} />
            <Text style={[styles.compactTitle, { color: textColor }]}>Evening Read</Text>
          </View>
        </View>
        
        <View style={styles.compactContent}>
          <Text style={styles.compactBookTitle} numberOfLines={1}>
            {currentBook.title} by {currentBook.author}
          </Text>
          <Text style={styles.compactExcerpt} numberOfLines={2}>
            "{currentBook.excerpt.substring(0, 80)}..."
          </Text>
        </View>
      </View>
    );
  }
  
  return (
    <View style={[styles.container, { backgroundColor: cardColor }]}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <BookOpen size={24} color={Colors.light.evening.primary} />
          <Text style={[styles.title, { color: textColor }]}>Evening Reading</Text>
        </View>
        
        <Pressable onPress={toggleExpanded}>
          {expanded ? (
            <ChevronUp size={24} color={Colors.light.evening.primary} />
          ) : (
            <ChevronDown size={24} color={Colors.light.evening.primary} />
          )}
        </Pressable>
      </View>
      
      <View style={styles.bookContainer}>
        <View style={styles.bookInfo}>
          <Image 
            source={{ uri: currentBook.coverUrl }}
            style={styles.bookCover}
          />
          
          <View style={styles.bookDetails}>
            <Text style={[styles.bookTitle, { color: '#FFFFFF' }]}>{currentBook.title}</Text>
            <Text style={[styles.bookAuthor, { color: '#FFFFFF' }]}>by {currentBook.author}</Text>
            <View style={styles.categoryPill}>
              <Text style={styles.categoryText}>{currentBook.category}</Text>
            </View>
          </View>
        </View>
        
        {expanded && (
          <View style={styles.excerptContainer}>
            <Text style={[styles.excerptText, { color: '#FFFFFF' }]}>"{currentBook.excerpt}"</Text>
          </View>
        )}
        
        <View style={styles.actionButtons}>
          <Pressable 
            style={[styles.actionButton, isSaved && styles.savedButton]}
            onPress={toggleSaveBook}
          >
            <Heart 
              size={16} 
              color={isSaved ? 'white' : Colors.light.evening.primary}
              fill={isSaved ? 'white' : 'transparent'}
            />
            <Text 
              style={[
                styles.actionButtonText, 
                isSaved && styles.savedButtonText
              ]}
            >
              {isSaved ? 'Saved' : 'Save'}
            </Text>
          </Pressable>
          
          <Pressable 
            style={styles.actionButton}
            onPress={nextBook}
          >
            <Text style={styles.actionButtonText}>Next Recommendation</Text>
          </Pressable>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  bookContainer: {
    gap: 16,
  },
  bookInfo: {
    flexDirection: 'row',
    gap: 16,
  },
  bookCover: {
    width: 80,
    height: 120,
    borderRadius: 8,
    backgroundColor: Colors.light.border,
  },
  bookDetails: {
    flex: 1,
    justifyContent: 'center',
    gap: 4,
  },
  bookTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
  },
  bookAuthor: {
    fontSize: 14,
    color: Colors.light.subtext,
    marginBottom: 8,
  },
  categoryPill: {
    backgroundColor: `${Colors.light.evening.primary}20`,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  categoryText: {
    fontSize: 12,
    color: Colors.light.evening.primary,
    fontWeight: '500',
  },
  excerptContainer: {
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.evening.primary,
  },
  excerptText: {
    fontSize: 16,
    color: Colors.light.text,
    lineHeight: 24,
    fontStyle: 'italic',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: `${Colors.light.evening.primary}10`,
    gap: 8,
  },
  savedButton: {
    backgroundColor: Colors.light.evening.primary,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.evening.primary,
  },
  savedButtonText: {
    color: 'white',
  },
  compactContent: {
    gap: 4,
  },
  compactBookTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.text,
  },
  compactExcerpt: {
    fontSize: 12,
    color: Colors.light.subtext,
    fontStyle: 'italic',
  },
});
