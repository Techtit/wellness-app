import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Define the widget data interface
export interface WidgetData {
  // General data
  lastUpdated?: string;
  
  // Morning Dashboard Widget
  currentTime?: string;
  weatherTemp?: number;
  weatherCondition?: string;
  routineProgress?: number;
  waterCount?: number;
  waterGoal?: number;
  nextAlarmTime?: string;
  currentMood?: string;
  
  // Focus Timer Widget
  focusTimerActive?: boolean;
  focusTimerCompleted?: boolean;
  focusTimeLeft?: number;
  focusDuration?: number;
  
  // Breathing Exercise Widget
  breathingActive?: boolean;
  breathingStep?: string;
  breathingCount?: number;
  
  // Water Tracker Widget
  waterPercentage?: number;
  
  // Routine Progress Widget
  routineCompletedItems?: number;
  routineTotalItems?: number;
  routineNextItem?: string;
  
  // Cognitive Stage Widget
  cognitiveStage?: number;
  currentPhase?: string;
  stageDescription?: string;
  
  // Mood & Gratitude Widget
  hasGratitudeToday?: boolean;
  
  // Smart Alarm Widget
  alarmEnabled?: boolean;
  alarmTime?: string;
  alarmSoon?: boolean;
  minutesUntilAlarm?: number;
  
  // Task Widget
  taskCount?: number;
  taskCompleted?: number;
  nextTaskTitle?: string;
  nextTaskDue?: string;
  
  // Reminder Widget
  reminderCount?: number;
  nextReminderTitle?: string;
  nextReminderTime?: string;
  
  // Habit Tracker Widget
  habitCount?: number;
  habitCompleted?: number;
  longestStreak?: number;
  currentStreak?: number;
  
  // Journal Widget
  journalEntryCount?: number;
  lastJournalDate?: string;
  journalPrompt?: string;
  
  // Badge Progress Widget
  badgeCount?: number;
  badgeUnlocked?: number;
  nextBadgeProgress?: number;
  nextBadgeName?: string;
  newBadgeUnlocked?: boolean;
  
  // Productivity Stats Widget
  focusTimeToday?: number;
  tasksCompletedToday?: number;
  energyLevel?: number;
  
  // Quote Widget
  quoteText?: string;
  quoteAuthor?: string;
  
  // Calendar Widget
  eventCount?: number;
  nextEventTitle?: string;
  nextEventTime?: string;
  
  // Voice Note Widget
  voiceNoteActive?: boolean;
  voiceNoteDuration?: number;
  voiceNoteCount?: number;
  lastVoiceNoteDate?: string;
  
  // Sunlight Sync Widget
  nextSunlightTime?: string;
  sunlightDuration?: number;
  sunlightRemindersEnabled?: boolean;
  
  // Mood Music Widget
  currentMoodPlaylist?: string;
  musicPlaying?: boolean;
  
  // Wind Down Protocol Widget
  windDownSteps?: number;
  windDownCompleted?: number;
  windDownStartTime?: string;
  
  // Voice Assistant Widget
  voiceAssistantEnabled?: boolean;
  voiceAssistantListening?: boolean;
  lastVoiceCommand?: string;
  
  // Any other widget-specific data
  [key: string]: any;
}

/**
 * Updates widget data in native storage for widgets to access
 * @param data The widget data to update
 */
export async function updateWidgetData(data: Partial<WidgetData>): Promise<void> {
  if (Platform.OS === 'web') {
    console.log('Widget data update not supported on web');
    return;
  }
  
  try {
    // First, get existing data
    const existingDataStr = await AsyncStorage.getItem('widgetData');
    const existingData: WidgetData = existingDataStr ? JSON.parse(existingDataStr) : {};
    
    // Merge with new data
    const updatedData = {
      ...existingData,
      ...data,
      lastUpdated: new Date().toISOString()
    };
    
    // Store in AsyncStorage for app use
    await AsyncStorage.setItem('widgetData', JSON.stringify(updatedData));
    
    // On iOS, we would call a native module to update widget data
    // This would require implementing a native module
    if (Platform.OS === 'ios') {
      // Example: await WidgetDataManager.updateWidgetData(updatedData);
      console.log('iOS widget data updated:', updatedData);
    } 
    // On Android, we would use SharedPreferences
    else if (Platform.OS === 'android') {
      // Example: SharedPreferences.setItem('widgetData', JSON.stringify(updatedData));
      console.log('Android widget data updated:', updatedData);
    }
    
    console.log('Widget data updated successfully');
  } catch (error) {
    console.error('Failed to update widget data:', error);
  }
}

