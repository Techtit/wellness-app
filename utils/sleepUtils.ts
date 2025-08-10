import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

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
  quality: 'poor' | 'fair' | 'good' | 'very good' | 'excellent';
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
    let quality: 'poor' | 'fair' | 'good' | 'very good' | 'excellent';
    if (sleepEfficiency >= 90 && interruptions <= 1) {
      quality = 'excellent';
    } else if (sleepEfficiency >= 85 && interruptions <= 1) {
      quality = 'very good';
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
    case 'excellent': return 5;
    case 'very good': return 4;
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
    case 'very good':
      return "Very good sleep quality! You should feel refreshed and energized! ✨";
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
    // Return empty array if no stored data exists
    return [];
  } catch (error) {
    console.error('Error loading sleep data:', error);
    return [];
  }
};

export const clearSleepData = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(SLEEP_DATA_KEY);
    console.log('Sleep data cleared successfully');
  } catch (error) {
    console.error('Error clearing sleep data:', error);
  }
};

export const loadMockSleepData = async (): Promise<void> => {
  try {
    const mockData = generateMockSleepData();
    await saveSleepData(mockData);
    console.log('Mock sleep data loaded successfully');
  } catch (error) {
    console.error('Error loading mock sleep data:', error);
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

// Smart alarm functions

export interface AlarmWindow {
  startTime: string; // HH:MM format
  endTime: string; // HH:MM format
}

/**
 * Calculates the optimal wake time within the user's specified window
 * Uses sleep data if available to find light sleep phases
 * @param window - The user's wake time window
 * @param sleepData - Optional recent sleep data for optimization
 * @returns Promise<Date> - The calculated optimal wake time
 */
export const calculateOptimalWakeTime = async (
  window: AlarmWindow,
  sleepData?: SleepData[]
): Promise<Date> => {
  // Determine if we need to schedule for today or tomorrow
  const now = new Date();
  const [startHour, startMinute] = window.startTime.split(':').map(Number);
  
  // Check if the start time has already passed today
  const todayStart = new Date();
  todayStart.setHours(startHour, startMinute, 0, 0);
  
  // If start time has passed today, schedule for tomorrow
  const targetDate = todayStart <= now ? new Date(now.getTime() + 24 * 60 * 60 * 1000) : new Date();
  
  // Parse window times for the target date
  const [endHour, endMinute] = window.endTime.split(':').map(Number);
  
  const startTime = new Date(targetDate);
  startTime.setHours(startHour, startMinute, 0, 0);
  
  const endTime = new Date(targetDate);
  endTime.setHours(endHour, endMinute, 0, 0);
  
  // Handle case where end time is earlier than start time (crosses midnight)
  if (endTime <= startTime) {
    endTime.setDate(endTime.getDate() + 1);
  }
  
  // If we have recent sleep data, try to optimize for light sleep phases
  if (sleepData && sleepData.length > 0) {
    // Analyze recent sleep patterns to predict light sleep periods
    const recentData = sleepData.slice(-7); // Last 7 days
    
    // Calculate average bedtime in minutes from midnight
    const avgBedtime = recentData.reduce((sum, data) => {
      return sum + data.bedtime.getHours() * 60 + data.bedtime.getMinutes();
    }, 0) / recentData.length;
    
    // Predict light sleep phases (approximately every 90 minutes)
    const cycleLength = 90; // minutes
    const lightSleepPhases: Date[] = [];
    
    // Start from 30 minutes after average bedtime (when first light sleep typically occurs)
    let cycleStart = avgBedtime + 30;
    
    // Generate potential light sleep phases within the wake window
    for (let i = 0; i < 10; i++) { // Limit to prevent infinite loop
      const phaseTime = new Date(targetDate);
      const totalMinutes = cycleStart % (24 * 60);
      phaseTime.setHours(Math.floor(totalMinutes / 60), totalMinutes % 60, 0, 0);
      
      // If this phase is within our wake window, add it
      if (phaseTime >= startTime && phaseTime <= endTime) {
        lightSleepPhases.push(new Date(phaseTime));
      }
      
      // If we've passed the end time, break
      if (phaseTime > endTime) break;
      
      cycleStart += cycleLength;
    }
    
    // Return the first light sleep phase in the window
    if (lightSleepPhases.length > 0) {
      return lightSleepPhases[0];
    }
  }
  
  // Fallback: return a time 20 minutes after window start for a gentle wake
  const optimalTime = new Date(startTime);
  optimalTime.setMinutes(optimalTime.getMinutes() + 20);
  
  // Make sure it's still within the window
  return optimalTime <= endTime ? optimalTime : startTime;
};

/**
 * Schedules a smart alarm based on user's alarm window
 * @param alarmWindowStart - Start time in HH:mm format
 * @param alarmWindowEnd - End time in HH:mm format
 * @param sleepData - Optional sleep data for optimization
 * @returns Promise<Date | null> - The scheduled alarm time, or null if failed
 */
export const scheduleSmartAlarm = async (
  alarmWindowStart: string,
  alarmWindowEnd: string,
  sleepData?: SleepData[]
): Promise<Date | null> => {
  try {
    // Create alarm window object
    const alarmWindow: AlarmWindow = {
      startTime: alarmWindowStart,
      endTime: alarmWindowEnd
    };
    
    // Calculate optimal wake time
    const optimalTime = await calculateOptimalWakeTime(alarmWindow, sleepData);
    
    // Cancel any existing smart alarm notifications
    await cancelSmartAlarm();
    
    // Check if optimal time is in the future
    if (optimalTime <= new Date()) {
      console.warn('Calculated optimal time is in the past:', optimalTime);
      return null;
    }
    
    // Calculate seconds until alarm time
    const secondsUntilAlarm = Math.floor((optimalTime.getTime() - Date.now()) / 1000);
    
    if (secondsUntilAlarm <= 0) {
      console.warn('Cannot schedule alarm for past time');
      return null;
    }      // Schedule the actual alarm notification
    const identifier = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Morning Mind Alarm 🌅',
        body: 'Time to wake up and start your day!',
        sound: 'br_1.mp3', // Custom alarm sound
        priority: Notifications.AndroidNotificationPriority.MAX,
        categoryIdentifier: 'alarm',
        data: {
          type: 'SMART_ALARM',
          scheduledFor: optimalTime.toISOString(),
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: secondsUntilAlarm,
        repeats: false,
      },
    });
    
    console.log(`Smart alarm scheduled for ${optimalTime.toLocaleString()} (in ${Math.floor(secondsUntilAlarm / 60)} minutes) with ID: ${identifier}`);
    return optimalTime;
    
  } catch (error) {
    console.error('Error scheduling smart alarm:', error);
    return null;
  }
};

