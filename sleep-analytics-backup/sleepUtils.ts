import AsyncStorage from '@react-native-async-storage/async-storage';

export interface SleepData {
  date: string; // ISO date string (YYYY-MM-DD)
  bedtime: Date;
  wakeTime: Date;
  totalSleep: number; // minutes
  deepSleep: number; // minutes
  lightSleep: number; // minutes
  remSleep: number; // minutes
  interruptions: number;
  sleepEfficiency: number; // percentage (0-100)
  motionData?: number[]; // motion sensor readings (for future implementation)
  quality: 'poor' | 'fair' | 'good' | 'excellent';
}

export interface SleepDebt {
  current: number; // minutes
  trend: 'improving' | 'worsening' | 'stable';
  weeklyAverage: number; // minutes
}

export interface SleepTrend {
  date: string;
  totalSleep: number;
  quality: number; // 1-4 scale
  efficiency: number;
}

// Storage keys
const SLEEP_DATA_KEY = 'sleep_data';
const SLEEP_PREFERENCES_KEY = 'sleep_preferences';

// Sleep preferences
export interface SleepPreferences {
  idealSleepDuration: number; // minutes (default: 480 = 8 hours)
  bedtimeTarget: string; // HH:MM format
  wakeTimeTarget: string; // HH:MM format
}

// Generate mock sleep data for the past 7 days
export const generateMockSleepData = (): SleepData[] => {
  const mockData: SleepData[] = [];
  const today = new Date();
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    // Mock bedtime between 22:00-24:00
    const bedtime = new Date(date);
    bedtime.setHours(22 + Math.random() * 2, Math.random() * 60, 0, 0);
    
    // Mock wake time between 6:00-8:00
    const wakeTime = new Date(date);
    wakeTime.setDate(wakeTime.getDate() + 1);
    wakeTime.setHours(6 + Math.random() * 2, Math.random() * 60, 0, 0);
    
    // Calculate total sleep
    const totalSleep = Math.floor((wakeTime.getTime() - bedtime.getTime()) / (1000 * 60));
    
    // Mock sleep stages (should add up to total sleep)
    const deepSleepRatio = 0.15 + Math.random() * 0.1; // 15-25%
    const remSleepRatio = 0.20 + Math.random() * 0.1; // 20-30%
    const lightSleepRatio = 1 - deepSleepRatio - remSleepRatio;
    
    const deepSleep = Math.floor(totalSleep * deepSleepRatio);
    const remSleep = Math.floor(totalSleep * remSleepRatio);
    const lightSleep = totalSleep - deepSleep - remSleep;
    
    // Mock interruptions (0-5)
    const interruptions = Math.floor(Math.random() * 6);
    
    // Calculate sleep efficiency
    const sleepEfficiency = Math.max(70, Math.min(98, 90 + (Math.random() - 0.5) * 20));
    
    // Determine quality based on efficiency and interruptions
    let quality: 'poor' | 'fair' | 'good' | 'excellent';
    if (sleepEfficiency >= 90 && interruptions <= 1) {
      quality = 'excellent';
    } else if (sleepEfficiency >= 80 && interruptions <= 2) {
      quality = 'good';
    } else if (sleepEfficiency >= 70 && interruptions <= 3) {
      quality = 'fair';
    } else {
      quality = 'poor';
    }
    
    mockData.push({
      date: date.toISOString().split('T')[0],
      bedtime,
      wakeTime,
      totalSleep,
      deepSleep,
      lightSleep,
      remSleep,
      interruptions,
      sleepEfficiency,
      quality,
    });
  }
  
  return mockData;
};

// Calculate sleep debt
export const calculateSleepDebt = (sleepData: SleepData[], idealDuration: number = 480): SleepDebt => {
  if (sleepData.length === 0) {
    return { current: 0, trend: 'stable', weeklyAverage: 0 };
  }
  
  let totalDebt = 0;
  const dailyDebts: number[] = [];
  
  sleepData.forEach(data => {
    const debt = Math.max(0, idealDuration - data.totalSleep);
    totalDebt += debt;
    dailyDebts.push(debt);
  });
  
  const weeklyAverage = totalDebt / sleepData.length;
  
  // Calculate trend
  let trend: 'improving' | 'worsening' | 'stable' = 'stable';
  if (dailyDebts.length >= 3) {
    const recentAvg = dailyDebts.slice(-3).reduce((a, b) => a + b, 0) / 3;
    const earlierAvg = dailyDebts.slice(0, -3).reduce((a, b) => a + b, 0) / (dailyDebts.length - 3);
    
    if (recentAvg < earlierAvg - 10) {
      trend = 'improving';
    } else if (recentAvg > earlierAvg + 10) {
      trend = 'worsening';
    }
  }
  
  return {
    current: totalDebt,
    trend,
    weeklyAverage
  };
};