/**
 * Refreshes all widgets to pull the latest data
 */
export async function refreshWidgets(): Promise<void> {
  if (Platform.OS === 'web') {
    console.log('Widget refresh not supported on web');
    return;
  }
  
  try {
    // On iOS, we would call a native module to refresh widgets
    if (Platform.OS === 'ios') {
      // Example: await WidgetDataManager.refreshWidgets();
      console.log('iOS widgets refreshed');
    } 
    // On Android, we would send a broadcast to refresh widgets
    else if (Platform.OS === 'android') {
      // Example: NativeModules.WidgetUpdater.refreshWidgets();
      console.log('Android widgets refreshed');
    }
  } catch (error) {
    console.error('Failed to refresh widgets:', error);
  }
}

/**
 * Gets the current widget data
 * @returns The current widget data
 */
export async function getWidgetData(): Promise<WidgetData | null> {
  try {
    const data = await AsyncStorage.getItem('widgetData');
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Failed to get widget data:', error);
    return null;
  }
}

/**
 * Updates task-related widget data
 */
export async function updateTaskWidgetData(): Promise<void> {
  // In a real app, this would pull data from your task store
  // For now, we'll use mock data
  const taskData: Partial<WidgetData> = {
    taskCount: 5,
    taskCompleted: 2,
    nextTaskTitle: "Finish project proposal",
    nextTaskDue: new Date().toISOString()
  };
  
  await updateWidgetData(taskData);
}

/**
 * Updates reminder-related widget data
 */
export async function updateReminderWidgetData(): Promise<void> {
  // In a real app, this would pull data from your reminder store
  // For now, we'll use mock data
  const reminderData: Partial<WidgetData> = {
    reminderCount: 3,
    nextReminderTitle: "Team meeting",
    nextReminderTime: "10:30"
  };
  
  await updateWidgetData(reminderData);
}

/**
 * Updates habit tracker widget data
 */
export async function updateHabitWidgetData(): Promise<void> {
  // In a real app, this would pull data from your habit store
  // For now, we'll use mock data
  const habitData: Partial<WidgetData> = {
    habitCount: 4,
    habitCompleted: 2,
    longestStreak: 7,
    currentStreak: 3
  };
  
  await updateWidgetData(habitData);
}

/**
 * Updates journal widget data
 */
export async function updateJournalWidgetData(): Promise<void> {
  // In a real app, this would pull data from your journal store
  // For now, we'll use mock data
  const journalData: Partial<WidgetData> = {
    journalEntryCount: 12,
    lastJournalDate: new Date().toISOString(),
    journalPrompt: "What's one thing you're grateful for today?"
  };
  
  await updateWidgetData(journalData);
}

/**
 * Updates badge progress widget data
 */
export async function updateBadgeWidgetData(): Promise<void> {
  // In a real app, this would pull data from your badge store
  // For now, we'll use mock data
  const badgeData: Partial<WidgetData> = {
    badgeCount: 15,
    badgeUnlocked: 7,
    nextBadgeProgress: 65,
    nextBadgeName: "Early Bird",
    newBadgeUnlocked: false
  };
  
  await updateWidgetData(badgeData);
}

/**
 * Updates productivity stats widget data
 */
export async function updateProductivityWidgetData(): Promise<void> {
  // In a real app, this would pull data from your productivity store
  // For now, we'll use mock data
  const productivityData: Partial<WidgetData> = {
    focusTimeToday: 120, // in minutes
    tasksCompletedToday: 5,
    energyLevel: 8
  };
  
  await updateWidgetData(productivityData);
}

/**
 * Updates quote widget data
 */
export async function updateQuoteWidgetData(): Promise<void> {
  // In a real app, this would pull data from your quote store
  // For now, we'll use mock data
  const quoteData: Partial<WidgetData> = {
    quoteText: "The only way to do great work is to love what you do.",
    quoteAuthor: "Steve Jobs"
  };
  
  await updateWidgetData(quoteData);
}