/**
 * Schedules a notification for a specific time (used for snooze)
 * @param alarmTime - The exact time to trigger the alarm
 * @returns Promise<string | null> - The notification identifier, or null if failed
 */
export const scheduleAlarmNotification = async (alarmTime: Date): Promise<string | null> => {
  try {
    // Check if alarm time is in the future
    if (alarmTime <= new Date()) {
      console.warn('Cannot schedule alarm for past time');
      return null;
    }
    
    // Calculate seconds until alarm time
    const secondsUntilAlarm = Math.floor((alarmTime.getTime() - Date.now()) / 1000);
    
    if (secondsUntilAlarm <= 0) {
      console.warn('Cannot schedule alarm for past time');
      return null;
    }
      // Schedule the alarm notification
    const identifier = await Notifications.scheduleNotificationAsync({      content: {
        title: 'Morning Mind Alarm 🌅',
        body: 'Time to wake up and start your day!',
        sound: 'br_1.mp3', // Custom alarm sound
        priority: Notifications.AndroidNotificationPriority.MAX,
        categoryIdentifier: 'alarm',
        data: {
          type: 'SMART_ALARM',
          scheduledFor: alarmTime.toISOString(),
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: secondsUntilAlarm,
        repeats: false,
      },
    });
    
    console.log(`Alarm notification scheduled for ${alarmTime.toLocaleString()} with ID: ${identifier}`);
    return identifier;
    
  } catch (error) {
    console.error('Error scheduling alarm notification:', error);
    return null;
  }
};

/**
 * Cancels all smart alarm notifications
 * @returns Promise<void>
 */
export const cancelSmartAlarm = async (): Promise<void> => {
  try {
    const existingNotifications = await Notifications.getAllScheduledNotificationsAsync();
    const smartAlarmNotifications = existingNotifications.filter(
      notif => notif.content.data?.type === 'smart-alarm'
    );
    
    for (const notification of smartAlarmNotifications) {
      await Notifications.cancelScheduledNotificationAsync(notification.identifier);
    }
    
    console.log('All smart alarms cancelled');
  } catch (error) {
    console.error('Error cancelling smart alarms:', error);
  }
};

/**
 * Gets the next scheduled smart alarm
 * @returns Promise<Date | null> - The next alarm time, or null if none scheduled
 */
export const getNextSmartAlarm = async (): Promise<Date | null> => {
  try {
    const existingNotifications = await Notifications.getAllScheduledNotificationsAsync();
    const smartAlarmNotifications = existingNotifications.filter(
      notif => notif.content.data?.type === 'smart-alarm'
    );
    
    if (smartAlarmNotifications.length === 0) {
      return null;
    }
    
    // Get the earliest scheduled alarm
    const nextAlarm = smartAlarmNotifications.reduce((earliest, current) => {
      const currentTrigger = current.trigger as Notifications.DateTriggerInput;
      const earliestTrigger = earliest.trigger as Notifications.DateTriggerInput;
      
      return new Date(currentTrigger.date) < new Date(earliestTrigger.date) ? current : earliest;
    });
    
    const trigger = nextAlarm.trigger as Notifications.DateTriggerInput;
    return new Date(trigger.date);
    
  } catch (error) {
    console.error('Error getting next smart alarm:', error);
    return null;
  }
};

/**
 * Schedules an alarm for a specific date and time
 * @param alarmDate - The exact date and time for the alarm
 * @returns Promise<string | null> - The notification identifier, or null if failed
 */
export const scheduleAlarmForDate = async (alarmDate: Date): Promise<string | null> => {
  try {
    console.log('=== SCHEDULE ALARM FOR DATE ===');
    console.log('Target alarm time:', alarmDate.toLocaleString());
    console.log('Current time:', new Date().toLocaleString());
    
    // Check if alarm time is in the future
    if (alarmDate <= new Date()) {
      console.warn('Cannot schedule alarm for past time:', alarmDate.toLocaleString());
      console.warn('Current time:', new Date().toLocaleString());
      return null;
    }
    
    // Calculate seconds until alarm time
    const secondsUntilAlarm = Math.floor((alarmDate.getTime() - Date.now()) / 1000);
    console.log('Seconds until alarm:', secondsUntilAlarm);
    console.log('Minutes until alarm:', Math.floor(secondsUntilAlarm / 60));
    
    if (secondsUntilAlarm <= 0) {
      console.warn('Cannot schedule alarm for past time - seconds calculation failed');
      return null;
    }    // Schedule the alarm notification
    const identifier = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Morning Mind Alarm 🌅',
        body: 'Time to wake up and start your day!',
        sound: 'br_1.mp3', // Custom alarm sound
        priority: Notifications.AndroidNotificationPriority.MAX,
        categoryIdentifier: 'alarm',
        data: {
          type: 'SMART_ALARM',
          scheduledFor: alarmDate.toISOString(),
          isRecurring: false,
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: secondsUntilAlarm,
        repeats: false,
      },
    });
    
    console.log(`✅ Alarm scheduled for specific date: ${alarmDate.toLocaleString()} with ID: ${identifier}`);
    return identifier;
    
  } catch (error) {
    console.error('Error scheduling alarm for specific date:', error);
    return null;
  }
};

