import React from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { CheckCircle2, Circle, ListChecks } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import * as Haptics from 'expo-haptics';

interface RoutineProgressWidgetProps {
  compact?: boolean;
}

export default function RoutineProgressWidget({ compact = false }: RoutineProgressWidgetProps) {
  const { currentRoutine, updateRoutineItem } = useAppStore();
  
  const getProgress = () => {
    if (!currentRoutine || currentRoutine.items.length === 0) return 0;
    return Math.round((currentRoutine.completedItems / currentRoutine.items.length) * 100);
  };
  
  const getNextItems = () => {
    if (!currentRoutine) return [];
    return currentRoutine.items
      .filter(item => !item.completed)
      .slice(0, 3);
  };
  
  const toggleItem = (itemId: string, completed: boolean) => {
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      if (!completed) {
        // Item being completed
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } else {
        // Item being unchecked
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    }
    
    updateRoutineItem(itemId, !completed);
  };
  
  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <View style={styles.compactHeader}>
          <ListChecks size={16} color={Colors.light.primary} />
          <Text style={styles.compactTitle}>Routine</Text>
        </View>
        <View style={styles.compactContent}>
          <Text style={styles.compactProgress}>{getProgress()}%</Text>
          {currentRoutine && (
            <Text style={styles.compactCount}>
              {currentRoutine.completedItems}/{currentRoutine.items.length}
            </Text>
          )}
        </View>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Routine Progress</Text>
        <View style={styles.progressBadge}>
          <Text style={styles.progressText}>{getProgress()}%</Text>
        </View>
      </View>
      
      {currentRoutine ? (
        <>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill, 
                { width: `${getProgress()}%` }
              ]} 
            />
          </View>
          
          <Text style={styles.itemsTitle}>Next Items:</Text>
          
          <View style={styles.itemsList}>
            {getNextItems().map(item => (
              <Pressable 
                key={item.id}
                style={styles.item}
                onPress={() => toggleItem(item.id, item.completed)}
              >
                {item.completed ? (
                  <CheckCircle2 size={20} color={Colors.light.primary} />
                ) : (
                  <Circle size={20} color={Colors.light.subtext} />
                )}
                <Text 
                  style={[
                    styles.itemText,
                    item.completed && styles.completedItemText
                  ]}
                  numberOfLines={1}
                >
                  {item.title}
                </Text>
              </Pressable>
            ))}
            
            {getNextItems().length === 0 && (
              <Text style={styles.allDoneText}>
                All items completed! 🎉
              </Text>
            )}
          </View>
          
          <View style={styles.summary}>
            <Text style={styles.summaryText}>
              {currentRoutine.completedItems} of {currentRoutine.items.length} tasks completed
            </Text>
          </View>
        </>
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>
            No active routine found
          </Text>
          <Pressable style={styles.startButton}>
            <Text style={styles.startButtonText}>Start Routine</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
  },
  progressBadge: {
    backgroundColor: Colors.light.primary,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  progressText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  progressBar: {
    height: 8,
    backgroundColor: Colors.light.background,
    borderRadius: 4,
    marginBottom: 16,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.light.primary,
    borderRadius: 4,
  },
  itemsTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.text,
    marginBottom: 8,
  },
  itemsList: {
    marginBottom: 16,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 12,
  },
  itemText: {
    fontSize: 14,
    color: Colors.light.text,
    flex: 1,
  },
  completedItemText: {
    textDecorationLine: 'line-through',
    color: Colors.light.subtext,
  },
  summary: {
    backgroundColor: Colors.light.background,
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
  },
  summaryText: {
    fontSize: 14,
    color: Colors.light.subtext,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  emptyStateText: {
    fontSize: 14,
    color: Colors.light.subtext,
    marginBottom: 16,
  },
  startButton: {
    backgroundColor: Colors.light.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  startButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  allDoneText: {
    fontSize: 14,
    color: Colors.light.primary,
    textAlign: 'center',
    paddingVertical: 8,
  },
  compactContainer: {
    backgroundColor: Colors.light.card,
    borderRadius: 12,
    padding: 12,
    height: 120,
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
    color: Colors.light.text,
  },
  compactContent: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  compactProgress: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.light.primary,
    marginBottom: 4,
  },
  compactCount: {
    fontSize: 12,
    color: Colors.light.subtext,
  },
});