/**
 * Updates calendar widget data
 */
export async function updateCalendarWidgetData(): Promise<void> {
  // In a real app, this would pull data from your calendar store
  // For now, we'll use mock data
  const calendarData: Partial<WidgetData> = {
    eventCount: 3,
    nextEventTitle: "Team Meeting",
    nextEventTime: "10:30"
  };
  
  await updateWidgetData(calendarData);
}

/**
 * Updates voice note widget data
 */
export async function updateVoiceNoteWidgetData(): Promise<void> {
  // In a real app, this would pull data from your voice note store
  // For now, we'll use mock data
  const voiceNoteData: Partial<WidgetData> = {
    voiceNoteCount: 8,
    lastVoiceNoteDate: new Date().toISOString(),
    voiceNoteActive: false
  };
  
  await updateWidgetData(voiceNoteData);
}

/**
 * Updates sunlight sync widget data
 */
export async function updateSunlightSyncWidgetData(): Promise<void> {
  // In a real app, this would calculate based on location and time
  // For now, we'll use mock data
  const now = new Date();
  const hour = now.getHours();
  
  let nextTime = '';
  let duration = 15;
  
  if (hour < 7) {
    nextTime = '7:00 AM';
    duration = 20;
  } else if (hour < 11) {
    nextTime = '11:30 AM';
    duration = 15;
  } else if (hour < 15) {
    nextTime = '3:15 PM';
    duration = 15;
  } else if (hour < 18) {
    nextTime = 'Sunset (6:45 PM)';
    duration = 10;
  } else {
    nextTime = 'Tomorrow at 7:00 AM';
    duration = 20;
  }
  
  const sunlightData: Partial<WidgetData> = {
    nextSunlightTime: nextTime,
    sunlightDuration: duration,
    sunlightRemindersEnabled: true
  };
  
  await updateWidgetData(sunlightData);
}

/**
 * Updates mood music widget data
 */
export async function updateMoodMusicWidgetData(mood: string): Promise<void> {
  // In a real app, this would get playlist based on mood
  // For now, we'll use mock data
  let playlist = '';
  
  switch (mood) {
    case 'terrible':
      playlist = 'Calm & Soothing';
      break;
    case 'bad':
      playlist = 'Uplifting Vibes';
      break;
    case 'neutral':
      playlist = 'Balanced Energy';
      break;
    case 'good':
      playlist = 'Good Mood Boost';
      break;
    case 'great':
      playlist = 'Euphoric Mix';
      break;
    default:
      playlist = 'Balanced Energy';
  }
  
  const moodMusicData: Partial<WidgetData> = {
    currentMoodPlaylist: playlist,
    musicPlaying: false
  };
  
  await updateWidgetData(moodMusicData);
}

/**
 * Updates wind down protocol widget data
 */
export async function updateWindDownWidgetData(): Promise<void> {
  // In a real app, this would pull from your wind down protocol store
  // For now, we'll use mock data
  const windDownData: Partial<WidgetData> = {
    windDownSteps: 5,
    windDownCompleted: 2,
    windDownStartTime: '21:00'
  };
  
  await updateWidgetData(windDownData);
}

/**
 * Updates voice assistant widget data
 */
export async function updateVoiceAssistantWidgetData(): Promise<void> {
  // In a real app, this would pull from your voice assistant state
  // For now, we'll use mock data
  const voiceAssistantData: Partial<WidgetData> = {
    voiceAssistantEnabled: true,
    voiceAssistantListening: false,
    lastVoiceCommand: "What's my schedule today?"
  };
  
  await updateWidgetData(voiceAssistantData);
}

/**
 * Updates all widget data at once
 */
export async function updateAllWidgetData(): Promise<void> {
  await Promise.all([
    updateTaskWidgetData(),
    updateReminderWidgetData(),
    updateHabitWidgetData(),
    updateJournalWidgetData(),
    updateBadgeWidgetData(),
    updateProductivityWidgetData(),
    updateQuoteWidgetData(),
    updateCalendarWidgetData(),
    updateVoiceNoteWidgetData(),
    updateSunlightSyncWidgetData(),
    updateMoodMusicWidgetData('neutral'),
    updateWindDownWidgetData(),
    updateVoiceAssistantWidgetData()
  ]);
  
  await refreshWidgets();
}
