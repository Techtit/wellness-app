import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { Newspaper, ChevronRight, RefreshCw, Globe, Calendar, Bell } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '@/store/appStore';
import { formatDate } from '@/utils/dateUtils';

interface BriefingItem {
  id: string;
  type: 'news' | 'calendar' | 'notification' | 'weather';
  title: string;
  summary: string;
  time?: string;
  source?: string;
}

interface MorningBriefingProps {
  compact?: boolean;
}

export default function MorningBriefing({ compact = false }: MorningBriefingProps) {
  const { weatherData, briefingItems, setBriefingItems } = useAppStore();
  const [loading, setLoading] = useState(false);
  
  // Generate mock briefing items
  const generateBriefingItems = () => {
    setLoading(true);

    const timeoutId = setTimeout(() => {
      console.warn('generateBriefingItems timed out');
      setLoading(false);
    }, 5000); // 5-second timeout

    // Simulate API call delay
    setTimeout(() => {
      if (weatherData) {
        const items: BriefingItem[] = [
          {
            id: 'calendar-1',
            type: 'calendar',
            title: 'Team Meeting',
            summary: 'Weekly sync with the product team',
            time: '10:00 AM',
            source: 'Calendar'
          }
        ];
        setBriefingItems(items); // Directly set new items
      }
      clearTimeout(timeoutId); // Clear timeout if task completes
      setLoading(false);
    }, 1500);
  };
  
  // Generate initial briefing if none exists
  useEffect(() => {
    if (!briefingItems || briefingItems.length === 0) {
      generateBriefingItems();
    }
  }, [briefingItems]);
  
  const handleRefresh = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    generateBriefingItems();
  };
  
  // Get icon for item type
  const getItemIcon = (type: string) => {
    switch (type) {
      case 'news':
        return <Newspaper size={16} color={Colors.light.primary} />;
      case 'calendar':
        return <Calendar size={16} color={Colors.light.primary} />;
      case 'notification':
        return <Bell size={16} color={Colors.light.primary} />;
      case 'weather':
        return <Globe size={16} color={Colors.light.primary} />;
      default:
        return <Newspaper size={16} color={Colors.light.primary} />;
    }
  };
  
  // Replace mock news headlines with real API call
  useEffect(() => {
    const fetchNews = async () => {
      setLoading(true);
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10-second timeout

      try {
        const apiKey = '08b9db5c4111460191b1e12a88ff2746';
        const response = await fetch(`https://newsapi.org/v2/top-headlines?country=us&apiKey=${apiKey}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        const newsItems: BriefingItem[] = data.articles.map((article: any, index: number) => ({
          id: `news-${index + 1}`,
          type: 'news',
          title: article.title || 'No title available',
          summary: article.description || 'No summary available',
          source: article.source?.name || 'Unknown source',
          time: article.publishedAt || 'Unknown time'
        }));

        setBriefingItems(newsItems);
      } catch (error) {
        console.error('Failed to fetch news:', error);
        setBriefingItems([{
          id: 'error-1',
          type: 'notification',
          title: 'Error fetching news',
          summary: 'Please check your internet connection or try again later.',
          time: new Date().toISOString(),
          source: 'System'
        }]);
      } finally {
        clearTimeout(timeoutId);
        setLoading(false);
      }
    };

    fetchNews();
  }, []);
  
  // Fallback UI for empty or error state
  const renderFallbackUI = () => (
    <View style={styles.fallbackContainer}>
      <Text style={styles.fallbackText}>No updates available at the moment.</Text>
      <Text style={styles.fallbackSubText}>Please refresh or check back later.</Text>
    </View>
  );
  
  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <View style={styles.compactHeader}>
          <View style={styles.compactTitleContainer}>
            <Newspaper size={16} color={Colors.light.primary} />
            <Text style={styles.compactTitle}>Morning Briefing</Text>
          </View>
          
          <Pressable onPress={handleRefresh} style={styles.compactButton}>
            <RefreshCw size={16} color={Colors.light.primary} />
          </Pressable>
        </View>
        
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={Colors.light.primary} />
          </View>
        ) : (
          <View>
            {briefingItems && briefingItems.length > 0 ? (
              <View>
                <View style={styles.compactItem}>
                  {getItemIcon(briefingItems[0].type)}
                  <Text style={styles.compactItemTitle} numberOfLines={1}>
                    {briefingItems[0].title}
                  </Text>
                </View>
                <Text style={styles.compactMoreText}>
                  +{briefingItems.length - 1} more updates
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
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Newspaper size={24} color={Colors.light.primary} />
          <Text style={styles.title}>Morning Briefing</Text>
        </View>
        <Text style={styles.subtitle}>{formatDate(new Date())}</Text>
      </View>
      
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.light.primary} />
          <Text style={styles.loadingText}>Gathering your updates...</Text>
        </View>
      ) : (
        briefingItems && briefingItems.length > 0 ? (
          <ScrollView style={styles.briefingList} showsVerticalScrollIndicator={false}>
            {briefingItems.map((item) => (
              <View key={item.id} style={styles.briefingItem}>
                <View style={styles.itemHeader}>
                  {getItemIcon(item.type)}
                  <Text style={styles.itemTitle}>{item.title}</Text>
                </View>
                <Text style={styles.itemSummary}>{item.summary}</Text>
                <View style={styles.itemFooter}>
                  {item.time && (
                    <Text style={styles.itemTime}>{item.time}</Text>
                  )}
                  {item.source && (
                    <Text style={styles.itemSource}>Source: {item.source}</Text>
                  )}
                </View>
              </View>
            ))}
          </ScrollView>
        ) : (
          renderFallbackUI()
        )
      )}

      <Pressable style={styles.refreshButton} onPress={handleRefresh}>
        <RefreshCw size={20} color={Colors.light.primary} />
        <Text style={styles.refreshButtonText}>Refresh Briefing</Text>
      </Pressable>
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
    backgroundColor: Colors.light.card,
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
    color: Colors.light.text,
    marginLeft: 8,
  },
  compactTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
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
  itemTime: {
    fontSize: 12,
    color: Colors.light.primary,
    fontWeight: '500',
  },
  itemSource: {
    fontSize: 12,
    color: Colors.light.subtext,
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
    color: Colors.light.primary,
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
  fallbackContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  fallbackText: {
    fontSize: 16,
    color: Colors.light.text,
    fontWeight: '500',
  },
  fallbackSubText: {
    fontSize: 14,
    color: Colors.light.subtext,
    marginTop: 4,
    textAlign: 'center',
  },
});
