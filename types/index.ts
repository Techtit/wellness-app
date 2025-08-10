import { ReactNode } from 'react';

export type CognitiveStage = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type DayPhase = 'morning' | 'work' | 'evening' | 'night' | 'noon';

export interface TimeWindow {
  start: string;
  end: string;
}

export interface PhysicalMetrics {
  height?: number; // in cm
  weight?: number; // in kg
  age?: number;
  sex?: 'female' | 'male' | 'non-binary' | 'prefer-not-to-say';
  activityLevel?: 'sedentary' | 'light' | 'moderate' | 'active' | 'very-active';
  healthGoals?: string[]; // e.g., 'weight-loss', 'muscle-gain', 'better-sleep', etc.
  bmi?: number; // calculated from height and weight
}

export interface PeriodTracking {
  cycleLength: number; // in days
  periodLength: number; // in days
  lastPeriodStartDate: string; // ISO date string
  symptoms?: PeriodSymptom[]; // array of symptoms
  predictedNextPeriod?: string; // ISO date string
  currentPhase?: 'menstrual' | 'follicular' | 'ovulatory' | 'luteal';
  notes?: string;
}

export interface PeriodSymptom {
  date: string; // ISO date string
  type: 'cramps' | 'headache' | 'bloating' | 'fatigue' | 'mood-swings' | 'tender-breasts' | 'acne' | 'other';
  severity: 'mild' | 'moderate' | 'severe';
  notes?: string;
}

export interface PeriodDay {
  date: string; // ISO date string
  dayOfCycle: number;
  phase: 'menstrual' | 'follicular' | 'ovulatory' | 'luteal';
  symptoms: PeriodSymptom[];
  notes?: string;
}

export interface UserPreferences {
  name: string;
  email?: string; // Optional email field
  wakeTimeWindow: TimeWindow;
  workTimeWindow: TimeWindow;
  eveningTimeWindow: TimeWindow;
  nightTimeWindow: TimeWindow;
  noonTimeWindow: TimeWindow;
  wakeDays: number[];
  workDays: number[];
  defaultCognitiveStage: number;
  enableWeatherAlerts: boolean;
  enableAIInsights: boolean;
  dailyWaterGoal: number;
  focusTimerDuration: number;
  breakDuration: number;
  enableBreathingReminders: boolean;
  enableVoiceGuidance: boolean;
  preferredMeditationDuration: number;
  journalReminders: boolean;
  enableAutomaticPhaseTransition: boolean;
  enableLunchReminder: boolean;
  lunchTime: string;
  lunchDuration: number;
  enableWorkBreakReminders: boolean;
  enableProductivityTracking: boolean;
  workStartReminder: boolean;
  workEndReminder: boolean;
  meetingPreparationTime: number;
  enableNoonMode: boolean;
  leisureActivitiesEnabled: boolean;
  outdoorActivitiesPreferred: boolean;
  socialActivitiesPreferred: boolean;
  enableBadges: boolean;
  showBadgeProgress: boolean;
  // New alarm-specific preferences
  enableSmartWakeup: boolean;
  enableGentleWakeup: boolean;
  enableAlarmVibration: boolean;
  enableRecurringAlarms: boolean;
  alarmWindowStart: string;
  alarmWindowEnd: string;
  // New preferences for additional features
  enableSunlightReminders?: boolean;
  enableMoodMusicSync?: boolean;
  preferredMusicService?: 'spotify' | 'apple' | 'youtube';
  enableVoiceAssistant?: boolean;
  voiceAssistantWakeWord?: string;
  enableWindDownProtocol?: boolean;
  windDownStartTime?: string;
  windDownDuration?: number;
  enableVoiceJournal?: boolean;
  // Physical metrics and period tracking
  physicalMetrics?: PhysicalMetrics;
  enablePeriodTracking?: boolean;
  periodTracking?: PeriodTracking;
  // New preferences for mind check-in
  enableMindCheckInReminders?: boolean;
  mindCheckInFrequency?: 'daily' | 'twice-daily' | 'morning-evening' | 'as-needed';
  enableHapticFeedback?: boolean;
}

