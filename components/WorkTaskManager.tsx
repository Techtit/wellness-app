import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView } from 'react-native';
import { CheckCircle2, Circle, Plus, ChevronDown, ChevronUp, Clock, Flag, Trash2 } from 'lucide-react-native';
import Colors, { getPhaseCardColor, getPhaseCardTextColor } from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import { WorkTask } from '@/types';
import HapticButton from './HapticButton';

interface WorkTaskManagerProps {
  compact?: boolean;
}

export default function WorkTaskManager({ compact = false }: WorkTaskManagerProps) {
  const { workTasks, addWorkTask, updateWorkTask, currentPhase } = useAppStore();
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);
  const [showCompleted, setShowCompleted] = useState(false);
  
  // Get phase-aware colors
  const cardColor = getPhaseCardColor(currentPhase);
  const textColor = getPhaseCardTextColor(currentPhase);
  
  const handleAddTask = () => {
    if (newTaskTitle.trim()) {
      addWorkTask({
        id: Date.now().toString(),
        title: newTaskTitle.trim(),
        priority: 'medium',
        completed: false,
        category: 'work',
        description: '', // Default description
        dueDate: undefined, // Default due date
        estimatedDuration: undefined, // Default estimated duration
      });
      setNewTaskTitle('');
    }
  };
  
  const handleToggleTask = (id: string, completed: boolean) => {
    updateWorkTask(id, { completed });
  };
  
  const handleToggleExpand = (id: string) => {
    setExpandedTaskId(expandedTaskId === id ? null : id);
  };
  
  const handleUpdatePriority = (id: string, priority: 'low' | 'medium' | 'high') => {
    updateWorkTask(id, { priority });
  };
  
  const handleDeleteTask = (id: string) => {
    // Filter out the task with the given id
    const updatedTasks = workTasks.filter(task => task.id !== id);
    // This is a workaround since we don't have a direct deleteWorkTask action
    updatedTasks.forEach(task => {
      updateWorkTask(task.id, task);
    });
  };
  
  // Filter tasks based on completion status
  const filteredTasks = workTasks.filter(task => showCompleted || !task.completed);
  
  // Sort tasks by priority and completion status
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    // First sort by completion status
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }
    
    // Then sort by priority
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });
  
  // Get priority color
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return Colors.light.error;
      case 'medium':
        return Colors.light.warning;
      case 'low':
        return Colors.light.success;
      default:
        return Colors.light.subtext;
    }
  };
  
  // Get priority label
  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'High';
      case 'medium':
        return 'Medium';
      case 'low':
        return 'Low';
      default:
        return 'Medium';
    }
  };
  
  if (compact) {
    return (
      <View style={[styles.compactContainer, { backgroundColor: cardColor }]}>
        <View style={styles.compactHeader}>
          <Text style={[styles.compactTitle, { color: textColor }]}>Work Tasks</Text>
          <HapticButton 
            style={styles.compactFilterButton}
            onPress={() => setShowCompleted(!showCompleted)}
          >
            <Text style={styles.compactFilterText}>
              {showCompleted ? 'Hide Completed' : 'Show All'}
            </Text>
          </HapticButton>
        </View>
        
        <View style={styles.compactInputContainer}>
          <TextInput
            style={styles.compactInput}
            placeholder="Add a new task..."
            value={newTaskTitle}
            onChangeText={setNewTaskTitle}
            onSubmitEditing={handleAddTask}
          />
          <HapticButton 
            style={[
              styles.compactAddButton, 
              { backgroundColor: Colors.light.work.primary }
            ]}
            onPress={handleAddTask}
            disabled={!newTaskTitle.trim()}
          >
            <Plus size={16} color="white" />
          </HapticButton>
        </View>
        
        <ScrollView style={styles.compactTaskList}>
          {sortedTasks.slice(0, 3).map((task) => (
            <View key={task.id} style={styles.compactTaskItem}>
              <HapticButton
                style={styles.compactCheckbox}
                onPress={() => handleToggleTask(task.id, !task.completed)}
              >
                {task.completed ? (
                  <CheckCircle2 size={18} color={Colors.light.work.primary} />
                ) : (
                  <Circle size={18} color={Colors.light.subtext} />
                )}
              </HapticButton>
              
              <View style={styles.compactTaskContent}>
                <Text 
                  style={[
                    styles.compactTaskTitle,
                    task.completed && styles.completedTaskTitle
                  ]}
                  numberOfLines={1}
                >
                  {task.title}
                </Text>
                
                <View style={styles.compactTaskMeta}>
                  <View 
                    style={[
                      styles.compactPriorityBadge,
                      { backgroundColor: `${getPriorityColor(task.priority)}20` }
                    ]}
                  >
                    <Flag size={10} color={getPriorityColor(task.priority)} />
                    <Text 
                      style={[
                        styles.compactPriorityText,
                        { color: getPriorityColor(task.priority) }
                      ]}
                    >
                      {getPriorityLabel(task.priority)}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          ))}
          
          {sortedTasks.length > 3 && (
            <Text style={styles.compactMoreTasks}>
              +{sortedTasks.length - 3} more tasks
            </Text>
          )}
        </ScrollView>
      </View>
    );
  }
  
  return (
    <View style={[styles.container, { backgroundColor: cardColor }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: textColor }]}>Work Tasks</Text>
        <HapticButton 
          style={styles.filterButton}
          onPress={() => setShowCompleted(!showCompleted)}
        >
          <Text style={styles.filterText}>
            {showCompleted ? 'Hide Completed' : 'Show All'}
          </Text>
        </HapticButton>
      </View>
      
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Add a new task..."
          value={newTaskTitle}
          onChangeText={setNewTaskTitle}
          onSubmitEditing={handleAddTask}
        />
        <HapticButton 
          style={[styles.addButton, { backgroundColor: Colors.light.work.primary }]}
          onPress={handleAddTask}
          disabled={!newTaskTitle.trim()}
        >
          <Plus size={20} color="white" />
        </HapticButton>
      </View>
      
      <ScrollView style={styles.taskList}>
        {sortedTasks.map((task) => (
          <View key={task.id} style={styles.taskItem}>
            <View style={styles.taskHeader}>
              <HapticButton
                style={styles.checkbox}
                onPress={() => handleToggleTask(task.id, !task.completed)}
              >
                {task.completed ? (
                  <CheckCircle2 size={24} color={Colors.light.work.primary} />
                ) : (
                  <Circle size={24} color={Colors.light.subtext} />
                )}
              </HapticButton>
              
              <View style={styles.taskContent}>
                <Text 
                  style={[
                    styles.taskTitle,
                    task.completed && styles.completedTaskTitle
                  ]}
                >
                  {task.title}
                </Text>
                
                <View style={styles.taskMeta}>
                  <View 
                    style={[
                      styles.priorityBadge,
                      { backgroundColor: `${getPriorityColor(task.priority)}20` }
                    ]}
                  >
                    <Flag size={12} color={getPriorityColor(task.priority)} />
                    <Text 
                      style={[
                        styles.priorityText,
                        { color: getPriorityColor(task.priority) }
                      ]}
                    >
                      {getPriorityLabel(task.priority)}
                    </Text>
                  </View>
                  
                  {task.estimatedDuration && (
                    <View style={styles.durationBadge}>
                      <Clock size={12} color={Colors.light.subtext} />
                      <Text style={styles.durationText}>
                        {task.estimatedDuration} min
                      </Text>
                    </View>
                  )}
                </View>
              </View>
              
              <HapticButton
                style={styles.expandButton}
                onPress={() => handleToggleExpand(task.id)}
              >
                {expandedTaskId === task.id ? (
                  <ChevronUp size={20} color={Colors.light.subtext} />
                ) : (
                  <ChevronDown size={20} color={Colors.light.subtext} />
                )}
              </HapticButton>
            </View>
            
            {expandedTaskId === task.id && (
              <View style={styles.expandedContent}>
                {task.description && (
                  <Text style={styles.taskDescription}>
                    {task.description}
                  </Text>
                )}
                
                <View style={styles.prioritySelector}>
                  <Text style={styles.priorityLabel}>Priority:</Text>
                  <View style={styles.priorityButtons}>
                    <HapticButton
                      style={[
                        styles.priorityButton,
                        ...(task.priority === 'low' ? [
                          { backgroundColor: `${Colors.light.success}20`, borderColor: Colors.light.success }
                        ] : []),
                      ]}
                      onPress={() => handleUpdatePriority(task.id, 'low')}
                    >
                      <Text 
                        style={[
                          styles.priorityButtonText,
                          task.priority === 'low' && { color: Colors.light.success }
                        ]}
                      >
                        Low
                      </Text>
                    </HapticButton>
                    
                    <HapticButton
                      style={[
                        styles.priorityButton,
                        ...(task.priority === 'medium' ? [
                          { backgroundColor: `${Colors.light.warning}20`, borderColor: Colors.light.warning }
                        ] : []),
                      ]}
                      onPress={() => handleUpdatePriority(task.id, 'medium')}
                    >
                      <Text 
                        style={[
                          styles.priorityButtonText,
                          task.priority === 'medium' && { color: Colors.light.warning }
                        ]}
                      >
                        Medium
                      </Text>
                    </HapticButton>
                    
                    <HapticButton
                      style={[
                        styles.priorityButton,
                        ...(task.priority === 'high' ? [
                          { backgroundColor: `${Colors.light.error}20`, borderColor: Colors.light.error }
                        ] : []),
                      ]}
                      onPress={() => handleUpdatePriority(task.id, 'high')}
                    >
                      <Text 
                        style={[
                          styles.priorityButtonText,
                          ...(task.priority === 'high' ? [{ color: Colors.light.error }] : []),
                        ]}
                      >
                        High
                      </Text>
                    </HapticButton>
                  </View>
                </View>
                
                <HapticButton
                  style={styles.deleteButton}
                  onPress={() => handleDeleteTask(task.id)}
                >
                  <Trash2 size={16} color={Colors.light.error} />
                  <Text style={styles.deleteButtonText}>Delete Task</Text>
                </HapticButton>
              </View>
            )}
          </View>
        ))}
        
        {sortedTasks.length === 0 && (
          <Text style={styles.emptyText}>
            No {showCompleted ? '' : 'active '}tasks. Add one to get started!
          </Text>
        )}
      </ScrollView>
    </View>
  );
}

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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  compactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  compactTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: `${Colors.light.work.primary}10`,
  },
  compactFilterButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: `${Colors.light.work.primary}10`,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.light.work.primary,
  },
  compactFilterText: {
    fontSize: 10,
    fontWeight: '500',
    color: Colors.light.work.primary,
  },
  inputContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 8,
  },
  compactInputContainer: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 8,
  },
  input: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
    color: Colors.light.text,
    backgroundColor: Colors.light.background,
  },
  compactInput: {
    flex: 1,
    height: 36,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 6,
    paddingHorizontal: 10,
    fontSize: 14,
    color: Colors.light.text,
    backgroundColor: Colors.light.background,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  compactAddButton: {
    width: 36,
    height: 36,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  taskList: {
    maxHeight: 400,
  },
  compactTaskList: {
    maxHeight: 150,
  },
  taskItem: {
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 8,
    overflow: 'hidden',
  },
  compactTaskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  taskHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: Colors.light.background,
  },
  checkbox: {
    marginRight: 12,
  },
  compactCheckbox: {
    marginRight: 8,
  },
  taskContent: {
    flex: 1,
  },
  compactTaskContent: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.light.text,
    marginBottom: 4,
  },
  compactTaskTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.text,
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
  compactTaskMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  priorityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  compactPriorityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    gap: 3,
  },
  priorityText: {
    fontSize: 12,
    fontWeight: '500',
  },
  compactPriorityText: {
    fontSize: 10,
    fontWeight: '500',
  },
  durationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  durationText: {
    fontSize: 12,
    color: Colors.light.subtext,
  },
  expandButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  expandedContent: {
    padding: 12,
    backgroundColor: Colors.light.background,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  taskDescription: {
    fontSize: 14,
    color: Colors.light.text,
    marginBottom: 16,
    lineHeight: 20,
  },
  prioritySelector: {
    marginBottom: 16,
  },
  priorityLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.text,
    marginBottom: 8,
  },
  priorityButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.light.border,
    alignItems: 'center',
  },
  priorityButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.light.subtext,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.light.error,
    gap: 8,
  },
  deleteButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.error,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.light.subtext,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 20,
  },
  compactMoreTasks: {
    fontSize: 12,
    color: Colors.light.subtext,
    textAlign: 'center',
    marginTop: 8,
  },
});
