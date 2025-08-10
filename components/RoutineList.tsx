import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { Check, Clock } from 'lucide-react-native';
import Colors, { getPhaseCardColor, getPhaseCardTextColor } from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import { RoutineItem } from '@/types';

interface RoutineListProps {
  title?: string;
  filter?: (item: RoutineItem) => boolean;
}

export default function RoutineList({ title = "Today's Routine", filter }: RoutineListProps) {
  const { currentRoutine, updateRoutineItem, currentPhase } = useAppStore();
  
  // Get phase-aware colors
  const cardColor = getPhaseCardColor(currentPhase);
  const textColor = getPhaseCardTextColor(currentPhase);
  
  if (!currentRoutine || currentRoutine.items.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: cardColor }]}>
        <Text style={[styles.title, { color: textColor }]}>{title}</Text>
        <Text style={styles.emptyText}>No routine items available</Text>
      </View>
    );
  }
  
  // Filter items if a filter function is provided
  const items = filter 
    ? currentRoutine.items.filter(filter)
    : currentRoutine.items;
  
  if (items.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: cardColor }]}>
        <Text style={[styles.title, { color: textColor }]}>{title}</Text>
        <Text style={styles.emptyText}>No matching routine items</Text>
      </View>
    );
  }
  
  // Get phase color
  const getPhaseColor = () => {
    switch (currentPhase) {
      case 'morning':
        return Colors.light.morning.primary;
      case 'work':
        return Colors.light.work.primary;
      case 'evening':
        return Colors.light.evening.primary;
      default:
        return Colors.light.primary;
    }
  };
  
  // Calculate progress
  const completedCount = items.filter(item => item.completed).length;
  const progress = items.length > 0 ? (completedCount / items.length) * 100 : 0;
  
  // Toggle item completion
  const toggleItem = (id: string, completed: boolean) => {
    updateRoutineItem(id, completed);
  };
  
  return (
    <View style={[styles.container, { backgroundColor: cardColor }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: textColor }]}>{title}</Text>
        <Text style={styles.progress}>
          {completedCount}/{items.length}
        </Text>
      </View>
      
      {/* Progress bar */}
      <View style={styles.progressBarContainer}>
        <View 
          style={[
            styles.progressBar, 
            { 
              width: `${progress}%`,
              backgroundColor: getPhaseColor()
            }
          ]} 
        />
      </View>
      
      <ScrollView 
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.itemsContainer}
      >
        {items.map((item) => (
          <Pressable
            key={item.id}
            style={[
              styles.itemCard,
              item.completed && { borderColor: getPhaseColor() }
            ]}
            onPress={() => toggleItem(item.id, !item.completed)}
          >
            <View style={styles.itemHeader}>
              <View 
                style={[
                  styles.checkbox, 
                  item.completed && { backgroundColor: getPhaseColor(), borderColor: getPhaseColor() }
                ]}
              >
                {item.completed && <Check size={14} color="white" />}
              </View>
              <View style={styles.durationContainer}>
                <Clock size={12} color={Colors.light.subtext} />
                <Text style={styles.duration}>{item.duration}m</Text>
              </View>
            </View>
            
            <Text style={styles.itemTitle}>{item.title}</Text>
            
            <View 
              style={[
                styles.categoryBadge,
                { backgroundColor: getCategoryColor(item.category) }
              ]}
            >
              <Text style={styles.categoryText}>{formatCategory(item.category)}</Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

// Helper function to get category color
function getCategoryColor(category: string): string {
  switch (category) {
    case 'wellness':
      return '#A5E1AD'; // Mint
    case 'productivity':
      return '#7FDBDA'; // Teal
    case 'selfcare':
      return '#B39CD0'; // Lavender
    case 'nutrition':
      return '#FFE5B4'; // Light peach
    default:
      return Colors.light.primary;
  }
}

// Helper function to format category name
function formatCategory(category: string): string {
  return category.charAt(0).toUpperCase() + category.slice(1);
}

const styles = StyleSheet.create({
  container: {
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
  },
  progress: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.subtext,
  },
  progressBarContainer: {
    height: 6,
    backgroundColor: Colors.light.border,
    borderRadius: 3,
    marginBottom: 16,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 3,
  },
  itemsContainer: {
    paddingBottom: 8,
    gap: 12,
  },
  itemCard: {
    width: 150,
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.light.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  durationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  duration: {
    fontSize: 12,
    color: Colors.light.subtext,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.text,
    marginBottom: 8,
    height: 40, // Fixed height for 2 lines
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '500',
    color: Colors.light.text,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.light.subtext,
    fontStyle: 'italic',
    marginTop: 8,
  },
});
