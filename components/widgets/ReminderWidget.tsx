import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Bell, Check, Clock, Calendar } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle, withTiming, withSequence, withDelay } from 'react-native-reanimated';
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

// Mock reminders data - in a real app, this would come from the app store
const REMINDERS = [
  {
    id: '1',
    title: 'Take vitamins',
    time: '08:00',
    date: new Date().toISOString().split('T')[0],
    completed: false,
    category: 'health',
  },
  {
    id: '2',
    title: 'Team meeting',
    time: '10:30',
    date: new Date().toISOString().split('T')[0],
    completed: false,
    category: 'work',
  },
  {
    id: '3',
    title: 'Drink water',
    time: '12:00',
    date: new Date().toISOString().split('T')[0],
    completed: false,
    category: 'health',
  },
];

interface ReminderWidgetProps {
  compact?: boolean;
}

export default function ReminderWidget({ compact = false }: ReminderWidgetProps) {
  const [reminders, setReminders] = useState(REMINDERS);
  const [bellAnimation, setBellAnimation] = useState(false);
  
  // Get upcoming reminders
  const upcomingReminders = reminders
    .filter(reminder => !reminder.completed)
    .sort((a, b) => {
      const timeA = new Date(`${a.date}T${a.time}`).getTime();
      const timeB = new Date(`${b.date}T${b.time}`).getTime();
      return timeA - timeB;
    })
    .slice(0, compact ? 2 : 3);
  
  const toggleReminderCompletion = (id: string) => {
    const reminder = reminders.find(r => r.id === id);
    
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      if (reminder && !reminder.completed) {
        // Reminder being completed
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        // Reminder being unchecked
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    }
    
    setReminders(prev => 
      prev.map(reminder => 
        reminder.id === id 
          ? { ...reminder, completed: !reminder.completed } 
          : reminder
      )
    );
  };
  
  // Bell animation
  useEffect(() => {
    const interval = setInterval(() => {
      setBellAnimation(true);
      setTimeout(() => setBellAnimation(false), 1000);
    }, 5000);
    
    return () => clearInterval(interval);
  }, []);
  
  const bellAnimatedStyle = useAnimatedStyle(() => {
    if (Platform.OS === 'web') {
      return {};
    }
    
    return {
      transform: [
        { 
          rotate: bellAnimation 
            ? withSequence(
                withTiming('-10deg', { duration: 100 }),
                withTiming('10deg', { duration: 100 }),
                withTiming('-5deg', { duration: 100 }),
                withTiming('5deg', { duration: 100 }),
                withTiming('0deg', { duration: 100 })
              )
            : withTiming('0deg', { duration: 300 })
        }
      ]
    };
  });
  
  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <LinearGradient
          colors={['#F97794', '#F85B7C']}
          style={styles.compactGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.compactHeader}>
            {Platform.OS !== 'web' ? (
              <Animated.View style={bellAnimatedStyle}>
                <Bell size={16} color="white" />
              </Animated.View>
            ) : (
              <Bell size={16} color="white" />
            )}
            <Text style={styles.compactTitle}>Reminders</Text>
          </View>
          
          {upcomingReminders.length > 0 ? (
            <View style={styles.compactReminderList}>
              {upcomingReminders.map((reminder) => (
                <View key={reminder.id} style={styles.compactReminder}>
                  <Text style={styles.compactTime}>{reminder.time}</Text>
                  <Text 
                    style={styles.compactReminderText}
                    numberOfLines={1}
                  >
                    {reminder.title}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.compactEmptyText}>No upcoming reminders</Text>
          )}
        </LinearGradient>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          {Platform.OS !== 'web' ? (
            <Animated.View style={bellAnimatedStyle}>
              <Bell size={18} color={Colors.light.primary} />
            </Animated.View>
          ) : (
            <Bell size={18} color={Colors.light.primary} />
          )}
          <Text style={styles.title}>Reminders</Text>
        </View>
        <Text style={styles.subtitle}>
          {upcomingReminders.length} upcoming
        </Text>
      </View>
      
      {upcomingReminders.length > 0 ? (
        <View style={styles.reminderList}>
          {upcomingReminders.map((reminder) => (
            <View key={reminder.id} style={styles.reminder}>
              <View style={styles.reminderTime}>
                <Clock size={14} color={Colors.light.subtext} />
                <Text style={styles.timeText}>{reminder.time}</Text>
              </View>
              
              <View style={styles.reminderContent}>
                <Text 
                  style={styles.reminderTitle}
                  numberOfLines={1}
                >
                  {reminder.title}
                </Text>
                
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryText}>{reminder.category}</Text>
                </View>
              </View>
              
              <Pressable
                onPress={() => toggleReminderCompletion(reminder.id)}
                style={styles.completeButton}
                hitSlop={10}
              >
                <Check size={16} color="white" />
              </Pressable>
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No upcoming reminders</Text>
          <Text style={styles.emptySubtext}>Tap to add a new reminder</Text>
        </View>
      )}
      
      <Pressable style={styles.addButton}>
        <Text style={styles.addButtonText}>Add Reminder</Text>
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
  reminderList: {
    gap: 12,
    marginBottom: 16,
  },
  reminder: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 12,
  },
  reminderTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginRight: 12,
  },
  timeText: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.light.subtext,
  },
  reminderContent: {
    flex: 1,
  },
  reminderTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.light.text,
    marginBottom: 4,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    backgroundColor: 'rgba(91, 138, 249, 0.1)',
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '500',
    color: Colors.light.primary,
  },
  completeButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.light.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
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
  compactReminderList: {
    gap: 8,
  },
  compactReminder: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    padding: 6,
  },
  compactTime: {
    fontSize: 10,
    fontWeight: '600',
    color: 'white',
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  compactReminderText: {
    fontSize: 12,
    color: 'white',
    flex: 1,
  },
  compactEmptyText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginTop: 16,
  },
});
