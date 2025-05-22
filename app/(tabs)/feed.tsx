import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Lightbulb, RefreshCw, Filter, Clock, Bookmark, BookmarkCheck, Moon, Sun, Briefcase, Sunset } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import InsightCard from '@/components/InsightCard';
import { generateInsight } from '@/utils/aiUtils';
import { AIInsight } from '@/types';
import TimeBasedBackground from '@/components/TimeBasedBackground';
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

// Work-specific insights
const WORK_INSIGHTS = [
  {
    title: "Deep Work Technique",
    description: "Try the Pomodoro technique: 25 minutes of focused work followed by a 5-minute break.",
    category: "productivity"
  },
  {
    title: "Meeting Efficiency",
    description: "For more productive meetings, always have a clear agenda and end with action items.",
    category: "meetings"
  },
  {
    title: "Email Management",
    description: "Process emails in batches 2-3 times per day instead of constantly checking your inbox.",
    category: "focus"
  },
  {
    title: "Task Prioritization",
    description: "Use the Eisenhower Matrix to categorize tasks by urgency and importance.",
    category: "planning"
  },
  {
    title: "Decision Fatigue",
    description: "Make important decisions early in the day when your mental energy is highest.",
    category: "wellness"
  },
  {
    title: "Workspace Optimization",
    description: "A clutter-free workspace can increase productivity by up to 15%.",
    category: "environment"
  },
  {
    title: "Strategic Breaks",
    description: "Short breaks improve focus. Try the 52/17 rule: 52 minutes of work, 17 minutes of rest.",
    category: "wellness"
  },
  {
    title: "Meeting-Free Blocks",
    description: "Block out 2-3 hours of uninterrupted time each day for deep work on important tasks.",
    category: "planning"
  },
  {
    title: "Single-Tasking",
    description: "Focus on one task at a time. Multitasking can reduce productivity by up to 40%.",
    category: "focus"
  },
  {
    title: "Two-Minute Rule",
    description: "If a task takes less than two minutes, do it immediately rather than scheduling it for later.",
    category: "productivity"
  }
];

// Morning-specific insights
const MORNING_INSIGHTS = [
  {
    title: "Morning Hydration",
    description: "Drinking water first thing in the morning boosts your metabolism and helps rehydrate your body.",
    category: "wellness"
  },
  {
    title: "Sunlight Exposure",
    description: "Getting 10-15 minutes of morning sunlight helps regulate your circadian rhythm for better sleep.",
    category: "wellness"
  },
  {
    title: "Protein-Rich Breakfast",
    description: "A breakfast with protein helps stabilize blood sugar and provides sustained energy throughout the morning.",
    category: "nutrition"
  },
  {
    title: "Morning Movement",
    description: "Even 5 minutes of stretching or light exercise can boost your energy and mood for the day ahead.",
    category: "fitness"
  },
  {
    title: "Mindful Planning",
    description: "Spending 5 minutes planning your day's top priorities can increase your productivity by 25%.",
    category: "productivity"
  }
];

// Evening-specific insights
const EVENING_INSIGHTS = [
  {
    title: "Digital Sunset",
    description: "Turn off screens 1-2 hours before bed to improve sleep quality and reduce sleep latency.",
    category: "wellness"
  },
  {
    title: "Evening Reflection",
    description: "Reflecting on three good things that happened today can improve mood and sleep quality.",
    category: "mindfulness"
  },
  {
    title: "Tomorrow Prep",
    description: "Preparing for tomorrow (clothes, lunch, to-do list) reduces morning stress and improves sleep.",
    category: "planning"
  },
  {
    title: "Relaxation Ritual",
    description: "A consistent bedtime ritual signals to your brain that it's time to wind down and prepare for sleep.",
    category: "wellness"
  },
  {
    title: "Gratitude Practice",
    description: "Writing down three things you're grateful for can increase happiness and improve sleep quality.",
    category: "mindfulness"
  }
];