/**
 * Gets the next valid wake day based on user preferences
 * @param wakeDays - Array of valid wake days (0 = Sunday, 1 = Monday, etc.)
 * @param fromDate - The date to start checking from (default: today)
 * @returns Date - The next valid wake date
 */
export const getNextWakeDay = (wakeDays: number[], fromDate: Date = new Date()): Date => {
  if (!wakeDays || wakeDays.length === 0) {
    // If no specific wake days, default to every day (tomorrow)
    const tomorrow = new Date(fromDate);
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow;
  }
  
  const tomorrow = new Date(fromDate);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  // Find the next valid wake day
  for (let i = 0; i < 7; i++) {
    const checkDate = new Date(tomorrow);
    checkDate.setDate(checkDate.getDate() + i);
    const dayOfWeek = checkDate.getDay();
    
    if (wakeDays.includes(dayOfWeek)) {
      return checkDate;
    }
  }
  
  // Fallback: return tomorrow if no valid days found
  return tomorrow;
};

/**
 * Schedules recurring daily alarms based on user preferences
 * @param alarmWindowStart - Start time in HH:mm format
 * @param alarmWindowEnd - End time in HH:mm format
 * @param wakeDays - Array of valid wake days (0 = Sunday, 1 = Monday, etc.)
 * @param daysToSchedule - Number of days ahead to schedule (default: 7)
 * @param sleepData - Optional sleep data for optimization
 * @returns Promise<Date[]> - Array of scheduled alarm times
 */
