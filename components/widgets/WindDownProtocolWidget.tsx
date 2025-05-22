import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Moon, Check, Plus, Settings } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import HapticButton from '../HapticButton';

interface WindDownProtocolWidgetProps {
  compact?: boolean;
}

interface ProtocolStep {
  id: string;
  title: string;
  duration: number;
  completed: boolean;
}

export default function WindDownProtocolWidget({ compact = false }: WindDownProtocolWidgetProps) {
  const { sleepPreparations, addSleepPreparation, updateSleepPreparation } = useAppStore();
  
  // Get today's sleep preparation or create a new one
  const todayDate = new Date().toISOString().split('T')[0];
  const todayPrep = sleepPreparations.find(prep => prep.date.startsWith(todayDate));
  
  const [protocol, setProtocol] = useState<ProtocolStep[]>(
    todayPrep ? todayPrep.steps.map((step, index) => ({
      id: index.toString(),
      title: step,
      duration: 10,
      completed: todayPrep.completedSteps.includes(step)
    })) : [
      { id: '1', title: 'Dim lights', duration: 5, completed: false },
      { id: '2', title: 'Put away devices', duration: 10, completed: false },
      { id: '3', title: 'Light stretching', duration: 10, completed: false },
      { id: '4', title: 'Breathing exercise', duration: 5, completed: false },
      { id: '5', title: 'Read a book', duration: 15, completed: false },
    ]
  );
  
  const toggleStep = (id: string) => {
    const updatedProtocol = protocol.map(step => 
      step.id === id ? { ...step, completed: !step.completed } : step
    );
    
    setProtocol(updatedProtocol);
    
    // Update in store
    const step = protocol.find(s => s.id === id);
    if (step) {
      if (todayPrep) {
        updateSleepPreparation(todayPrep.id, step.title);
      } else {
        // Create new sleep preparation
        addSleepPreparation({
          id: Date.now().toString(),
          date: new Date().toISOString(),
          steps: protocol.map(s => s.title),
          completedSteps: updatedProtocol.filter(s => s.completed).map(s => s.title)
        });
      }
    }
  };
  
  const getTotalDuration = () => {
    return protocol.reduce((total, step) => total + step.duration, 0);
  };
  
  const getCompletedCount = () => {
    return protocol.filter(step => step.completed).length;
  };
  
  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <View style={styles.compactHeader}>
          <Moon size={16} color="#9C88FF" />
          <Text style={styles.compactTitle}>Wind Down</Text>
        </View>
        <View style={styles.compactContent}>
          <Text style={styles.compactProgress}>
            {getCompletedCount()}/{protocol.length} steps
          </Text>
          <Text style={styles.compactTime}>{getTotalDuration()} min</Text>
        </View>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Moon size={20} color="#9C88FF" />
          <Text style={styles.title}>Wind-Down Protocol</Text>
        </View>
        <HapticButton
          style={styles.settingsButton}
          onPress={() => console.log('Settings button pressed')}
        >
          <Settings size={18} color={Colors.light.text} />
        </HapticButton>
      </View>
      
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{getTotalDuration()}</Text>
          <Text style={styles.statLabel}>minutes</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{getCompletedCount()}/{protocol.length}</Text>
          <Text style={styles.statLabel}>completed</Text>
        </View>
      </View>
      
      <ScrollView style={styles.stepsList} showsVerticalScrollIndicator={false}>
        {protocol.map((step, index) => (
          <HapticButton 
            key={step.id}
            style={[
              styles.stepItem,
              ...(step.completed ? [styles.completedStep] : []),
            ]}
            onPress={() => toggleStep(step.id)}
          >
            <View style={styles.stepCheckbox}>
              {step.completed ? (
                <Check size={16} color="white" />
              ) : (
                <Text style={styles.stepNumber}>{index + 1}</Text>
              )}
            </View>
            <View style={styles.stepContent}>
              <Text style={[
                styles.stepTitle,
                ...(step.completed ? [styles.completedStepTitle] : []),
              ]}>
                {step.title}
              </Text>
              <Text style={styles.stepDuration}>{step.duration} min</Text>
            </View>
          </HapticButton>
        ))}
      </ScrollView>
      
      <HapticButton
        style={styles.addButton}
        onPress={() => console.log('Add Step button pressed')}
      >
        <Plus size={16} color="white" />
        <Text style={styles.addButtonText}>Add Step</Text>
      </HapticButton>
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
  settingsButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.light.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.light.text,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.light.subtext,
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    backgroundColor: Colors.light.border,
    marginHorizontal: 8,
  },
  stepsList: {
    maxHeight: 200,
    marginBottom: 16,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  completedStep: {
    opacity: 0.7,
  },
  stepCheckbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.light.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  stepNumber: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.light.text,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.text,
    marginBottom: 2,
  },
  completedStepTitle: {
    textDecorationLine: 'line-through',
    color: Colors.light.subtext,
  },
  stepDuration: {
    fontSize: 12,
    color: Colors.light.subtext,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#9C88FF',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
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
    fontSize: 16,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: 4,
  },
  compactTime: {
    fontSize: 12,
    color: Colors.light.subtext,
  },
});
