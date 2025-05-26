import React from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { CheckCircle2, Circle, Clock, CheckSquare } from 'lucide-react-native';
import { useAppStore } from '@/store/appStore';
import Colors from '@/constants/colors';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

interface TaskWidgetProps {
  compact?: boolean;
}

export default function TaskWidget({ compact = false }: TaskWidgetProps) {
  const { workTasks, updateWorkTask } = useAppStore();
  
  // Get the most recent incomplete tasks
  const incompleteTasks = workTasks
    .filter(task => !task.completed)
    .sort((a, b) => {
      const dateA = a.dueDate ? new Date(a.dueDate).getTime() : Date.now();
      const dateB = b.dueDate ? new Date(b.dueDate).getTime() : Date.now();
      return dateA - dateB;
    })
    .slice(0, compact ? 2 : 3);
  
  const toggleTaskCompletion = (id: string, completed: boolean) => {
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      if (!completed) {
        // Task being completed
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        // Task being unchecked
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    }
    
    updateWorkTask(id, { completed: !completed });
  };
  
  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <LinearGradient
          colors={['#5B8AF9', '#4A7DF7']}
          style={styles.compactGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.compactHeader}>
            <CheckSquare size={16} color="white" />
            <Text style={styles.compactTitle}>Tasks</Text>
          </View>
          
          {incompleteTasks.length > 0 ? (
            <View style={styles.compactTaskList}>
              {incompleteTasks.map((task) => (
                <View key={task.id} style={styles.compactTask}>
                  <Pressable
                    onPress={() => toggleTaskCompletion(task.id, task.completed)}
                    hitSlop={8}
                  >
                    {task.completed ? (
                      <CheckCircle2 size={14} color="white" />
                    ) : (
                      <Circle size={14} color="white" />
                    )}
                  </Pressable>
                  <Text 
                    style={styles.compactTaskText}
                    numberOfLines={1}
                  >
                    {task.title}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.compactEmptyText}>No pending tasks</Text>
          )}
        </LinearGradient>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <CheckSquare size={18} color={Colors.light.primary} />
          <Text style={styles.title}>Tasks</Text>
        </View>
        <Text style={styles.subtitle}>
          {incompleteTasks.length} pending
        </Text>
      </View>
      
      {incompleteTasks.length > 0 ? (
        <View style={styles.taskList}>
          {incompleteTasks.map((task) => (
            <View key={task.id} style={styles.task}>
              <Pressable
                onPress={() => toggleTaskCompletion(task.id, task.completed)}
                style={styles.checkbox}
                hitSlop={10}
              >
                {task.completed ? (
                  <CheckCircle2 size={20} color={Colors.light.primary} />
                ) : (
                  <Circle size={20} color={Colors.light.primary} />
                )}
              </Pressable>
              
              <View style={styles.taskContent}>
                <Text 
                  style={[
                    styles.taskTitle,
                    task.completed && styles.completedTaskTitle
                  ]}
                  numberOfLines={1}
                >
                  {task.title}
                </Text>
                
                <View style={styles.taskMeta}>
                  <Clock size={12} color={Colors.light.subtext} />
                  <Text style={styles.dueDate}>
                    {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}
                  </Text>
                  
                  <View 
                    style={[
                      styles.priorityBadge,
                      task.priority === 'high' && styles.highPriority,
                      task.priority === 'medium' && styles.mediumPriority,
                      task.priority === 'low' && styles.lowPriority,
                    ]}
                  >
                    <Text style={styles.priorityText}>{task.priority}</Text>
                  </View>
                </View>
              </View>
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No pending tasks</Text>
          <Text style={styles.emptySubtext}>Tap to add a new task</Text>
        </View>
      )}
      
      <Pressable style={styles.addButton}>
        <Text style={styles.addButtonText}>Add Task</Text>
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
  taskList: {
    gap: 12,
    marginBottom: 16,
  },
  task: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  taskContent: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.light.text,
    marginBottom: 4,
  },
  completedTaskTitle: {
    textDecorationLine: 'line-through',
    color: Colors.light.subtext,
  },
  taskMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dueDate: {
    fontSize: 12,
    color: Colors.light.subtext,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    backgroundColor: Colors.light.card,
  },
  highPriority: {
    backgroundColor: 'rgba(255, 99, 99, 0.15)',
  },
  mediumPriority: {
    backgroundColor: 'rgba(255, 170, 0, 0.15)',
  },
  lowPriority: {
    backgroundColor: 'rgba(0, 170, 255, 0.15)',
  },
  priorityText: {
    fontSize: 10,
    fontWeight: '500',
    color: Colors.light.text,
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
  compactTaskList: {
    gap: 8,
  },
  compactTask: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  compactTaskText: {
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
