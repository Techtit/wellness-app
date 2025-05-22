import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Sun, Bell, BellOff } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useAppStore } from '@/store/appStore';

interface SunlightSyncWidgetProps {
  compact?: boolean;
}

export default function SunlightSyncWidget({ compact = false }: SunlightSyncWidgetProps) {
  const { userPreferences, setUserPreferences } = useAppStore();
  const [nextSunlightTime, setNextSunlightTime] = useState<string | null>(null);
  const [optimalDuration, setOptimalDuration] = useState<number>(15);
  const [remindersEnabled, setRemindersEnabled] = useState<boolean>(
    userPreferences.enableSunlightReminders || false
  );
  
  useEffect(() => {
    // Calculate next optimal sunlight time
    // This would use location data and sun position in a real app
    calculateNextSunlightTime();
  }, []);
  
  const calculateNextSunlightTime = () => {
    // Mock calculation - in a real app, this would use the user's location and time of day
    const now = new Date();
    const hour = now.getHours();
    
    // Morning sunlight (7-10 AM)
    if (hour < 7) {
      setNextSunlightTime('7:00 AM');
      setOptimalDuration(20);
    } 
    // Midday sunlight (11 AM - 2 PM)
    else if (hour < 11) {
      setNextSunlightTime('11:30 AM');
      setOptimalDuration(15);
    } 
    // Afternoon sunlight (3-5 PM)
    else if (hour < 15) {
      setNextSunlightTime('3:15 PM');
      setOptimalDuration(15);
    } 
    // Evening sunlight (before sunset)
    else if (hour < 18) {
      setNextSunlightTime('Sunset (6:45 PM)');
      setOptimalDuration(10);
    } 
    // No more sunlight today
    else {
      setNextSunlightTime('Tomorrow at 7:00 AM');
      setOptimalDuration(20);
    }
  };
  
  const toggleReminders = () => {
    const newValue = !remindersEnabled;
    setRemindersEnabled(newValue);
    setUserPreferences({ 
      enableSunlightReminders: newValue 
    });
  };
  
  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <View style={styles.compactHeader}>
          <Sun size={16} color="#FFB347" />
          <Text style={styles.compactTitle}>Sunlight</Text>
        </View>
        {nextSunlightTime && (
          <View style={styles.compactContent}>
            <Text style={styles.compactTimeText}>{nextSunlightTime}</Text>
            <Text style={styles.compactDurationText}>{optimalDuration} min</Text>
          </View>
        )}
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Sun size={20} color="#FFB347" />
          <Text style={styles.title}>Sunlight Sync</Text>
        </View>
        <Pressable 
          style={styles.reminderToggle}
          onPress={toggleReminders}
        >
          {remindersEnabled ? (
            <Bell size={18} color={Colors.light.primary} />
          ) : (
            <BellOff size={18} color={Colors.light.subtext} />
          )}
        </Pressable>
      </View>
      
      <View style={styles.content}>
        <View style={styles.sunIcon}>
          <Sun size={40} color="#FFB347" />
        </View>
        
        {nextSunlightTime && (
          <View style={styles.timeContainer}>
            <Text style={styles.nextLabel}>Next optimal sunlight:</Text>
            <Text style={styles.timeText}>{nextSunlightTime}</Text>
            <Text style={styles.durationText}>
              Recommended: {optimalDuration} minutes
            </Text>
          </View>
        )}
        
        <View style={styles.benefitsContainer}>
          <Text style={styles.benefitsTitle}>Benefits:</Text>
          <Text style={styles.benefitText}>• Regulates circadian rhythm</Text>
          <Text style={styles.benefitText}>• Boosts vitamin D production</Text>
          <Text style={styles.benefitText}>• Improves mood and energy</Text>
        </View>
      </View>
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
  reminderToggle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.light.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
  },
  sunIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 179, 71, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  timeContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  nextLabel: {
    fontSize: 14,
    color: Colors.light.subtext,
    marginBottom: 4,
  },
  timeText: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: 4,
  },
  durationText: {
    fontSize: 14,
    color: Colors.light.primary,
    fontWeight: '500',
  },
  benefitsContainer: {
    width: '100%',
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 12,
  },
  benefitsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 8,
  },
  benefitText: {
    fontSize: 13,
    color: Colors.light.text,
    marginBottom: 4,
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
  compactTimeText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: 4,
  },
  compactDurationText: {
    fontSize: 12,
    color: Colors.light.primary,
  },
});