// Get 7-day sleep trends
export const getSleepTrends = (sleepData: SleepData[]): SleepTrend[] => {
  return sleepData.map(data => ({
    date: data.date,
    totalSleep: data.totalSleep,
    quality: getQualityScore(data.quality),
    efficiency: data.sleepEfficiency
  }));
};

// Convert quality string to numeric score
export const getQualityScore = (quality: string): number => {
  switch (quality) {
    case 'excellent': return 4;
    case 'good': return 3;
    case 'fair': return 2;
    case 'poor': return 1;
    default: return 2;
  }
};

// Format sleep duration to HH:MM
export const formatSleepDuration = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins.toString().padStart(2, '0')}m`;
};

// Format time to HH:MM
export const formatTime = (date: Date): string => {
  return date.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit', 
    hour12: false 
  });
};

// Get sleep quality message
export const getSleepQualityMessage = (quality: string, efficiency: number): string => {
  switch (quality) {
    case 'excellent':
      return "Outstanding sleep! You're well-rested and ready to conquer the day! 🌟";
    case 'good':
      return efficiency > 85 
        ? "Great sleep quality! You should feel refreshed and energized! ✨"
        : "Good sleep with room for improvement. Try a consistent bedtime routine! 😊";
    case 'fair':
      return "Decent sleep, but you could use some optimization. Consider your sleep environment! 💤";
    case 'poor':
      return "Your sleep needs attention. Try relaxation techniques before bed! 🌙";
    default:
      return "Track your sleep to get personalized insights! 📊";
  }
};

// Get sleep debt message
export const getSleepDebtMessage = (debt: SleepDebt): string => {
  if (debt.current === 0) {
    return "Perfect! You're caught up on sleep! 🎯";
  } else if (debt.current < 60) {
    return "Minor sleep debt. One good night will fix this! 😴";
  } else if (debt.current < 180) {
    return "Moderate sleep debt. Consider an earlier bedtime! ⏰";
  } else {
    return "Significant sleep debt. Prioritize rest this week! 🚨";
  }
};

// Storage functions
export const saveSleepData = async (data: SleepData[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(SLEEP_DATA_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving sleep data:', error);
  }
};

export const loadSleepData = async (): Promise<SleepData[]> => {
  try {
    const data = await AsyncStorage.getItem(SLEEP_DATA_KEY);
    if (data) {
      const parsed = JSON.parse(data);
      // Convert date strings back to Date objects
      return parsed.map((item: any) => ({
        ...item,
        bedtime: new Date(item.bedtime),
        wakeTime: new Date(item.wakeTime)
      }));
    }
    // Return mock data if no stored data exists
    return generateMockSleepData();
  } catch (error) {
    console.error('Error loading sleep data:', error);
    return generateMockSleepData();
  }
};

export const saveSleepPreferences = async (prefs: SleepPreferences): Promise<void> => {
  try {
    await AsyncStorage.setItem(SLEEP_PREFERENCES_KEY, JSON.stringify(prefs));
  } catch (error) {
    console.error('Error saving sleep preferences:', error);
  }
};

export const loadSleepPreferences = async (): Promise<SleepPreferences> => {
  try {
    const data = await AsyncStorage.getItem(SLEEP_PREFERENCES_KEY);
    if (data) {
      return JSON.parse(data);
    }
    // Default preferences
    return {
      idealSleepDuration: 480, // 8 hours
      bedtimeTarget: "22:30",
      wakeTimeTarget: "06:30"
    };
  } catch (error) {
    console.error('Error loading sleep preferences:', error);
    return {
      idealSleepDuration: 480,
      bedtimeTarget: "22:30",
      wakeTimeTarget: "06:30"
    };
  }
};