export const scheduleRecurringSmartAlarms = async (
  alarmWindowStart: string,
  alarmWindowEnd: string,
  wakeDays: number[],
  daysToSchedule: number = 7,
  sleepData?: SleepData[]
): Promise<Date[]> => {
  try {
    // Cancel existing alarms first
    await cancelSmartAlarm();
    
    const scheduledTimes: Date[] = [];
    const alarmWindow: AlarmWindow = {
      startTime: alarmWindowStart,
      endTime: alarmWindowEnd
    };
    
    let currentDate = new Date();
    let scheduledDays = 0;
    
    // Schedule alarms for the next valid days
    while (scheduledDays < daysToSchedule) {
      const nextWakeDay = getNextWakeDay(wakeDays, currentDate);
      
      // Calculate optimal time for this specific day
      const optimalTime = await calculateOptimalWakeTimeForDate(
        alarmWindow, 
        nextWakeDay, 
        sleepData
      );
      
      // Only schedule if the time is in the future
      if (optimalTime > new Date()) {
        const identifier = await scheduleAlarmForDate(optimalTime);
        
        if (identifier) {
          scheduledTimes.push(optimalTime);
          console.log(`Recurring alarm ${scheduledDays + 1} scheduled for ${optimalTime.toLocaleString()}`);
        }
      }
      
      // Move to the day after this scheduled day
      currentDate = new Date(nextWakeDay);
      currentDate.setDate(currentDate.getDate() + 1);
      scheduledDays++;
    }
    
    return scheduledTimes;
    
  } catch (error) {
    console.error('Error scheduling recurring alarms:', error);
    return [];
  }
};

/**
 * Calculates optimal wake time for a specific date
 * @param window - The user's wake time window
 * @param targetDate - The specific date to schedule for
 * @param sleepData - Optional recent sleep data for optimization
 * @returns Promise<Date> - The calculated optimal wake time
 */
export const calculateOptimalWakeTimeForDate = async (
  window: AlarmWindow,
  targetDate: Date,
  sleepData?: SleepData[]
): Promise<Date> => {
  console.log('=== CALCULATE OPTIMAL WAKE TIME FOR DATE ===');
  console.log('Target date:', targetDate.toLocaleDateString());
  console.log('Window:', window.startTime, '-', window.endTime);
  
  // Parse window times for the target date
  const [startHour, startMinute] = window.startTime.split(':').map(Number);
  const [endHour, endMinute] = window.endTime.split(':').map(Number);
  
  const startTime = new Date(targetDate);
  startTime.setHours(startHour, startMinute, 0, 0);
  
  const endTime = new Date(targetDate);
  endTime.setHours(endHour, endMinute, 0, 0);
  
  console.log('Initial start time:', startTime.toLocaleString());
  console.log('Initial end time:', endTime.toLocaleString());
  
  // Handle case where end time is earlier than start time (crosses midnight)
  if (endTime <= startTime) {
    endTime.setDate(endTime.getDate() + 1);
    console.log('End time adjusted for next day:', endTime.toLocaleString());
  }
  
  // If we have recent sleep data, try to optimize for light sleep phases
  if (sleepData && sleepData.length > 0) {
    console.log('Using sleep data optimization...');
    // Analyze recent sleep patterns to predict light sleep periods
    const recentData = sleepData.slice(-7); // Last 7 days
    
    // Calculate average bedtime in minutes from midnight
    const avgBedtime = recentData.reduce((sum, data) => {
      return sum + data.bedtime.getHours() * 60 + data.bedtime.getMinutes();
    }, 0) / recentData.length;
    
    // Predict light sleep phases (approximately every 90 minutes)
    const cycleLength = 90; // minutes
    const lightSleepPhases: Date[] = [];
    
    // Start from 30 minutes after average bedtime (when first light sleep typically occurs)
    let cycleStart = avgBedtime + 30;
    
    // Generate potential light sleep phases within the wake window
    for (let i = 0; i < 10; i++) { // Limit to prevent infinite loop
      const phaseTime = new Date(targetDate);
      const totalMinutes = cycleStart % (24 * 60);
      phaseTime.setHours(Math.floor(totalMinutes / 60), totalMinutes % 60, 0, 0);
      
      // If this phase is within our wake window, add it
      if (phaseTime >= startTime && phaseTime <= endTime) {
        lightSleepPhases.push(new Date(phaseTime));
      }
      
      // If we've passed the end time, break
      if (phaseTime > endTime) break;
      
      cycleStart += cycleLength;
    }
    
    // Return the first light sleep phase in the window
    if (lightSleepPhases.length > 0) {
      console.log('Using optimized light sleep phase:', lightSleepPhases[0].toLocaleString());
      return lightSleepPhases[0];
    }
  }
  
  console.log('No sleep data available, using fallback calculation...');
  // Fallback: return a time 20 minutes after window start for a gentle wake
  const optimalTime = new Date(startTime);
  optimalTime.setMinutes(optimalTime.getMinutes() + 20);
  
  console.log('Calculated optimal time (start + 20min):', optimalTime.toLocaleString());
  console.log('End time limit:', endTime.toLocaleString());
  
  // Make sure it's still within the window
  const finalTime = optimalTime <= endTime ? optimalTime : startTime;
  console.log('Final alarm time:', finalTime.toLocaleString());
  
  return finalTime;
};

