import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { Coffee, X, Check } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import * as Haptics from 'expo-haptics';
import HapticButton from './HapticButton';

interface WorkBreakReminderProps {
  onDismiss?: () => void;
  onTakeBreak?: () => void;
  compact?: boolean;
}

export default function WorkBreakReminder({ 
  onDismiss, 
  onTakeBreak,
  compact = false
}: WorkBreakReminderProps) {
  const { userPreferences, addWorkBreak } = useAppStore();
  const [visible, setVisible] = useState(true);
  
  useEffect(() => {
    // Provide haptic feedback when reminder appears
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
  }, []);
  
  const handleDismiss = () => {
    setVisible(false);
    if (onDismiss) onDismiss();
  };
  
  const handleTakeBreak = () => {
    // Create a new work break
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    
    addWorkBreak({
      id: Date.now().toString(),
      date: now.toISOString().split('T')[0],
      startTime: `${hours}:${minutes}`,
      duration: userPreferences.breakDuration,
      type: 'coffee',
      completed: false
    });
    
    setVisible(false);
    if (onTakeBreak) onTakeBreak();
    
    // Provide haptic feedback when taking a break
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };
  
  if (!visible) return null;
  
  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <View style={styles.compactHeader}>
          <Coffee size={16} color={Colors.light.work.primary} />
          <Text style={styles.compactTitle}>Break Time</Text>
          <HapticButton onPress={handleDismiss} style={styles.compactCloseButton}>
            <X size={14} color={Colors.light.subtext} />
          </HapticButton>
        </View>
        
        <Text style={styles.compactMessage}>
          You've been working for a while. Take a {userPreferences.breakDuration} minute break?
        </Text>
        
        <View style={styles.compactButtonContainer}>
          <HapticButton 
            style={[styles.compactButton, { backgroundColor: Colors.light.work.primary }]} 
            onPress={handleTakeBreak}
          >
            <Text style={styles.compactButtonText}>Take Break</Text>
          </HapticButton>
        </View>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Coffee size={24} color={Colors.light.work.primary} />
        </View>
        <Text style={styles.title}>Time for a Break</Text>
        <HapticButton onPress={handleDismiss} style={styles.closeButton}>
          <X size={20} color={Colors.light.subtext} />
        </HapticButton>
      </View>
      
      <Text style={styles.message}>
        You've been focused for a while. Research shows taking regular breaks improves productivity and reduces fatigue.
      </Text>
      
      <View style={styles.infoContainer}>
        <Text style={styles.infoText}>Suggested break: {userPreferences.breakDuration} minutes</Text>
        <Text style={styles.infoText}>• Stand up and stretch</Text>
        <Text style={styles.infoText}>• Rest your eyes</Text>
        <Text style={styles.infoText}>• Grab a drink or snack</Text>
      </View>
      
      <View style={styles.buttonContainer}>
        <HapticButton 
          style={[styles.button, styles.secondaryButton]} 
          onPress={handleDismiss}
        >
          <X size={18} color={Colors.light.text} />
          <Text style={styles.secondaryButtonText}>Skip</Text>
        </HapticButton>
        
        <HapticButton 
          style={[styles.button, styles.primaryButton]} 
          onPress={handleTakeBreak}
        >
          <Check size={18} color="white" />
          <Text style={styles.primaryButtonText}>Take Break</Text>
        </HapticButton>
      </View>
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
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.work.primary,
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
    borderLeftWidth: 3,
    borderLeftColor: Colors.light.work.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  compactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: `${Colors.light.work.primary}20`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
    flex: 1,
  },
  compactTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
    marginLeft: 8,
    flex: 1,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  compactCloseButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  message: {
    fontSize: 16,
    color: Colors.light.text,
    marginBottom: 16,
    lineHeight: 22,
  },
  compactMessage: {
    fontSize: 13,
    color: Colors.light.text,
    marginBottom: 12,
    lineHeight: 18,
  },
  infoContainer: {
    backgroundColor: `${Colors.light.work.primary}10`,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  infoText: {
    fontSize: 14,
    color: Colors.light.text,
    marginBottom: 6,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  compactButtonContainer: {
    alignItems: 'flex-end',
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  compactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  primaryButton: {
    backgroundColor: Colors.light.work.primary,
  },
  secondaryButton: {
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
  },
  compactButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: 'white',
  },
});