export interface WeatherData {
  temperature: number;
  condition: string;
  icon: string;
  forecast: {
    high: number;
    low: number;
  };
  // Enhanced weather data
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  windDirection: string;
  pressure: number;
  visibility: number;
  uvIndex: number;
  chanceOfRain: number;
  chanceOfSnow: number;
  hourlyForecast: HourlyForecast[];
  alerts: WeatherAlert[];
  airQuality?: AirQuality;
  threeDayForecast: DayForecast[];
}

export interface HourlyForecast {
  time: string;
  temperature: number;
  condition: string;
  icon: string;
  chanceOfRain: number;
  chanceOfSnow: number;
}

export interface WeatherAlert {
  headline: string;
  msgtype: string;
  severity: string;
  urgency: string;
  areas: string;
  category: string;
  certainty: string;
  event: string;
  note: string;
  effective: string;
  expires: string;
  desc: string;
  instruction: string;
}

export interface AirQuality {
  pm2_5: number;
  pm10: number;
  usEpaIndex: number;
  gbDefraIndex: number;
}

export interface DayForecast {
  date: string;
  high: number;
  low: number;
  condition: string;
  icon: string;
  chanceOfRain: number;
  chanceOfSnow: number;
}

export interface AIInsight {
  id: string;
  type: 'weather' | 'productivity' | 'health' | 'quote' | 'science' | 'tip' | 'affirmation' | 'focus' | 'leisure';
  title?: string;
  content?: string;
  text?: string; // For backward compatibility with aiUtils.ts
  source?: string;
  date?: string;
  createdAt?: string; // For backward compatibility with aiUtils.ts
  phase?: DayPhase;
  saved?: boolean;
}

export interface RoutineItem {
  id: string;
  title: string;
  description?: string;
  category: 'wellness' | 'productivity' | 'nutrition' | 'selfcare' | 'leisure' | 'social' | 'creative';
  phase: DayPhase;
  duration: number;
  completed: boolean;
  icon?: string;
}

export interface DailyRoutine {
  id: string;
  date: string;
  phase: DayPhase;
  items: RoutineItem[];
  completedItems: number;
}

export interface MoodEntry {
  date: string;
  mood: 'terrible' | 'bad' | 'neutral' | 'good' | 'great';
  notes?: string;
}

export interface GratitudeEntry {
  id: string;
  date: string;
  content: string;
}

export interface WaterLog {
  date: string;
  count: number;
}

export interface SleepQuality {
  date: string;
  rating: number;
  notes?: string;
}

export interface DailyQuote {
  text: string;
  author: string;
  category: string;
}

export interface FocusSession {
  id: string;
  date: string;
  duration: number;
  completed: boolean;
  task?: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  content: string;
  promptId: string;
  mood?: 'terrible' | 'bad' | 'neutral' | 'good' | 'great';
  voiceRecording?: string; // URL or path to voice recording file
  transcriptionSource?: 'voice' | 'text'; // Indicates if entry was transcribed from voice
}

export interface Affirmation {
  id: string;
  text: string;
  category: string;
}

export interface BriefingItem {
  id: string;
  type: 'weather' | 'calendar' | 'task' | 'news' | 'quote' | 'notification'; // Added 'notification'
  title: string;
  content?: string; // Optional for news items
  summary?: string; // Added for news items
  source?: string; // Added for news items
  time?: string; // Added for news items
  priority?: 'high' | 'medium' | 'low'; // Optional for non-task items
  category?: string; // Added optional category property
}

export interface MeditationSession {
  id: string;
  date: string;
  duration: number;
  completed: boolean;
  type?: 'breathing' | 'body-scan' | 'mindfulness' | 'guided';
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  category: string;
  date: string;
}

export interface WorkTask {
  id: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
  dueDate?: string; // Allow dueDate to be optional
  category: 'work' | 'personal' | 'health' | 'learning';
  estimatedDuration?: number; // Added estimatedDuration
}

export interface EveningReflection {
  id: string;
  date: string;
  accomplishments: string[];
  challenges: string[];
  gratitude: string;
  tomorrowPlan: string;
}

export interface SleepPreparation {
  id: string;
  date: string;
  steps: string[];
  completedSteps: string[];
}

export interface WorkBreak {
  id: string;
  date: string;
  startTime: string;
  duration: number;
  type: 'coffee' | 'walk' | 'stretch' | 'social';
  completed: boolean;
}

export interface ProductivityMetric {
  date: string;
  focusTime: number;
  tasksCompleted: number;
  distractions: number;
  energyLevel: number;
}