/**
 * Schedules the next day's alarm automatically (used after dismiss)
 * @param alarmWindowStart - Start time in HH:mm format
 * @param alarmWindowEnd - End time in HH:mm format
 * @param wakeDays - Array of valid wake days (0 = Sunday, 1 = Monday, etc.)
 * @param sleepData - Optional sleep data for optimization
 * @returns Promise<Date | null> - The scheduled alarm time, or null if failed
 */
export const scheduleNextDayAlarm = async (
  alarmWindowStart: string,
  alarmWindowEnd: string,
  wakeDays: number[],
  sleepData?: SleepData[]
): Promise<Date | null> => {
  try {
    const nextWakeDay = getNextWakeDay(wakeDays);
    
    const alarmWindow: AlarmWindow = {
      startTime: alarmWindowStart,
      endTime: alarmWindowEnd
    };
    
    const optimalTime = await calculateOptimalWakeTimeForDate(
      alarmWindow, 
      nextWakeDay, 
      sleepData
    );
    
    const identifier = await scheduleAlarmForDate(optimalTime);
    
    if (identifier) {
      console.log(`Next day alarm scheduled for ${optimalTime.toLocaleString()}`);
      return optimalTime;
    }
    
    return null;
    
  } catch (error) {
    console.error('Error scheduling next day alarm:', error);
    return null;
  }
};

/**
 * Gets a summary of the current alarm configuration
 * @param userPreferences - User's alarm preferences
 * @param alarmStatus - Current alarm status from store
 * @returns Object with alarm summary information
 */
export const getAlarmSummary = (userPreferences: any, alarmStatus: any) => {
  if (!userPreferences.enableSmartWakeup) {
    return {
      status: 'disabled',
      description: 'Smart Alarm is disabled',
      nextAlarm: null,
      type: 'none'
    };
  }
  
  const isRecurring = userPreferences.enableRecurringAlarms;
  const hasValidWindow = userPreferences.alarmWindowStart && userPreferences.alarmWindowEnd;
  
  if (!hasValidWindow) {
    return {
      status: 'incomplete',
      description: 'Please set wake time window',
      nextAlarm: null,
      type: 'none'
    };
  }
  
  const nextAlarmTime = alarmStatus?.nextAlarmTime ? new Date(alarmStatus.nextAlarmTime) : null;
  
  return {
    status: alarmStatus?.isScheduled ? 'active' : 'inactive',
    description: isRecurring ? 'Daily recurring alarms' : 'Single alarm scheduled',
    nextAlarm: nextAlarmTime,
    type: isRecurring ? 'recurring' : 'single',
    window: `${userPreferences.alarmWindowStart} - ${userPreferences.alarmWindowEnd}`
  };
};

/**
 * Formats wake days array into readable string
 * @param wakeDays - Array of wake days (0 = Sunday, 1 = Monday, etc.)
 * @returns Formatted string of wake days
 */
export const formatWakeDays = (wakeDays: number[]): string => {
  if (!wakeDays || wakeDays.length === 0) {
    return 'Every day';
  }
  
  if (wakeDays.length === 7) {
    return 'Every day';
  }
  
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  
  // Check for common patterns
  const weekdays = [1, 2, 3, 4, 5];
  const weekends = [0, 6];
  
  const isWeekdays = weekdays.every(day => wakeDays.includes(day)) && 
                   weekends.every(day => !wakeDays.includes(day));
  const isWeekends = weekends.every(day => wakeDays.includes(day)) && 
                    weekdays.every(day => !wakeDays.includes(day));
  
  if (isWeekdays) {
    return 'Weekdays';
  }
  
  if (isWeekends) {
    return 'Weekends';
  }
  
  // Return individual days
  return wakeDays
    .sort()
    .map(day => dayNames[day])
    .join(', ');
};
