import { DayPhase, UserPreferences } from '@/types';

export function getTimeOfDay(date: Date): 'morning' | 'afternoon' | 'evening' | 'night' {
  const hours = date.getHours();
  
  if (hours >= 5 && hours < 12) {
    return 'morning';
  } else if (hours >= 12 && hours < 17) {
    return 'afternoon';
  } else if (hours >= 17 && hours < 19.5) { // 7:30 PM
    return 'evening';
  } else {
    return 'night';
  }
}

export function getGreeting(date: Date): string {
  const timeOfDay = getTimeOfDay(date);
  
  switch (timeOfDay) {
    case 'morning':
      return 'Good morning';
    case 'afternoon':
      return 'Good afternoon';
    case 'evening':
      return 'Good evening';
    case 'night':
      return 'Good night';
    default:
      return 'Hello';
  }
}

export function getTimeUntil(targetTime: string): number {
  const now = new Date();
  const [targetHours, targetMinutes] = targetTime.split(':').map(Number);
  
  const targetDate = new Date();
  targetDate.setHours(targetHours, targetMinutes, 0, 0);
  
  // If target time is in the past, set it for tomorrow
  if (targetDate < now) {
    targetDate.setDate(targetDate.getDate() + 1);
  }
  
  return Math.floor((targetDate.getTime() - now.getTime()) / 60000); // Return minutes
}

export function getTodayISODate(): string {
  const date = new Date();
  return date.toISOString().split('T')[0];
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
}

export function isWorkDay(userPreferences: UserPreferences): boolean {
  const now = new Date();
  const currentDayOfWeek = now.getDay(); // 0 = Sunday, 1 = Monday, etc.
  
  return userPreferences.workDays.includes(currentDayOfWeek);
}

export function getCurrentDayPhase(userPreferences: UserPreferences): DayPhase {
  const now = new Date();
  const currentHour = now.getHours();
  const currentMinutes = now.getMinutes();
  const currentTimeInMinutes = currentHour * 60 + currentMinutes;
  
  // Convert time strings to minutes since midnight
  const parseTimeToMinutes = (timeStr: string) => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  };
  
  const morningStartMinutes = parseTimeToMinutes(userPreferences.wakeTimeWindow.start);
  const workStartMinutes = parseTimeToMinutes(userPreferences.workTimeWindow.start);
  const eveningStartMinutes = parseTimeToMinutes(userPreferences.eveningTimeWindow.start);
  const nightStartMinutes = 19.5 * 60; // 7:30 PM in minutes
  const noonStartMinutes = parseTimeToMinutes(userPreferences.noonTimeWindow.start);
  const noonEndMinutes = parseTimeToMinutes(userPreferences.noonTimeWindow.end);
  
  // Check current day of week (0 = Sunday, 1 = Monday, etc.)
  const currentDayOfWeek = now.getDay();
  
  // Check if today is a work day
  const isWorkDay = userPreferences.workDays.includes(currentDayOfWeek);
  
  // Debug logging
  console.log(`Phase Detection: Current time: ${currentHour}:${currentMinutes.toString().padStart(2, '0')}, Work day: ${isWorkDay}`);
  
  // If it's a work day, use the normal phases
  if (isWorkDay) {
    if (currentTimeInMinutes >= morningStartMinutes && currentTimeInMinutes < workStartMinutes) {
      console.log(`Phase Detection: Morning phase (${morningStartMinutes/60}:${(morningStartMinutes%60).toString().padStart(2, '0')} - ${workStartMinutes/60}:${(workStartMinutes%60).toString().padStart(2, '0')})`);
      return 'morning';
    } else if (currentTimeInMinutes >= workStartMinutes && currentTimeInMinutes < eveningStartMinutes) {
      console.log(`Phase Detection: Work phase (${workStartMinutes/60}:${(workStartMinutes%60).toString().padStart(2, '0')} - ${eveningStartMinutes/60}:${(eveningStartMinutes%60).toString().padStart(2, '0')})`);
      return 'work';
    } else if (currentTimeInMinutes >= eveningStartMinutes && currentTimeInMinutes < nightStartMinutes) {
      console.log(`Phase Detection: Evening phase (${eveningStartMinutes/60}:${(eveningStartMinutes%60).toString().padStart(2, '0')} - ${nightStartMinutes/60}:${(nightStartMinutes%60).toString().padStart(2, '0')})`);
      return 'evening';
    } else {
      console.log(`Phase Detection: Night phase (outside other times)`);
      return 'night';
    }
  } 
  // If it's not a work day and noon mode is enabled, use noon phase during the day
  else if (userPreferences.enableNoonMode) {
    if (currentTimeInMinutes >= morningStartMinutes && currentTimeInMinutes < noonStartMinutes) {
      console.log(`Phase Detection: Morning phase (non-work day) (${morningStartMinutes/60}:${(morningStartMinutes%60).toString().padStart(2, '0')} - ${noonStartMinutes/60}:${(noonStartMinutes%60).toString().padStart(2, '0')})`);
      return 'morning';
    } else if (currentTimeInMinutes >= noonStartMinutes && currentTimeInMinutes < noonEndMinutes) {
      console.log(`Phase Detection: Noon phase (${noonStartMinutes/60}:${(noonStartMinutes%60).toString().padStart(2, '0')} - ${noonEndMinutes/60}:${(noonEndMinutes%60).toString().padStart(2, '0')})`);
      return 'noon';
    } else if (currentTimeInMinutes >= noonEndMinutes && currentTimeInMinutes < nightStartMinutes) {
      console.log(`Phase Detection: Evening phase (non-work day) (${noonEndMinutes/60}:${(noonEndMinutes%60).toString().padStart(2, '0')} - ${nightStartMinutes/60}:${(nightStartMinutes%60).toString().padStart(2, '0')})`);
      return 'evening';
    } else {
      console.log(`Phase Detection: Night phase (non-work day, outside other times)`);
      return 'night';
    }
  }
  // If noon mode is disabled, just use morning and evening on non-work days
  else {
    if (currentTimeInMinutes >= morningStartMinutes && currentTimeInMinutes < eveningStartMinutes) {
      console.log(`Phase Detection: Morning phase (non-work day, no noon) (${morningStartMinutes/60}:${(morningStartMinutes%60).toString().padStart(2, '0')} - ${eveningStartMinutes/60}:${(eveningStartMinutes%60).toString().padStart(2, '0')})`);
      return 'morning';
    } else if (currentTimeInMinutes >= eveningStartMinutes && currentTimeInMinutes < nightStartMinutes) {
      console.log(`Phase Detection: Evening phase (non-work day, no noon) (${eveningStartMinutes/60}:${(eveningStartMinutes%60).toString().padStart(2, '0')} - ${nightStartMinutes/60}:${(nightStartMinutes%60).toString().padStart(2, '0')})`);
      return 'evening';
    } else {
      console.log(`Phase Detection: Night phase (non-work day, no noon, outside other times)`);
      return 'night';
    }
  }
}