// Night-specific insights
const NIGHT_INSIGHTS = [
  {
    title: "Sleep Environment",
    description: "Keep your bedroom cool (65-68°F), dark, and quiet for optimal sleep quality.",
    category: "sleep"
  },
  {
    title: "Bedtime Routine",
    description: "A consistent pre-sleep routine signals to your brain that it's time to wind down.",
    category: "sleep"
  },
  {
    title: "Digital Detox",
    description: "Blue light from screens suppresses melatonin. Try reading a physical book instead.",
    category: "wellness"
  },
  {
    title: "Sleep Breathing",
    description: "The 4-7-8 breathing technique can help calm your nervous system before sleep.",
    category: "relaxation"
  },
  {
    title: "Night Journaling",
    description: "Writing down thoughts before bed can prevent racing mind and improve sleep quality.",
    category: "mindfulness"
  },
  {
    title: "Sleep-Friendly Foods",
    description: "Tart cherries, kiwi, and almonds contain natural compounds that may improve sleep.",
    category: "nutrition"
  },
  {
    title: "Worry Time",
    description: "Schedule 'worry time' earlier in the evening to process concerns before bedtime.",
    category: "mindfulness"
  },
  {
    title: "Night Stretching",
    description: "Gentle stretching before bed can release physical tension and prepare your body for rest.",
    category: "relaxation"
  }
];

// Noon/Weekend-specific insights
const NOON_INSIGHTS = [
  {
    title: "Leisure Planning",
    description: "Planning leisure activities in advance increases their enjoyment and makes weekends feel longer.",
    category: "leisure"
  },
  {
    title: "Novel Experiences",
    description: "Trying new activities creates more memorable weekends that feel longer and more fulfilling.",
    category: "leisure"
  },
  {
    title: "Social Connection",
    description: "Spending time with loved ones is one of the strongest predictors of happiness and wellbeing.",
    category: "social"
  },
  {
    title: "Nature Immersion",
    description: "Spending time in nature reduces stress hormones and improves mood and cognitive function.",
    category: "wellness"
  },
  {
    title: "Digital Detox",
    description: "Taking breaks from technology improves attention, reduces stress, and enhances real-world connections.",
    category: "wellness"
  }
];

