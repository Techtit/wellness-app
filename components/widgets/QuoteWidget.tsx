import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Quote, RefreshCw, Heart } from 'lucide-react-native';
import { useAppStore } from '@/store/appStore';
import Colors from '@/constants/colors';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle, withTiming, withSequence } from 'react-native-reanimated';
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

interface QuoteWidgetProps {
  compact?: boolean;
}

export default function QuoteWidget({ compact = false }: QuoteWidgetProps) {
  const { dailyQuote } = useAppStore();
  const [liked, setLiked] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  
  // Sample quotes if no daily quote is available
  const sampleQuotes = [
    {
      text: "The only way to do great work is to love what you do.",
      author: "Steve Jobs",
      category: "inspiration"
    },
    {
      text: "Life is what happens when you're busy making other plans.",
      author: "John Lennon",
      category: "life"
    },
    {
      text: "The future belongs to those who believe in the beauty of their dreams.",
      author: "Eleanor Roosevelt",
      category: "dreams"
    },
    {
      text: "Happiness is not something ready-made. It comes from your own actions.",
      author: "Dalai Lama",
      category: "happiness"
    }
  ];
  
  const quote = dailyQuote || sampleQuotes[Math.floor(Math.random() * sampleQuotes.length)];
  
  const handleRefresh = () => {
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };
  
  const refreshIconStyle = useAnimatedStyle(() => {
    if (Platform.OS === 'web') {
      return {};
    }
    
    return {
      transform: [
        { 
          rotate: refreshing 
            ? withSequence(
                withTiming('0deg', { duration: 0 }),
                withTiming('360deg', { duration: 1000 })
              )
            : withTiming('0deg', { duration: 0 })
        }
      ]
    };
  });
  
  const heartIconStyle = useAnimatedStyle(() => {
    if (Platform.OS === 'web') {
      return {};
    }
    
    return {
      transform: [
        { 
          scale: liked 
            ? withSequence(
                withTiming(1.3, { duration: 150 }),
                withTiming(1, { duration: 150 })
              )
            : withTiming(1, { duration: 300 })
        }
      ]
    };
  });
  
  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <LinearGradient
          colors={['#00CEC9', '#00B5B1']}
          style={styles.compactGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.compactHeader}>
            <Quote size={16} color="white" />
            <Text style={styles.compactTitle}>Daily Quote</Text>
          </View>
          
          <Text style={styles.compactQuoteText} numberOfLines={3}>
            "{quote.text}"
          </Text>
          
          <Text style={styles.compactAuthor}>— {quote.author}</Text>
        </LinearGradient>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Quote size={18} color={Colors.light.primary} />
          <Text style={styles.title}>Daily Quote</Text>
        </View>
        <View style={styles.actions}>
          <Pressable 
            onPress={() => {
              // Provide haptic feedback
              if (Platform.OS !== 'web') {
                if (!liked) {
                  // Liking the quote
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                } else {
                  // Unliking the quote
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }
              }
              setLiked(!liked);
            }}
            style={styles.actionButton}
            hitSlop={8}
          >
            {Platform.OS !== 'web' ? (
              <Animated.View style={heartIconStyle}>
                <Heart 
                  size={18} 
                  color={liked ? '#E74C3C' : Colors.light.subtext} 
                  fill={liked ? '#E74C3C' : 'transparent'} 
                />
              </Animated.View>
            ) : (
              <Heart 
                size={18} 
                color={liked ? '#E74C3C' : Colors.light.subtext} 
                fill={liked ? '#E74C3C' : 'transparent'} 
              />
            )}
          </Pressable>
          
          <Pressable 
            onPress={handleRefresh}
            style={styles.actionButton}
            hitSlop={8}
          >
            {Platform.OS !== 'web' ? (
              <Animated.View style={refreshIconStyle}>
                <RefreshCw size={18} color={Colors.light.subtext} />
              </Animated.View>
            ) : (
              <RefreshCw size={18} color={Colors.light.subtext} />
            )}
          </Pressable>
        </View>
      </View>
      
      <View style={styles.quoteContainer}>
        <Text style={styles.quoteText}>
          "{quote.text}"
        </Text>
        
        <View style={styles.quoteFooter}>
          <Text style={styles.author}>— {quote.author}</Text>
          
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{quote.category}</Text>
          </View>
        </View>
      </View>
      
      <Pressable style={styles.shareButton}>
        <Text style={styles.shareButtonText}>Share Quote</Text>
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
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.light.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quoteContainer: {
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 3,
    borderLeftColor: Colors.light.primary,
  },
  quoteText: {
    fontSize: 16,
    fontStyle: 'italic',
    lineHeight: 24,
    color: Colors.light.text,
    marginBottom: 16,
  },
  quoteFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  author: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.text,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 206, 201, 0.1)',
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '500',
    color: '#00CEC9',
  },
  shareButton: {
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  shareButtonText: {
    color: Colors.light.primary,
    fontWeight: '600',
    fontSize: 14,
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
    color: 'white',
  },
  compactQuoteText: {
    fontSize: 12,
    fontStyle: 'italic',
    lineHeight: 16,
    color: 'white',
    marginBottom: 8,
    flex: 1,
  },
  compactAuthor: {
    fontSize: 10,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.8)',
    alignSelf: 'flex-end',
  },
});