export interface WorkMeeting {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  participants: string[];
  notes: string;
  completed: boolean;
}

export interface LunchBreak {
  id: string;
  date: string;
  startTime: string;
  duration: number;
  withColleagues: boolean;
  completed: boolean;
}

export interface LeisureActivity {
  id: string;
  title: string;
  description: string;
  category: 'outdoor' | 'indoor' | 'social' | 'creative' | 'relaxation';
  duration: number;
  weatherDependent: boolean;
  completed: boolean;
}

export interface NoonReflection {
  id: string;
  date: string;
  mood: 'terrible' | 'bad' | 'neutral' | 'good' | 'great';
  activities: string[];
  insights: string;
}

export interface EveningNewsItem {
  id: string;
  title: string;
  summary?: string; // Made optional to align with BriefingItem
  source: string;
  category: 'world' | 'tech' | 'science' | 'health' | 'entertainment';
}

export interface ReadingRecommendation {
  id: string;
  title: string;
  author: string;
  summary: string;
  category: string;
  timeToRead: number;
}

export interface MediaRecommendation {
  id: string;
  title: string;
  type: 'movie' | 'show' | 'podcast' | 'music';
  creator: string;
  summary: string;
  duration: number;
}

export type BadgeCategory = 'morning' | 'wellness' | 'focus' | 'evening' | 'special';

export interface Badge {
  id: string;
  name: string;
  description: string;
  category: BadgeCategory;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  icon: string;
  color: string;
  progress: number;
  target: number;
  currentValue: number;
  unlockedAt?: string;
  scienceInsight?: string;
  featureUnlock?: string;
}

export interface BadgeProgress {
  date: string;
  badgeId: string;
  progressIncrement: number;
}

export interface BadgeUnlock {
  id: string;
  badgeId: string;
  date: string;
  seen: boolean;
}

export interface TabBarIconProps {
  color: string;
  size: number;
  focused: boolean;
}

export interface LucideIconProps {
  color?: string;
  size?: number;
  strokeWidth?: number;
}

export type LucideIcon = React.ComponentType<LucideIconProps>;

// New types for additional features

export interface SunlightExposure {
  id: string;
  date: string;
  duration: number;
  timeOfDay: 'morning' | 'midday' | 'afternoon' | 'evening';
  completed: boolean;
}

export interface MusicRecommendation {
  id: string;
  mood: 'terrible' | 'bad' | 'neutral' | 'good' | 'great';
  playlistName: string;
  playlistUrl?: string;
  playlistImageUrl?: string;
  trackCount: number;
  service: 'spotify' | 'apple' | 'youtube';
}

export interface WindDownStep {
  id: string;
  title: string;
  duration: number;
  completed: boolean;
  order: number;
}

export interface WindDownProtocol {
  id: string;
  date: string;
  steps: WindDownStep[];
  startTime: string;
  completed: boolean;
}

export interface VoiceCommand {
  id: string;
  date: string;
  command: string;
  response: string;
  successful: boolean;
}

export interface VoiceNote {
  id: string;
  date: string;
  duration: number;
  audioUrl?: string;
  transcription: string;
  saved: boolean;
}

// New types for mind check-in feature
export type CheckInCategory = 'morning' | 'mind' | 'focus' | 'declutter';

export interface CheckInQuestion {
  id: string;
  text: string;
  options: string[];
  category: CheckInCategory;
  followUpPrompt?: string;
}

export interface CheckInResponse {
  id: string;
  date: string;
  questionId: string;
  question: string;
  answer: string;
  category: CheckInCategory;
  journalResponse?: string;
}

export interface AlarmStatus {
  isScheduled: boolean;
  nextAlarmTime: Date | null;
}

export interface SleepRecord {
  id: string;
  date: string;
  sleepTime: string;
  wakeTime: string;
  interruptions: number;
  caffeineIntake: number;
  phoneUsage: number;
  stressLevel: number;
}

export interface SleepAnalysis {
  sleepDuration: number; // in hours
  sleepEfficiency: number; // percentage
  deepSleepPercentage: number;
  remSleepPercentage: number;
  sleepDebt: number; // in hours, negative means surplus
}

export interface SleepRecommendation {
  type: 'bedtime' | 'caffeine' | 'phone' | 'stress' | 'environment';
  message: string;
  priority: 'high' | 'medium' | 'low';
}