export default function FeedScreen() {
  const { insights, addInsight, weatherData, currentPhase, savedReadings, saveReading, unsaveReading } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<string | null>(null);
  const [savedOnly, setSavedOnly] = useState(false);
  const [phaseInsights, setPhaseInsights] = useState<any[]>([]);
  
  // Get phase-specific color
  const getPhaseColor = () => {
    switch (currentPhase) {
      case 'morning':
        return Colors.light.morning.primary;
      case 'work':
        return Colors.light.work.primary;
      case 'evening':
        return Colors.light.evening.primary;
      case 'night':
        return Colors.light.night.primary;
      case 'noon':
        return Colors.light.noon.primary;
      default:
        return Colors.light.primary;
    }
  };
  
  // Load phase-specific insights
  useEffect(() => {
    let insightsForPhase: any[] = [];
    
    switch (currentPhase) {
      case 'morning':
        insightsForPhase = MORNING_INSIGHTS;
        break;
      case 'work':
        insightsForPhase = WORK_INSIGHTS;
        break;
      case 'evening':
        insightsForPhase = EVENING_INSIGHTS;
        break;
      case 'night':
        insightsForPhase = NIGHT_INSIGHTS;
        break;
      case 'noon':
        insightsForPhase = NOON_INSIGHTS;
        break;
    }
    
    // Add IDs to insights
    const insightsWithIds = insightsForPhase.map(insight => ({
      ...insight,
      id: Math.random().toString(36).substring(2, 9)
    }));
    
    setPhaseInsights(insightsWithIds);
  }, [currentPhase]);
  
  const handleGenerateInsight = async () => {
    setLoading(true);
    
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    try {
      const types: Array<'affirmation' | 'tip' | 'quote' | 'weather' | 'focus'> = [
        'affirmation', 'tip', 'quote', 'weather', 'focus'
      ];
      const randomType = types[Math.floor(Math.random() * types.length)];
      
      const newInsight = generateInsight(randomType, weatherData, currentPhase);
      addInsight(newInsight);
      
      setTimeout(() => {
        setLoading(false);
      }, 800);
    } catch (error) {
      console.error('Error generating insight:', error);
      setLoading(false);
    }
  };
  
  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    
    // Generate a new insight
    const types: Array<'affirmation' | 'tip' | 'quote' | 'weather' | 'focus'> = [
      'affirmation', 'tip', 'quote', 'weather', 'focus'
    ];
    const randomType = types[Math.floor(Math.random() * types.length)];
    
    const newInsight = generateInsight(randomType, weatherData, currentPhase);
    addInsight(newInsight);
    
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, [weatherData, currentPhase]);
  
  const toggleFilter = (category: string) => {
    if (filter === category) {
      setFilter(null);
    } else {
      setFilter(category);
      
      if (Platform.OS !== 'web') {
        Haptics.selectionAsync();
      }
    }
  };
  
  const toggleSavedOnly = () => {
    setSavedOnly(!savedOnly);
    
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync();
    }
  };
  
  const handleSaveInsight = (id: string) => {
    if (savedReadings.includes(id)) {
      unsaveReading(id);
    } else {
      saveReading(id);
      
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    }
  };
  
  // Filter insights based on selected filter
  const filteredInsights = insights
    .filter(insight => !filter || insight.type === filter)
    .filter(insight => !savedOnly || savedReadings.includes(insight.id));
  
  // Filter phase insights based on selected filter and saved status
  const filteredPhaseInsights = phaseInsights
    .filter(insight => !filter || insight.category === filter)
    .filter(insight => !savedOnly || savedReadings.includes(insight.id));
  
  // Get available filters based on current phase
  const getAvailableFilters = () => {
    switch (currentPhase) {
      case 'morning':
        return [
          { name: 'wellness', label: 'Wellness' },
          { name: 'nutrition', label: 'Nutrition' },
          { name: 'productivity', label: 'Productivity' },
          { name: 'fitness', label: 'Fitness' }
        ];
      case 'work':
        return [
          { name: 'productivity', label: 'Productivity' },
          { name: 'focus', label: 'Focus' },
          { name: 'meetings', label: 'Meetings' },
          { name: 'planning', label: 'Planning' },
          { name: 'wellness', label: 'Wellness' }
        ];
      case 'evening':
        return [
          { name: 'wellness', label: 'Wellness' },
          { name: 'mindfulness', label: 'Mindfulness' },
          { name: 'planning', label: 'Planning' }
        ];
      case 'night':
        return [
          { name: 'sleep', label: 'Sleep' },
          { name: 'relaxation', label: 'Relaxation' },
          { name: 'mindfulness', label: 'Mindfulness' },
          { name: 'nutrition', label: 'Nutrition' }
        ];
      case 'noon':
        return [
          { name: 'leisure', label: 'Leisure' },
          { name: 'social', label: 'Social' },
          { name: 'wellness', label: 'Wellness' }
        ];
      default:
        return [];
    }
  };
  
  // Get phase-specific title
  const getPhaseTitle = () => {
    switch (currentPhase) {
      case 'morning':
        return 'Morning Insights';
      case 'work':
        return 'Work Productivity';
      case 'evening':
        return 'Evening Reflections';
      case 'night':
        return 'Night Wisdom';
      case 'noon':
        return 'Weekend Inspiration';
      default:
        return 'Daily Insights';
    }
  };
  
  // Get phase-specific subtitle
  const getPhaseSubtitle = () => {
    switch (currentPhase) {
      case 'morning':
        return 'Start your day with clarity and purpose';
      case 'work':
        return 'Boost your productivity and focus';
      case 'evening':
        return 'Wind down and prepare for restful sleep';
      case 'night':
        return 'Optimize your sleep and nighttime routine';
      case 'noon':
        return 'Make the most of your leisure time';
      default:
        return 'Personalized insights for your day';
    }
  };
  
  // Get phase icon
  const getPhaseIcon = () => {
    switch (currentPhase) {
      case 'morning':
        return <Sun size={24} color={getPhaseColor()} />;
      case 'work':
        return <Briefcase size={24} color={getPhaseColor()} />;
      case 'evening':
        return <Sunset size={24} color={getPhaseColor()} />;
      case 'night':
        return <Moon size={24} color={getPhaseColor()} />;
      case 'noon':
        return <Sun size={24} color={getPhaseColor()} />;
      default:
        return <Lightbulb size={24} color={getPhaseColor()} />;
    }
  };
  
  return (
    <TimeBasedBackground>
      <StatusBar style="auto" />
      
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          {getPhaseIcon()}
          <Text style={[styles.title, { color: getPhaseColor() }]}>{getPhaseTitle()}</Text>
        </View>
        <Text style={styles.subtitle}>{getPhaseSubtitle()}</Text>
      </View>
      
      <View style={styles.filterContainer}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          {getAvailableFilters().map((filterItem) => (
            <TouchableOpacity
              key={filterItem.name}
              style={[
                styles.filterButton,
                filter === filterItem.name && { backgroundColor: `${getPhaseColor()}20`, borderColor: getPhaseColor() }
              ]}
              onPress={() => toggleFilter(filterItem.name)}
            >
              <Text 
                style={[
                  styles.filterText,
                  filter === filterItem.name && { color: getPhaseColor() }
                ]}
              >
                {filterItem.label}
              </Text>
            </TouchableOpacity>
          ))}
          
          <TouchableOpacity
            style={[
              styles.filterButton,
              savedOnly && { backgroundColor: `${getPhaseColor()}20`, borderColor: getPhaseColor() }
            ]}
            onPress={toggleSavedOnly}
          >
            {savedOnly ? (
              <BookmarkCheck size={16} color={getPhaseColor()} style={styles.filterIcon} />
            ) : (
              <Bookmark size={16} color={Colors.light.text} style={styles.filterIcon} />
            )}
            <Text 
              style={[
                styles.filterText,
                savedOnly && { color: getPhaseColor() }
              ]}
            >
              Saved
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
      
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={getPhaseColor()}
            colors={[getPhaseColor()]}
          />
        }
      >
        {/* AI-generated insights */}
        {filteredInsights.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>AI Insights</Text>
              <Clock size={16} color={Colors.light.subtext} />
            </View>
            
            {filteredInsights.map(insight => (
              <View key={insight.id} style={styles.insightWrapper}>
                <InsightCard insight={insight} />
                <TouchableOpacity 
                  style={styles.saveButton}
                  onPress={() => handleSaveInsight(insight.id)}
                >
                  {savedReadings.includes(insight.id) ? (
                    <BookmarkCheck size={20} color={getPhaseColor()} />
                  ) : (
                    <Bookmark size={20} color={Colors.light.subtext} />
                  )}
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
        
        {/* Phase-specific insights */}
        {filteredPhaseInsights.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Expert Tips</Text>
              <Lightbulb size={16} color={Colors.light.subtext} />
            </View>
            
            {filteredPhaseInsights.map(insight => (
              <View key={insight.id} style={styles.phaseInsightCard}>
                <View style={styles.phaseInsightHeader}>
                  <Text style={styles.phaseInsightTitle}>{insight.title}</Text>
                  <TouchableOpacity onPress={() => handleSaveInsight(insight.id)}>
                    {savedReadings.includes(insight.id) ? (
                      <BookmarkCheck size={20} color={getPhaseColor()} />
                    ) : (
                      <Bookmark size={20} color={Colors.light.subtext} />
                    )}
                  </TouchableOpacity>
                </View>
                <Text style={styles.phaseInsightDescription}>{insight.description}</Text>
                <View style={styles.phaseInsightFooter}>
                  <View 
                    style={[
                      styles.phaseInsightCategory,
                      { backgroundColor: `${getPhaseColor()}15` }
                    ]}
                  >
                    <Text 
                      style={[
                        styles.phaseInsightCategoryText,
                        { color: getPhaseColor() }
                      ]}
                    >
                      {insight.category}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
        
        {/* Empty state */}
        {filteredInsights.length === 0 && filteredPhaseInsights.length === 0 && (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No insights match your filters</Text>
            <TouchableOpacity 
              style={[styles.clearFilterButton, { borderColor: getPhaseColor() }]}
              onPress={() => {
                setFilter(null);
                setSavedOnly(false);
              }}
            >
              <Text style={[styles.clearFilterText, { color: getPhaseColor() }]}>Clear Filters</Text>
            </TouchableOpacity>
          </View>
        )}
        
        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={[styles.generateButton, { borderColor: getPhaseColor() }]}
            onPress={handleGenerateInsight}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={getPhaseColor()} />
            ) : (
              <View style={styles.generateButtonContent}>
                <RefreshCw size={16} color={getPhaseColor()} />
                <Text style={[styles.generateButtonText, { color: getPhaseColor() }]}>
                  Generate New Insight
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </TimeBasedBackground>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 16,
    color: Colors.light.subtext,
  },
  filterContainer: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  filterScroll: {
    paddingRight: 20,
    gap: 8,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.card,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.text,
  },
  filterIcon: {
    marginRight: 4,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
  },
  insightWrapper: {
    position: 'relative',
    marginBottom: 12,
  },
  saveButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.light.card,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  phaseInsightCard: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  phaseInsightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  phaseInsightTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
    flex: 1,
  },
  phaseInsightDescription: {
    fontSize: 16,
    lineHeight: 24,
    color: Colors.light.text,
    marginBottom: 12,
  },
  phaseInsightFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  phaseInsightCategory: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  phaseInsightCategoryText: {
    fontSize: 12,
    fontWeight: '500',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: Colors.light.subtext,
    marginBottom: 16,
  },
  clearFilterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  clearFilterText: {
    fontSize: 14,
    fontWeight: '500',
  },
  buttonContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  generateButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    borderWidth: 1,
    minWidth: 200,
    alignItems: 'center',
  },
  generateButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  generateButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
