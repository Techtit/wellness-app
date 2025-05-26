import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { CheckCircle2, Circle, TrendingUp } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

// Mock habits data - in a real app, this would come from the app store
const HABITS = [
  {
    id: '1',
    title: 'Meditation',
    streak: 5,
    completed: false,
    category: 'wellness',
  },
  {
    id: '2',
    title: 'Read 20 pages',
    streak: 3,
    completed: false,
    category: 'learning',
  },
  {
    id: '3',
    title: 'Exercise',
    streak: 7,
    completed: false,
    category: 'fitness',
  },
  {
    id: '4',
    title: 'Gratitude journal',
    streak: 12,
    completed: false,
    category: 'wellness',
  },
];

interface HabitTrackerWidgetProps {
  compact?: boolean;
}

export default function HabitTrackerWidget({ compact = false }: HabitTrackerWidgetProps) {
  const [habits, setHabits] = useState(HABITS);
  
  // Get top habits
  const topHabits = habits
    .sort((a, b) => b.streak - a.streak)
    .slice(0, compact ? 2 : 4);
  
  const toggleHabitCompletion = (id: string) => {
    const habit = habits.find(h => h.id === id);
    
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      if (habit && !habit.completed) {
        // Habit being completed
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } else {
        // Habit being unchecked
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    }
    
    setHabits(prev => 
      prev.map(habit => 
        habit.id === id 
          ? { 
              ...habit, 
              completed: !habit.completed,
              streak: habit.completed ? habit.streak - 1 : habit.streak + 1
            } 
          : habit
      )
    );
  };
  
  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <LinearGradient
          colors={['#6C5CE7', '#5D4FD6']}
          style={styles.compactGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.compactHeader}>
            <TrendingUp size={16} color="white" />
            <Text style={styles.compactTitle}>Habits</Text>
          </View>
          
          {topHabits.length > 0 ? (
            <View style={styles.compactHabitList}>
              {topHabits.map((habit) => (
                <View key={habit.id} style={styles.compactHabit}>
                  <Pressable
                    onPress={() => toggleHabitCompletion(habit.id)}
                    hitSlop={8}
                  >
                    {habit.completed ? (
                      <CheckCircle2 size={14} color="white" />
                    ) : (
                      <Circle size={14} color="white" />
                    )}
                  </Pressable>
                  <Text 
                    style={styles.compactHabitText}
                    numberOfLines={1}
                  >
                    {habit.title}
                  </Text>
                  <View style={styles.compactStreak}>
                    <Text style={styles.compactStreakText}>{habit.streak}d</Text>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.compactEmptyText}>No habits tracked yet</Text>
          )}
        </LinearGradient>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <TrendingUp size={18} color={Colors.light.primary} />
          <Text style={styles.title}>Habit Tracker</Text>
        </View>
        <Text style={styles.subtitle}>
          {habits.filter(h => h.completed).length}/{habits.length} today
        </Text>
      </View>
      
      {topHabits.length > 0 ? (
        <View style={styles.habitGrid}>
          {topHabits.map((habit) => (
            <Pressable 
              key={habit.id} 
              style={[
                styles.habitCard,
                habit.completed && styles.completedHabitCard
              ]}
              onPress={() => toggleHabitCompletion(habit.id)}
            >
              <View style={styles.habitHeader}>
                <Text 
                  style={[
                    styles.habitTitle,
                    habit.completed && styles.completedHabitTitle
                  ]}
                  numberOfLines={1}
                >
                  {habit.title}
                </Text>
                {habit.completed ? (
                  <CheckCircle2 size={18} color={Colors.light.primary} />
                ) : (
                  <Circle size={18} color={Colors.light.primary} />
                )}
              </View>
              
              <View style={styles.streakContainer}>
                <Text style={styles.streakLabel}>Streak</Text>
                <Text style={styles.streakCount}>{habit.streak} days</Text>
              </View>
              
              <View 
                style={[
                  styles.categoryBadge,
                  habit.category === 'wellness' && styles.wellnessBadge,
                  habit.category === 'learning' && styles.learningBadge,
                  habit.category === 'fitness' && styles.fitnessBadge,
                ]}
              >
                <Text style={styles.categoryText}>{habit.category}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No habits tracked yet</Text>
          <Text style={styles.emptySubtext}>Tap to add a new habit</Text>
        </View>
      )}
      
      <Pressable style={styles.addButton}>
        <Text style={styles.addButtonText}>Add Habit</Text>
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
  subtitle: {
    fontSize: 14,
    color: Colors.light.subtext,
  },
  habitGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  habitCard: {
    width: '48%',
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  completedHabitCard: {
    backgroundColor: 'rgba(91, 138, 249, 0.05)',
    borderColor: 'rgba(91, 138, 249, 0.2)',
  },
  habitHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  habitTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
    flex: 1,
    marginRight: 8,
  },
  completedHabitTitle: {
    color: Colors.light.primary,
  },
  streakContainer: {
    marginBottom: 12,
  },
  streakLabel: {
    fontSize: 12,
    color: Colors.light.subtext,
    marginBottom: 2,
  },
  streakCount: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.light.text,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    backgroundColor: 'rgba(91, 138, 249, 0.1)',
  },
  wellnessBadge: {
    backgroundColor: 'rgba(108, 92, 231, 0.1)',
  },
  learningBadge: {
    backgroundColor: 'rgba(0, 184, 148, 0.1)',
  },
  fitnessBadge: {
    backgroundColor: 'rgba(253, 121, 168, 0.1)',
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '500',
    color: Colors.light.primary,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.light.text,
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.light.subtext,
  },
  addButton: {
    backgroundColor: Colors.light.primary,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  addButtonText: {
    color: 'white',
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
    marginBottom: 12,
  },
  compactTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
  },
  compactHabitList: {
    gap: 8,
  },
  compactHabit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    padding: 6,
  },
  compactHabitText: {
    fontSize: 12,
    color: 'white',
    flex: 1,
  },
  compactStreak: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  compactStreakText: {
    fontSize: 10,
    fontWeight: '600',
    color: 'white',
  },
  compactEmptyText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginTop: 16,
  },
});
