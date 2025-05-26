import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Animated, Platform } from 'react-native';
import { Bell, BellOff, Clock } from 'lucide-react-native';
import Colors from '@/constants/colors';
import * as Haptics from 'expo-haptics';

interface SmartAlarmWidgetProps {
  compact?: boolean;
}

export default function SmartAlarmWidget({ compact = false }: SmartAlarmWidgetProps) {
  const [alarmEnabled, setAlarmEnabled] = React.useState(true);
  const [alarmTime, setAlarmTime] = React.useState('07:30');
  const [alarmSoon, setAlarmSoon] = React.useState(false);
  const [minutesUntilAlarm, setMinutesUntilAlarm] = React.useState(0);
  
  // Animation for the bell
  const bellAnimation = new Animated.Value(0);
  
  useEffect(() => {
    // Check if alarm is coming up soon (within 30 minutes)
    const checkAlarmSoon = () => {
      const now = new Date();
      const [hours, minutes] = alarmTime.split(':').map(Number);
      const alarmDate = new Date();
      alarmDate.setHours(hours, minutes, 0, 0);
      
      // If alarm is for tomorrow
      if (alarmDate < now) {
        alarmDate.setDate(alarmDate.getDate() + 1);
      }
      
      const diffMs = alarmDate.getTime() - now.getTime();
      const diffMinutes = Math.floor(diffMs / 60000);
      
      setMinutesUntilAlarm(diffMinutes);
      setAlarmSoon(diffMinutes <= 30 && diffMinutes > 0);
    };
    
    checkAlarmSoon();
    const interval = setInterval(checkAlarmSoon, 60000); // Check every minute
    
    return () => clearInterval(interval);
  }, [alarmTime]);
  
  useEffect(() => {
    // Animate bell if alarm is coming up soon
    if (alarmSoon && alarmEnabled) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(bellAnimation, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(bellAnimation, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      bellAnimation.setValue(0);
    }
  }, [alarmSoon, alarmEnabled]);
  
  const bellRotation = bellAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '15deg'],
  });
  
  const toggleAlarm = () => {
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      if (!alarmEnabled) {
        // Enabling alarm
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } else {
        // Disabling alarm
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    }
    
    setAlarmEnabled(!alarmEnabled);
  };
  
  const formatTimeUntilAlarm = () => {
    if (minutesUntilAlarm < 60) {
      return `${minutesUntilAlarm} min`;
    } else {
      const hours = Math.floor(minutesUntilAlarm / 60);
      const minutes = minutesUntilAlarm % 60;
      return `${hours}h ${minutes}m`;
    }
  };
  
  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <View style={styles.compactHeader}>
          <Clock size={16} color={Colors.light.primary} />
          <Text style={styles.compactTitle}>Alarm</Text>
        </View>
        <View style={styles.compactContent}>
          <Text style={styles.compactTime}>{alarmTime}</Text>
          {alarmEnabled ? (
            <View style={styles.compactStatusEnabled}>
              <Text style={styles.compactStatusText}>ON</Text>
            </View>
          ) : (
            <View style={styles.compactStatusDisabled}>
              <Text style={styles.compactStatusText}>OFF</Text>
            </View>
          )}
        </View>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Smart Alarm</Text>
        <Pressable 
          style={[
            styles.toggleButton,
            alarmEnabled ? styles.toggleEnabled : styles.toggleDisabled
          ]}
          onPress={toggleAlarm}
        >
          {alarmEnabled ? (
            <Animated.View style={{ transform: [{ rotate: bellRotation }] }}>
              <Bell size={18} color="white" />
            </Animated.View>
          ) : (
            <BellOff size={18} color={Colors.light.subtext} />
          )}
        </Pressable>
      </View>
      
      <View style={styles.timeContainer}>
        <Text style={styles.timeText}>{alarmTime}</Text>
        <Text style={styles.amPm}>
          {parseInt(alarmTime.split(':')[0]) < 12 ? 'AM' : 'PM'}
        </Text>
      </View>
      
      {alarmEnabled && (
        <View style={styles.infoContainer}>
          {alarmSoon ? (
            <View style={styles.alarmSoonContainer}>
              <Text style={styles.alarmSoonText}>
                Alarm in {formatTimeUntilAlarm()}
              </Text>
            </View>
          ) : (
            <Text style={styles.nextAlarmText}>
              Next alarm: {formatTimeUntilAlarm()}
            </Text>
          )}
          
          <View style={styles.featuresContainer}>
            <View style={styles.featureItem}>
              <Text style={styles.featureText}>Smart Wake</Text>
            </View>
            <View style={styles.featureItem}>
              <Text style={styles.featureText}>Gentle Rise</Text>
            </View>
          </View>
        </View>
      )}
      
      {!alarmEnabled && (
        <View style={styles.disabledMessage}>
          <Text style={styles.disabledText}>
            Alarm is currently disabled
          </Text>
        </View>
      )}
      
      <Pressable style={styles.editButton}>
        <Text style={styles.editButtonText}>Edit Alarm</Text>
      </Pressable>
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
  toggleButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  toggleEnabled: {
    backgroundColor: Colors.light.primary,
  },
  toggleDisabled: {
    backgroundColor: Colors.light.background,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginBottom: 16,
  },
  timeText: {
    fontSize: 36,
    fontWeight: '700',
    color: Colors.light.text,
    marginRight: 8,
  },
  amPm: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.light.subtext,
  },
  infoContainer: {
    marginBottom: 16,
  },
  alarmSoonContainer: {
    backgroundColor: '#FFE8CC',
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  alarmSoonText: {
    color: '#FF9500',
    fontWeight: '600',
    fontSize: 14,
  },
  nextAlarmText: {
    fontSize: 14,
    color: Colors.light.subtext,
    textAlign: 'center',
    marginBottom: 12,
  },
  featuresContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  featureItem: {
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  featureText: {
    fontSize: 12,
    color: Colors.light.text,
  },
  disabledMessage: {
    backgroundColor: Colors.light.background,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  disabledText: {
    fontSize: 14,
    color: Colors.light.subtext,
  },
  editButton: {
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.primary,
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
  compactTime: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: 8,
  },
  compactStatusEnabled: {
    backgroundColor: Colors.light.primary,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  compactStatusDisabled: {
    backgroundColor: Colors.light.background,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  compactStatusText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
  },
});
