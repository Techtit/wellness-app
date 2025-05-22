import React from 'react';
import { View, Text, StyleSheet, Pressable, Share, Platform } from 'react-native';
import { RefreshCw, Share2 } from 'lucide-react-native';
import Colors from '@/constants/colors';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '@/store/appStore';

interface DailyQuoteProps {
  quote: string;
  author: string;
  category?: string;
  onRefresh?: () => void;
  compact?: boolean;
}

export default function DailyQuote({ 
  quote, 
  author, 
  category = 'general',
  onRefresh,
  compact = false
}: DailyQuoteProps) {
  const { currentPhase } = useAppStore();
  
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
  
  // Get title based on category/phase
  const getTitle = () => {
    switch (currentPhase) {
      case 'morning':
        return "Morning Inspiration";
      case 'work':
        return "Work Wisdom";
      case 'evening':
        return "Evening Reflection";
      case 'noon':
        return "Leisure Insight";
      default:
        return "Daily Quote";
    }
  };
  
  const handleRefresh = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    if (onRefresh) {
      onRefresh();
    }
  };
  
  const handleShare = async () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    try {
      await Share.share({
        message: `"${quote}" - ${author}`,
        title: "Sharing a quote that inspired me"
      });
    } catch (error) {
      console.error("Error sharing quote:", error);
    }
  };
  
  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <View style={styles.compactHeader}>
          <Text style={styles.compactTitle}>{getTitle()}</Text>
          <Pressable onPress={handleRefresh}>
            <RefreshCw size={16} color={getPhaseColor()} />
          </Pressable>
        </View>
        <Text style={styles.compactQuote}>"{quote}"</Text>
        <Text style={styles.compactAuthor}>— {author}</Text>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{getTitle()}</Text>
        <View style={styles.actions}>
          <Pressable onPress={handleShare} style={styles.actionButton}>
            <Share2 size={20} color={getPhaseColor()} />
          </Pressable>
          <Pressable onPress={handleRefresh} style={styles.actionButton}>
            <RefreshCw size={20} color={getPhaseColor()} />
          </Pressable>
        </View>
      </View>
      
      <View 
        style={[
          styles.quoteContainer,
          { borderColor: getPhaseColor() }
        ]}
      >
        <Text style={styles.quoteText}>"{quote}"</Text>
        <Text style={styles.authorText}>— {author}</Text>
      </View>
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
    marginBottom: 12,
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
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.light.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quoteContainer: {
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
  },
  quoteText: {
    fontSize: 18,
    fontWeight: '500',
    color: Colors.light.text,
    lineHeight: 26,
    fontStyle: 'italic',
    marginBottom: 12,
  },
  authorText: {
    fontSize: 16,
    color: Colors.light.subtext,
    textAlign: 'right',
  },
  compactContainer: {
    backgroundColor: Colors.light.card,
    borderRadius: 12,
    padding: 12,
  },
  compactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  compactTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.light.text,
  },
  compactQuote: {
    fontSize: 14,
    color: Colors.light.text,
    fontStyle: 'italic',
    marginBottom: 4,
  },
  compactAuthor: {
    fontSize: 12,
    color: Colors.light.subtext,
    textAlign: 'right',
  },
});
