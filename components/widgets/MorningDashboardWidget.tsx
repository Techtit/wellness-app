import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { Cloud, Droplet, Sun, Moon } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import { formatTime, getTodayISODate } from '@/utils/dateUtils';
import { updateWidgetData } from '@/utils/widgetUtils';

interface MorningDashboardWidgetProps {
  compact?: boolean;
  onPress?: () => void;
}

export default function MorningDashboardWidget({ compact = false, onPress }: MorningDashboardWidgetProps) {
  const { 
    userPreferences, 
    weatherData, 
    currentRoutine, 
    waterLogs,
    updateWaterCount,
    moodEntries
  } = useAppStore();
  
  const [currentTime, setCurrentTime] = useState(new Date());
  const [waterCount, setWaterCount] = useState(0);
  
  // Get today's water count
  useEffect(() => {
    const todayLog = waterLogs.find(log => log.date === getTodayISODate());
    if (todayLog) {
      setWaterCount(todayLog.count);
    } else {
      setWaterCount(0);
    }
  }, [waterLogs]);
  
  // Update time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    
    return () => clearInterval(interval);
  }, []);
  
  // Update widget data when relevant state changes
  useEffect(() => {
    if (Platform.OS !== 'web') {
      updateWidgetData({
        currentTime: currentTime.toISOString(),
        weatherTemp: weatherData?.temperature || 0,
        weatherCondition: weatherData?.condition || 'Unknown',
        routineProgress: currentRoutine ? 
          Math.round((currentRoutine.completedItems / currentRoutine.items.length) * 100) : 0,
        waterCount,
        waterGoal: userPreferences.dailyWaterGoal,
        nextAlarmTime: userPreferences.wakeTimeWindow.start,
        currentMood: moodEntries[0]?.mood || 'neutral'
      });
    }
  }, [currentTime, weatherData, currentRoutine, waterCount, userPreferences, moodEntries]);
  
  // Handle water increment
  const handleWaterIncrement = () => {
    const newCount = Math.min(waterCount + 1, userPreferences.dailyWaterGoal);
    setWaterCount(newCount);
    updateWaterCount(getTodayISODate(), newCount);
  };
  
  // Get greeting based on time of day
  const getGreeting = () => {
    const hours = currentTime.getHours();
    
    if (hours < 12) {
      return 'Good morning';
    } else if (hours < 17) {
      return 'Good afternoon';
    } else {
      return 'Good evening';
    }
  };
  
  // Get weather icon
  const getWeatherIcon = () => {
    if (!weatherData) return <Cloud size={compact ? 16 : 20} color={Colors.light.subtext} />;
    
    switch (weatherData.icon) {
      case 'sun':
        return <Sun size={compact ? 16 : 20} color={Colors.light.primary} />;
      case 'cloud-sun':
        return <Sun size={compact ? 16 : 20} color={Colors.light.primary} />;
      case 'cloud':
        return <Cloud size={compact ? 16 : 20} color={Colors.light.primary} />;
      default:
        return <Cloud size={compact ? 16 : 20} color={Colors.light.primary} />;
    }
  };
  
  // Compact widget for small screens
  if (compact) {
    return (
      <Pressable style={styles.compactContainer} onPress={onPress}>
        <View style={styles.compactHeader}>
          <Text style={styles.compactTime}>{formatTime(currentTime)}</Text>
          <View style={styles.compactWeather}>
            {getWeatherIcon()}
            <Text style={styles.compactTemp}>
              {weatherData ? `${Math.round(weatherData.temperature)}°` : '--°'}
            </Text>
          </View>
        </View>
        
        <View style={styles.compactProgress}>
          <Text style={styles.compactProgressText}>
            {currentRoutine ? 
              `${currentRoutine.completedItems}/${currentRoutine.items.length} tasks` : 
              'No routine set'}
          </Text>
          <View style={styles.compactProgressBar}>
            <View 
              style={[
                styles.progressFill, 
                { 
                  width: currentRoutine ? 
                    `${(currentRoutine.completedItems / currentRoutine.items.length) * 100}%` : 
                    '0%',
                  backgroundColor: Colors.light.primary
                }
              ]} 
            />
          </View>
        </View>
        
        <View style={styles.compactWater}>
          <Droplet size={14} color={Colors.light.secondary} />
          <Text style={styles.compactWaterText}>
            {waterCount}/{userPreferences.dailyWaterGoal}
          </Text>
        </View>
      </Pressable>
    );
  }
  
  // Full widget
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>{getGreeting()}</Text>
        <Text style={styles.time}>{formatTime(currentTime)}</Text>
      </View>
      
      <View style={styles.weatherSection}>
        <View style={styles.weatherIcon}>
          {getWeatherIcon()}
        </View>
        <View style={styles.weatherInfo}>
          <Text style={styles.temperature}>
            {weatherData ? `${Math.round(weatherData.temperature)}°` : '--°'}
          </Text>
          <Text style={styles.condition}>
            {weatherData ? weatherData.condition : 'Loading weather...'}
          </Text>
        </View>
      </View>
      
      <View style={styles.divider} />
      
      <View style={styles.routineSection}>
        <Text style={styles.sectionTitle}>Today's Progress</Text>
        <View style={styles.progressBar}>
          <View 
            style={[
              styles.progressFill, 
              { 
                width: currentRoutine ? 
                  `${(currentRoutine.completedItems / currentRoutine.items.length) * 100}%` : 
                  '0%',
                backgroundColor: Colors.light.primary
              }
            ]} 
          />
        </View>
        <Text style={styles.progressText}>
          {currentRoutine ? 
            `${currentRoutine.completedItems}/${currentRoutine.items.length} tasks completed` : 
            'No routine set for today'}
        </Text>
      </View>
      
      <View style={styles.divider} />
      
      <View style={styles.waterSection}>
        <View style={styles.waterHeader}>
          <Text style={styles.sectionTitle}>Water Intake</Text>
          <Text style={styles.waterCount}>
            {waterCount}/{userPreferences.dailyWaterGoal}
          </Text>
        </View>
        <Pressable 
          style={styles.waterButton}
          onPress={handleWaterIncrement}
        >
          <Droplet size={16} color={Colors.light.secondary} />
          <Text style={styles.waterButtonText}>Add Glass</Text>
        </Pressable>
      </View>
      
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Next alarm: {userPreferences.wakeTimeWindow.start}
        </Text>
      </View>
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
  compactContainer: {
    backgroundColor: Colors.light.card,
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  header: {
    marginBottom: 12,
  },
  greeting: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 4,
  },
  time: {
    fontSize: 24,
    fontWeight: '300',
    color: Colors.light.text,
  },
  weatherSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  weatherIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: `${Colors.light.primary}10`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  weatherInfo: {
    flex: 1,
  },
  temperature: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
  },
  condition: {
    fontSize: 14,
    color: Colors.light.subtext,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.light.border,
    marginVertical: 12,
  },
  routineSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 8,
  },
  progressBar: {
    height: 6,
    backgroundColor: Colors.light.border,
    borderRadius: 3,
    marginBottom: 8,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: Colors.light.subtext,
  },
  waterSection: {
    marginBottom: 16,
  },
  waterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  waterCount: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.secondary,
  },
  waterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: `${Colors.light.secondary}10`,
    borderRadius: 8,
    paddingVertical: 8,
    gap: 8,
  },
  waterButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.secondary,
  },
  footer: {
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: Colors.light.subtext,
  },
  compactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  compactTime: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
  },
  compactWeather: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  compactTemp: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.text,
  },
  compactProgress: {
    marginBottom: 8,
  },
  compactProgressText: {
    fontSize: 12,
    color: Colors.light.subtext,
    marginBottom: 4,
  },
  compactProgressBar: {
    height: 4,
    backgroundColor: Colors.light.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  compactWater: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  compactWaterText: {
    fontSize: 12,
    color: Colors.light.secondary,
  },
});
