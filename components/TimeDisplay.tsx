import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Colors from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import { DayPhase } from '@/types';

interface TimeDisplayProps {
  compact?: boolean;
}

export default function TimeDisplay({ compact = false }: TimeDisplayProps) {
  const [currentTime, setCurrentTime] = useState(new Date());
  const { userPreferences, currentPhase } = useAppStore();
  
  useEffect(() => {
    // Update time every minute
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    
    return () => clearInterval(interval);
  }, []);
  
  // Format time as HH:MM AM/PM
  const formatTime = (date: Date) => {
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    
    const minutesStr = minutes < 10 ? '0' + minutes : minutes;
    
    return `${hours}:${minutesStr} ${ampm}`;
  };
  
  // Format date as Day, Month Date
  const formatDate = (date: Date) => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    
    const day = days[date.getDay()];
    const month = months[date.getMonth()];
    const dateNum = date.getDate();
    
    return `${day}, ${month} ${dateNum}`;
  };
  
  // Get greeting based on time of day
  const getGreeting = () => {
    const hours = currentTime.getHours();
    
    if (hours < 12) {
      return `Good morning, ${userPreferences.name}`;
    } else if (hours < 17) {
      return `Good afternoon, ${userPreferences.name}`;
    } else {
      return `Good evening, ${userPreferences.name}`;
    }
  };

  // White text everywhere for consistency
  const getTextColor = () => {
    return '#FFFFFF'; // White text for all phases
  };

  // White subtext everywhere for consistency  
  const getSubTextColor = () => {
    return '#FFFFFF'; // White subtext for all phases
  };
  
  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <Text style={[styles.compactTime, { color: getTextColor() }]}>{formatTime(currentTime)}</Text>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <Text style={[styles.greeting, { color: getTextColor() }]}>{getGreeting()}</Text>
      <Text style={[styles.time, { color: getTextColor() }]}>{formatTime(currentTime)}</Text>
      <Text style={[styles.date, { color: getSubTextColor() }]}>{formatDate(currentTime)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  compactContainer: {
    // No specific styling needed
  },
  greeting: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 4,
  },
  time: {
    fontSize: 36,
    fontWeight: '300',
    marginBottom: 4,
  },
  date: {
    fontSize: 16,
  },
  compactTime: {
    fontSize: 18,
    fontWeight: '500',
  },
});
