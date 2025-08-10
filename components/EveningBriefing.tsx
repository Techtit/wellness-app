import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { Newspaper, ChevronRight, RefreshCw, Globe, Calendar, Bell, BookOpen, Tv } from 'lucide-react-native';
import Colors, { getPhaseCardColor, getPhaseCardTextColor } from '@/constants/colors';
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '@/store/appStore';
import { formatDate } from '@/utils/dateUtils';
import { BriefingItem, EveningNewsItem } from '@/types';

interface EveningBriefingProps {
  compact?: boolean;
}

export default function EveningBriefing({ compact = false }: EveningBriefingProps) {
  const { weatherData, eveningNewsItems, setEveningNewsItems, currentPhase } = useAppStore();
  const [loading, setLoading] = useState(false);
  
  // Get phase-aware colors
  const cardColor = getPhaseCardColor(currentPhase);
  const textColor = getPhaseCardTextColor(currentPhase);
  
  // Replace mock evening news items with real API call
  useEffect(() => {
    const fetchEveningNews = async () => {
      setLoading(true);
      try {
        const apiKey = '08b9db5c4111460191b1e12a88ff2746';
        const response = await fetch(`https://newsapi.org/v2/top-headlines?country=us&apiKey=${apiKey}`);
  
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
  
        const data = await response.json();
        const newsItems = data.articles.map((article: any, index: number) => ({
          id: `news-${index + 1}`,
          title: article.title,
          summary: article.description || 'No summary available',
          source: article.source?.name || 'Unknown Source',
          category: article.category || 'general'
        })) as EveningNewsItem[]; // Explicitly cast to EveningNewsItem[]
  
        setEveningNewsItems(newsItems);
      } catch (error) {
        console.error('Failed to fetch evening news:', error);
      } finally {
        setLoading(false);
      }
    };
  
    fetchEveningNews();
  }, []);
  
  const handleRefresh = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    // Removed reference to `generateEveningNewsItems` and ensured the API call is used
    useEffect(() => {
      const fetchEveningNews = async () => {
        try {
          const apiKey = '08b9db5c4111460191b1e12a88ff2746';
          const response = await fetch(`https://newsapi.org/v2/top-headlines?country=us&apiKey=${apiKey}`);
  
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
  
          const data = await response.json();
          const newsItems = data.articles.map((article: any, index: number) => ({
            id: `news-${index + 1}`,
            title: article.title,
            summary: article.description || 'No summary available', // Handle missing summary
            source: article.source?.name || 'Unknown Source', // Provide default value for source
            time: article.publishedAt,
            category: article.category || 'general' // Default to 'general' if category is missing
          })) as EveningNewsItem[]; // Explicitly cast to EveningNewsItem[]
  
          setEveningNewsItems(newsItems);
        } catch (error) {
          console.error('Failed to fetch evening news:', error);
        } finally {
          setLoading(false);
        }
      };
  
      fetchEveningNews();
    }, []);
  };
  
  // Get icon for item category
  const getItemIcon = (category: string) => {
    switch (category) {
      case 'technology':
        return <Globe size={16} color={Colors.light.evening.primary} />;
      case 'finance':
        return <Bell size={16} color={Colors.light.evening.primary} />;
      case 'science':
        return <BookOpen size={16} color={Colors.light.evening.primary} />;
      case 'wellness':
        return <Bell size={16} color={Colors.light.evening.primary} />;
      case 'culture':
        return <Tv size={16} color={Colors.light.evening.primary} />;
      default:
        return <Newspaper size={16} color={Colors.light.evening.primary} />;
    }
  };
  
  if (compact) {
    return (
      <View style={[styles.compactContainer, { backgroundColor: cardColor }]}>
        <View style={styles.compactHeader}>
          <View style={styles.compactTitleContainer}>
            <Newspaper size={16} color={Colors.light.evening.primary} />
            <Text style={[styles.compactTitle, { color: textColor }]}>Evening Briefing</Text>
          </View>
          
          <Pressable onPress={handleRefresh} style={styles.compactButton}>
            <RefreshCw size={16} color={Colors.light.evening.primary} />
          </Pressable>
        </View>
        
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={Colors.light.evening.primary} />
          </View>
        ) : (
          <View>
            {eveningNewsItems && eveningNewsItems.length > 0 ? (
              <View>
                <View style={styles.compactItem}>
                  {getItemIcon(eveningNewsItems[0].category)}
                  <Text style={styles.compactItemTitle} numberOfLines={1}>
                    {eveningNewsItems[0].title}
                  </Text>
                </View>
                <Text style={styles.compactMoreText}>
                  +{eveningNewsItems.length - 1} more updates
                </Text>
              </View>
            ) : (
              <Text style={styles.compactEmptyText}>No updates available</Text>
            )}
          </View>
        )}
      </View>
    );
  }
  
  return (
    <View style={[styles.container, { backgroundColor: cardColor }]}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Newspaper size={24} color={Colors.light.evening.primary} />
          <Text style={[styles.title, { color: textColor }]}>Evening Briefing</Text>
        </View>
        <Text style={styles.subtitle}>{formatDate(new Date())}</Text>
      </View>
      
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.light.evening.primary} />
          <Text style={styles.loadingText}>Gathering your evening updates...</Text>
        </View>
      ) : (
        <>
          <ScrollView style={styles.briefingList} showsVerticalScrollIndicator={false}>
            {eveningNewsItems && eveningNewsItems.map((item) => (
              <View key={item.id} style={styles.briefingItem}>
                <View style={styles.itemHeader}>
                  {getItemIcon(item.category)}
                  <Text style={[styles.itemTitle, { color: '#FFFFFF' }]}>{item.title}</Text>
                </View>
                <Text style={[styles.itemSummary, { color: '#FFFFFF' }]}>{item.summary}</Text>
                <View style={styles.itemFooter}>
                  <Text style={[styles.itemSource, { color: '#FFFFFF' }]}>Source: {item.source}</Text>
                  <Text style={[styles.itemCategory, { color: getCategoryColor(item.category) }]}>
                    {item.category.charAt(0).toUpperCase() + item.category.slice(1)}
                  </Text>
                </View>
              </View>
            ))}
          </ScrollView>
          
          <Pressable style={styles.refreshButton} onPress={handleRefresh}>
            <RefreshCw size={20} color={Colors.light.evening.primary} />
            <Text style={styles.refreshButtonText}>Refresh Briefing</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

// Get color based on news category
const getCategoryColor = (category: string): string => {
  switch (category) {
    case 'technology':
      return '#5B8AF9';
    case 'finance':
      return '#4CD964';
    case 'science':
      return '#7FDBDA';
    case 'wellness':
      return '#B39CD0';
    case 'culture':
      return '#FF9D7D';
    default:
      return Colors.light.evening.primary;
  }
};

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
    color: Colors.light.subtext,
  },
  briefingList: {
    maxHeight: 300,
  },
  briefingItem: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
    marginLeft: 8,
    flex: 1,
  },
  itemSummary: {
    fontSize: 14,
    color: Colors.light.text,
    lineHeight: 20,
    marginBottom: 8,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  itemSource: {
    fontSize: 12,
    color: Colors.light.subtext,
  },
  itemCategory: {
    fontSize: 12,
    fontWeight: '500',
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    marginTop: 8,
    gap: 8,
  },
  refreshButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.light.evening.primary,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  loadingText: {
    fontSize: 14,
    color: Colors.light.subtext,
    marginTop: 8,
  },
  compactButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.background,
  },
  compactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  compactItemTitle: {
    fontSize: 14,
    color: Colors.light.text,
    marginLeft: 8,
    flex: 1,
  },
  compactMoreText: {
    fontSize: 12,
    color: Colors.light.subtext,
  },
  compactEmptyText: {
    fontSize: 14,
    color: Colors.light.subtext,
    fontStyle: 'italic',
  },
});
