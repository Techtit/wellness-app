import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { Utensils, X, Check, Clock } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import * as Haptics from 'expo-haptics';

interface LunchReminderProps {
  onDismiss?: () => void;
  onTakeLunch?: () => void;
  compact?: boolean;
}

export default function LunchReminder({ 
  onDismiss, 
  onTakeLunch,
  compact = false
}: LunchReminderProps) {
  const { userPreferences, addLunchBreak } = useAppStore();
  const [visible, setVisible] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  useEffect(() => {
    // Provide haptic feedback when reminder appears
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
    
    // Update current time every minute
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    
    return () => clearInterval(interval);
  }, []);
  
  const handleDismiss = () => {
    setVisible(false);
    if (onDismiss) onDismiss();
  };
  
  const handleTakeLunch = () => {
    // Create a new lunch break
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    
    addLunchBreak({
      id: Date.now().toString(),
      date: now.toISOString().split('T')[0],
      startTime: `${hours}:${minutes}`,
      duration: userPreferences.lunchDuration,
      withColleagues: false,
      completed: false
    });
    
    setVisible(false);
    if (onTakeLunch) onTakeLunch();
    
    // Provide haptic feedback when taking lunch
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };
  
  // Format current time
  const formatTime = (date: Date) => {
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = hours % 12 || 12;
    const formattedMinutes = minutes.toString().padStart(2, '0');
    return `${formattedHours}:${formattedMinutes} ${ampm}`;
  };
  
  if (!visible) return null;
  
  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <View style={styles.compactHeader}>
          <Utensils size={16} color={Colors.light.work.primary} />
          <Text style={styles.compactTitle}>Lunch Time</Text>
          <Pressable onPress={handleDismiss} style={styles.compactCloseButton}>
            <X size={14} color={Colors.light.subtext} />
          </Pressable>
        </View>
        
        <Text style={styles.compactMessage}>
          It's {formatTime(currentTime)}. Time for your lunch break!
        </Text>
        
        <View style={styles.compactButtonContainer}>
          <Pressable 
            style={[styles.compactButton, { backgroundColor: Colors.light.work.primary }]} 
            onPress={handleTakeLunch}
          >
            <Text style={styles.compactButtonText}>Take Lunch</Text>
          </Pressable>
        </View>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Utensils size={24} color={Colors.light.work.primary} />
        </View>
        <Text style={styles.title}>Lunch Break</Text>
        <Pressable onPress={handleDismiss} style={styles.closeButton}>
          <X size={20} color={Colors.light.subtext} />
        </Pressable>
      </View>
      
      <Text style={styles.message}>
        It's {formatTime(currentTime)}. Taking a proper lunch break helps maintain energy levels and improves afternoon productivity.
      </Text>
      
      <View style={styles.infoContainer}>
        <View style={styles.infoRow}>
          <Clock size={16} color={Colors.light.work.primary} />
          <Text style={styles.infoText}>Scheduled lunch: {userPreferences.lunchTime}</Text>
        </View>
        <View style={styles.infoRow}>
          <Clock size={16} color={Colors.light.work.primary} />
          <Text style={styles.infoText}>Duration: {userPreferences.lunchDuration} minutes</Text>
        </View>
      </View>
      
      <View style={styles.buttonContainer}>
        <Pressable 
          style={[styles.button, styles.secondaryButton]} 
          onPress={handleDismiss}
        >
          <X size={18} color={Colors.light.text} />
          <Text style={styles.secondaryButtonText}>Skip</Text>
        </Pressable>
        
        <Pressable 
          style={[styles.button, styles.primaryButton]} 
          onPress={handleTakeLunch}
        >
          <Check size={18} color="white" />
          <Text style={styles.primaryButtonText}>Take Lunch</Text>
        </Pressable>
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
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  infoText: {
    fontSize: 14,
    color: Colors.light.text,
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
