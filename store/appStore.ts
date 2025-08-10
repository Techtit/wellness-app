import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  CognitiveStage, 
  DayPhase,
  UserPreferences, 
  MoodEntry, 
  DailyRoutine, 
  WeatherData, 
  AIInsight,
  GratitudeEntry,
  WaterLog,
  SleepQuality,
  DailyQuote,
  FocusSession,
  JournalEntry,
  Affirmation,
  BriefingItem,
  MeditationSession,
  NewsItem,
  WorkTask,
  EveningReflection,
  SleepPreparation,
  WorkBreak,
  ProductivityMetric,
  WorkMeeting,
  LunchBreak,
  LeisureActivity,
  NoonReflection,
  EveningNewsItem,
  ReadingRecommendation,
  MediaRecommendation,
  Badge,
  BadgeProgress,
  BadgeUnlock,
  SunlightExposure,
  MusicRecommendation,
  WindDownProtocol,
  VoiceCommand,
  VoiceNote,
  PeriodSymptom,
  PeriodDay,
  PhysicalMetrics,
  CheckInQuestion,
  CheckInResponse,
  AlarmStatus
} from '@/types';
import { updateWidgetData } from '@/utils/widgetUtils';

interface AppState {
  cognitiveStage: CognitiveStage;
  currentPhase: DayPhase;
  userPreferences: UserPreferences;
  moodEntries: MoodEntry[];
  currentRoutine: DailyRoutine | null;
  weatherData: WeatherData | null;
  insights: AIInsight[];
  gratitudeEntries: GratitudeEntry[];
  waterLogs: WaterLog[];
  sleepQualities: SleepQuality[];
  dailyQuote: DailyQuote | null;
  focusSessions: FocusSession[];
  journalEntries: JournalEntry[];
  currentAffirmation: Affirmation | null;
  briefingItems: BriefingItem[];
  meditationSessions: MeditationSession[];
  newsItems: NewsItem[];
  workTasks: WorkTask[];
  eveningReflections: EveningReflection[];
  sleepPreparations: SleepPreparation[];
  workBreaks: WorkBreak[];
  productivityMetrics: ProductivityMetric[];
  workMeetings: WorkMeeting[];
  lunchBreaks: LunchBreak[];
  leisureActivities: LeisureActivity[];
  noonReflections: NoonReflection[];
  eveningNewsItems: EveningNewsItem[];
  readingRecommendations: ReadingRecommendation[];
  mediaRecommendations: MediaRecommendation[];
  savedReadings: string[];
  savedMedia: string[];
  isFirstLaunch: boolean;
  hasHydrated: boolean;
  
  // Badge System
  badges: Badge[];
  badgeProgress: BadgeProgress[];
  badgeUnlocks: BadgeUnlock[];
  newBadgeUnlocked: boolean;
  
  // Saved Insights
  savedInsights: string[];
  
  // New features
  sunlightExposures: SunlightExposure[];
  musicRecommendations: MusicRecommendation[];
  windDownProtocols: WindDownProtocol[];
  voiceCommands: VoiceCommand[];
  voiceNotes: VoiceNote[];
  
  // Period tracking
  periodSymptoms: PeriodSymptom[];
  periodDays: PeriodDay[];
  
  // Mind Check-In
  checkInQuestions: CheckInQuestion[];
  checkInResponses: CheckInResponse[];
  
  // Alarm System
  alarmStatus: AlarmStatus;
  
  // Actions
  setCognitiveStage: (stage: CognitiveStage) => void;
  setCurrentPhase: (phase: DayPhase) => void;
  setUserPreferences: (preferences: Partial<UserPreferences>) => void;
  setAlarmStatus: (status: Partial<AlarmStatus>) => void;
  addMoodEntry: (entry: MoodEntry) => void;
  setCurrentRoutine: (routine: DailyRoutine) => void;
  updateRoutineItem: (itemId: string, completed: boolean) => void;
  setWeatherData: (data: WeatherData) => void;
  addInsight: (insight: AIInsight) => void;
  saveInsight: (insightId: string) => void;
  unsaveInsight: (insightId: string) => void;
  addGratitudeEntry: (entry: GratitudeEntry) => void;
  updateWaterCount: (date: string, count: number) => void;
  addSleepQuality: (quality: SleepQuality) => void;
  setDailyQuote: (quote: DailyQuote) => void;
  addFocusSession: (session: FocusSession) => void;
  updateFocusSession: (id: string, completed: boolean) => void;
  addJournalEntry: (entry: JournalEntry) => void;
  setCurrentAffirmation: (affirmation: Affirmation) => void;
  setBriefingItems: (items: BriefingItem[]) => void;
  addMeditationSession: (session: MeditationSession) => void;
  addNewsItem: (item: NewsItem) => void;
  addWorkTask: (task: WorkTask) => void;
  updateWorkTask: (id: string, updates: Partial<WorkTask>) => void;
  addEveningReflection: (reflection: EveningReflection) => void;
  addSleepPreparation: (preparation: SleepPreparation) => void;
  updateSleepPreparation: (id: string, completedStep: string) => void;
  addWorkBreak: (workBreak: WorkBreak) => void;
  updateWorkBreak: (id: string, updates: Partial<WorkBreak>) => void;
  addProductivityMetric: (metric: ProductivityMetric) => void;
  addWorkMeeting: (meeting: WorkMeeting) => void;
  updateWorkMeeting: (id: string, updates: Partial<WorkMeeting>) => void;
  addLunchBreak: (lunchBreak: LunchBreak) => void;
  updateLunchBreak: (id: string, updates: Partial<LunchBreak>) => void;
  addLeisureActivity: (activity: LeisureActivity) => void;
  updateLeisureActivity: (id: string, updates: Partial<LeisureActivity>) => void;
  addNoonReflection: (reflection: NoonReflection) => void;
  setEveningNewsItems: (items: EveningNewsItem[]) => void;
  addReadingRecommendation: (recommendation: ReadingRecommendation) => void;
  addMediaRecommendation: (recommendation: MediaRecommendation) => void;
  saveReading: (id: string) => void;
  unsaveReading: (id: string) => void;
  saveMedia: (id: string) => void;
  unsaveMedia: (id: string) => void;
  setIsFirstLaunch: (value: boolean) => void;
  advanceToNextStage: () => void;
  
  // Badge System Actions
  updateBadgeProgress: (badgeId: string, increment: number) => void;
  unlockBadge: (badgeId: string) => void;
  markBadgeUnlockSeen: (unlockId: string) => void;
  clearNewBadgeFlag: () => void;
  checkBadgeConditions: () => void;
  
  // New feature actions
  addSunlightExposure: (exposure: SunlightExposure) => void;
  updateSunlightExposure: (id: string, updates: Partial<SunlightExposure>) => void;
  addMusicRecommendation: (recommendation: MusicRecommendation) => void;
  addWindDownProtocol: (protocol: WindDownProtocol) => void;
  updateWindDownProtocol: (id: string, updates: Partial<WindDownProtocol>) => void;
  addVoiceCommand: (command: VoiceCommand) => void;
  addVoiceNote: (note: VoiceNote) => void;
  updateVoiceNote: (id: string, updates: Partial<VoiceNote>) => void;
  
  // Period tracking actions
  addPeriodSymptom: (symptom: PeriodSymptom) => void;
  updatePeriodTracking: (updates: Partial<UserPreferences['periodTracking']>) => void;
  updatePhysicalMetrics: (updates: Partial<PhysicalMetrics>) => void;
  
  // Mind Check-In actions
  addCheckInQuestion: (question: CheckInQuestion) => void;
  updateCheckInQuestion: (id: string, updates: Partial<CheckInQuestion>) => void;
  removeCheckInQuestion: (id: string) => void;
  addCheckInResponse: (response: CheckInResponse) => void;
  getRecentCheckInResponses: (count: number) => CheckInResponse[];
  
  // Widget data update
  updateWidgetData: () => void;
}

const DEFAULT_USER_PREFERENCES: UserPreferences = {
  name: "Friend",
  wakeTimeWindow: {
    start: "07:00",
    end: "09:00",
  },
  workTimeWindow: {
    start: "09:00",
    end: "17:00",
  },
  eveningTimeWindow: {
    start: "17:00",
    end: "19:30",
  },
  nightTimeWindow: {
    start: "19:30",
    end: "05:00",
  },
  noonTimeWindow: {
    start: "10:00",
    end: "16:00",
  },
  wakeDays: [0, 1, 2, 3, 4, 5, 6], // All days
  workDays: [1, 2, 3, 4, 5], // Monday to Friday
  defaultCognitiveStage: 1,
  enableWeatherAlerts: true,
  enableAIInsights: true,
  dailyWaterGoal: 8,
  focusTimerDuration: 25,
  breakDuration: 5,
  enableBreathingReminders: true,
  enableVoiceGuidance: false,
  preferredMeditationDuration: 5,
  journalReminders: true,
  enableAutomaticPhaseTransition: true,
  enableLunchReminder: true,
  lunchTime: "12:30",
  lunchDuration: 30,
  enableWorkBreakReminders: true,
  enableProductivityTracking: true,
  workStartReminder: true,
  workEndReminder: true,
  meetingPreparationTime: 10,
  enableNoonMode: true,
  leisureActivitiesEnabled: true,
  outdoorActivitiesPreferred: true,
  socialActivitiesPreferred: true,
  enableBadges: true,
  showBadgeProgress: true,
  enableSmartWakeup: false, // Changed default to false to prevent unwanted alarms
  enableGentleWakeup: true,
  enableAlarmVibration: true,
  enableRecurringAlarms: false, // Also set recurring to false by default
  alarmWindowStart: "07:00",
  alarmWindowEnd: "07:30",
  // New preferences
  enableSunlightReminders: true,
  enableMoodMusicSync: true,
  preferredMusicService: 'spotify',
  enableVoiceAssistant: true,
  voiceAssistantWakeWord: "Hey Morning Mind",
  enableWindDownProtocol: true,
  windDownStartTime: "21:00",
  windDownDuration: 45,
  enableVoiceJournal: true,
  // Physical metrics and period tracking
  physicalMetrics: {
    height: undefined,
    weight: undefined,
    age: undefined,
    sex: 'prefer-not-to-say',
    activityLevel: 'moderate',
    healthGoals: ['general-wellness'],
  },
  enablePeriodTracking: false,
  periodTracking: {
    cycleLength: 28,
    periodLength: 5,
    lastPeriodStartDate: new Date().toISOString(),
  },
  // Mind check-in preferences
  enableMindCheckInReminders: true,
  mindCheckInFrequency: 'daily',
  enableHapticFeedback: true,
};

// Default badges
const DEFAULT_BADGES: Badge[] = [
  // Morning Mastery Badges
  {
    id: 'early-bird',
    name: 'Early Bird',
    description: 'Wake up before 6:30 AM for 7 consecutive days',
    category: 'morning',
    rarity: 'uncommon',
    icon: 'Sunrise',
    color: '#FF9D7D', // Morning color
    progress: 0,
    target: 7,
    currentValue: 0,
    scienceInsight: 'Research shows early risers are more proactive and better at anticipating problems.',
    featureUnlock: 'Personalized morning routine optimization'
  },
  {
    id: 'consistent-waker',
    name: 'Consistent Waker',
    description: 'Wake up within 30 minutes of your target time for 14 days',
    category: 'morning',
    rarity: 'rare',
    icon: 'Clock',
    color: '#FF9D7D', // Morning color
    progress: 0,
    target: 14,
    currentValue: 0,
    scienceInsight: 'Consistent wake times help regulate your circadian rhythm, improving overall sleep quality.'
  },
  {
    id: 'morning-meditator',
    name: 'Morning Meditator',
    description: 'Complete 10 morning meditation sessions',
    category: 'morning',
    rarity: 'common',
    icon: 'Lotus',
    color: '#FF9D7D', // Morning color
    progress: 0,
    target: 10,
    currentValue: 0,
    scienceInsight: 'Morning meditation can reduce cortisol levels and improve focus throughout the day.'
  },
  
  // Wellness Warrior Badges
  {
    id: 'well-hydrated',
    name: 'Well Hydrated',
    description: 'Meet your daily water goal for 7 consecutive days',
    category: 'wellness',
    rarity: 'common',
    icon: 'Droplet',
    color: '#7FDBDA', // Teal
    progress: 0,
    target: 7,
    currentValue: 0,
    scienceInsight: 'Proper hydration improves cognitive function by up to 14% according to studies.'
  },
  {
    id: 'deep-breather',
    name: 'Deep Breather',
    description: 'Complete 15 breathing exercises',
    category: 'wellness',
    rarity: 'uncommon',
    icon: 'Wind',
    color: '#7FDBDA', // Teal
    progress: 0,
    target: 15,
    currentValue: 0,
    scienceInsight: 'Deep breathing activates the parasympathetic nervous system, reducing stress hormones.',
    featureUnlock: 'Advanced breathing patterns'
  },
  {
    id: 'sleep-master',
    name: 'Sleep Master',
    description: 'Record 5 consecutive nights of high-quality sleep',
    category: 'wellness',
    rarity: 'rare',
    icon: 'Moon',
    color: '#7FDBDA', // Teal
    progress: 0,
    target: 5,
    currentValue: 0,
    scienceInsight: 'Quality sleep is linked to better memory consolidation and emotional regulation.'
  },
  
  // Focus Champion Badges
  {
    id: 'deep-work',
    name: 'Deep Work',
    description: 'Complete 10 focus sessions without interruption',
    category: 'focus',
    rarity: 'uncommon',
    icon: 'Target',
    color: '#5B8AF9', // Work blue
    progress: 0,
    target: 10,
    currentValue: 0,
    scienceInsight: 'Deep work sessions can make you 5x more productive than regular work with distractions.',
    featureUnlock: 'Advanced focus analytics'
  },
  {
    id: 'task-master',
    name: 'Task Master',
    description: 'Complete 50 tasks',
    category: 'focus',
    rarity: 'common',
    icon: 'CheckSquare',
    color: '#5B8AF9', // Work blue
    progress: 0,
    target: 50,
    currentValue: 0,
    scienceInsight: 'The satisfaction of completing tasks releases dopamine, reinforcing productive behavior.'
  },
  {
    id: 'break-taker',
    name: 'Break Taker',
    description: 'Take 20 scheduled work breaks',
    category: 'focus',
    rarity: 'common',
    icon: 'Coffee',
    color: '#5B8AF9', // Work blue
    progress: 0,
    target: 20,
    currentValue: 0,
    scienceInsight: 'Regular breaks prevent decision fatigue and maintain consistent performance levels.'
  },
  
  // Evening Excellence Badges
  {
    id: 'reflection-master',
    name: 'Reflection Master',
    description: 'Complete 10 evening reflections',
    category: 'evening',
    rarity: 'uncommon',
    icon: 'BookOpen',
    color: '#B39CD0', // Evening purple
    progress: 0,
    target: 10,
    currentValue: 0,
    scienceInsight: 'Regular reflection improves self-awareness and decision-making abilities.',
    featureUnlock: 'Advanced reflection insights'
  },
  {
    id: 'wind-down-pro',
    name: 'Wind Down Pro',
    description: 'Complete your evening routine 7 days in a row',
    category: 'evening',
    rarity: 'rare',
    icon: 'Sunset',
    color: '#B39CD0', // Evening purple
    progress: 0,
    target: 7,
    currentValue: 0,
    scienceInsight: 'A consistent evening routine signals to your brain that it is time to produce melatonin.'
  },
  {
    id: 'reading-enthusiast',
    name: 'Reading Enthusiast',
    description: 'Save 15 reading recommendations',
    category: 'evening',
    rarity: 'common',
    icon: 'BookMarked',
    color: '#B39CD0', // Evening purple
    progress: 0,
    target: 15,
    currentValue: 0,
    scienceInsight: 'Regular readers have been shown to have greater empathy and emotional intelligence.'
  },
  
  // Special Badges
  {
    id: 'full-cycle',
    name: 'Full Cycle Master',
    description: 'Experience all 12 cognitive stages in a single day',
    category: 'special',
    rarity: 'epic',
    icon: 'Award',
    color: '#FFD700', // Gold
    progress: 0,
    target: 1,
    currentValue: 0,
    scienceInsight: 'Moving through all cognitive stages optimizes your brain\'s natural energy cycles.',
    featureUnlock: 'Custom cognitive stage planning'
  },
  {
    id: 'gratitude-guru',
    name: 'Gratitude Guru',
    description: 'Record 30 gratitude entries',
    category: 'special',
    rarity: 'rare',
    icon: 'Heart',
    color: '#FFD700', // Gold
    progress: 0,
    target: 30,
    currentValue: 0,
    scienceInsight: 'Practicing gratitude is linked to 25% higher happiness levels in long-term studies.'
  },
  {
    id: 'weather-warrior',
    name: 'Weather Warrior',
    description: 'Complete outdoor activities in 5 different weather conditions',
    category: 'special',
    rarity: 'legendary',
    icon: 'Cloud',
    color: '#FFD700', // Gold
    progress: 0,
    target: 5,
    currentValue: 0,
    scienceInsight: 'Exposure to different weather conditions strengthens your immune system and resilience.',
    featureUnlock: 'Weather-adaptive routine suggestions'
  },
  // Night Owl Badge
  {
    id: 'night-owl',
    name: 'Night Owl',
    description: 'Complete 10 productive activities after 8 PM',
    category: 'special',
    rarity: 'uncommon',
    icon: 'Moon',
    color: '#6A5ACD', // Night color
    progress: 0,
    target: 10,
    currentValue: 0,
    scienceInsight: 'Some people have a natural chronotype that makes them more productive in evening hours.',
    featureUnlock: 'Enhanced night mode features'
  },
  // New badges for new features
  {
    id: 'sunlight-seeker',
    name: 'Sunlight Seeker',
    description: 'Get optimal sunlight exposure for 10 days',
    category: 'wellness',
    rarity: 'uncommon',
    icon: 'Sun',
    color: '#FFB347', // Sunlight color
    progress: 0,
    target: 10,
    currentValue: 0,
    scienceInsight: 'Morning sunlight exposure helps regulate your circadian rhythm and improves sleep quality.',
    featureUnlock: 'Advanced sunlight optimization recommendations'
  },
  {
    id: 'voice-journaler',
    name: 'Voice Journaler',
    description: 'Create 15 journal entries using voice notes',
    category: 'special',
    rarity: 'uncommon',
    icon: 'Mic',
    color: '#FF6B6B', // Voice color
    progress: 0,
    target: 15,
    currentValue: 0,
    scienceInsight: 'Speaking thoughts aloud activates different neural pathways than writing, enhancing creativity.',
    featureUnlock: 'Advanced voice analysis insights'
  },
  {
    id: 'music-maestro',
    name: 'Music Maestro',
    description: 'Use mood-based music recommendations 20 times',
    category: 'wellness',
    rarity: 'common',
    icon: 'Music',
    color: '#64C4ED', // Music color
    progress: 0,
    target: 20,
    currentValue: 0,
    scienceInsight: 'Music can alter brain chemistry and has been shown to reduce cortisol levels by up to 65%.',
    featureUnlock: 'Custom playlist creation'
  },
  {
    id: 'sleep-ritual-master',
    name: 'Sleep Ritual Master',
    description: 'Complete your wind-down protocol 10 times',
    category: 'evening',
    rarity: 'rare',
    icon: 'BedDouble',
    color: '#9C88FF', // Sleep color
    progress: 0,
    target: 10,
    currentValue: 0,
    scienceInsight: 'Consistent sleep rituals can reduce sleep latency by up to 15 minutes.',
    featureUnlock: 'Advanced sleep analytics'
  },
  {
    id: 'voice-commander',
    name: 'Voice Commander',
    description: 'Use 30 voice commands successfully',
    category: 'special',
    rarity: 'uncommon',
    icon: 'Volume2',
    color: '#50C878', // Voice command color
    progress: 0,
    target: 30,
    currentValue: 0,
    scienceInsight: 'Voice interfaces reduce cognitive load compared to visual interfaces in multitasking scenarios.',
    featureUnlock: 'Custom voice command creation'
  },
  // Period tracking badge
  {
    id: 'cycle-tracker',
    name: 'Cycle Tracker',
    description: 'Track your menstrual cycle for 3 consecutive months',
    category: 'wellness',
    rarity: 'uncommon',
    icon: 'Heart',
    color: '#FF84B7', // Period tracking pink
    progress: 0,
    target: 3,
    currentValue: 0,
    scienceInsight: 'Tracking your cycle helps you understand your body\'s patterns and optimize activities based on hormonal phases.',
    featureUnlock: 'Advanced cycle insights and predictions'
  },
  // Physical metrics badge
  {
    id: 'body-aware',
    name: 'Body Aware',
    description: 'Update your physical metrics and track progress for 30 days',
    category: 'wellness',
    rarity: 'common',
    icon: 'Activity',
    color: '#4CAF50', // Health green
    progress: 0,
    target: 30,
    currentValue: 0,
    scienceInsight: 'Regular tracking of physical metrics increases awareness and leads to better health decisions.',
    featureUnlock: 'Personalized health recommendations'
  },
  // Mind check-in badge
  {
    id: 'self-aware',
    name: 'Self Aware',
    description: 'Complete 15 mind check-ins',
    category: 'wellness',
    rarity: 'uncommon',
    icon: 'Brain',
    color: '#B39CD0', // Mind purple
    progress: 0,
    target: 15,
    currentValue: 0,
    scienceInsight: 'Regular self-reflection has been shown to improve emotional regulation and reduce stress.',
    featureUnlock: 'Advanced mind insights and personalized recommendations'
  }
];

// Default check-in questions
const DEFAULT_CHECK_IN_QUESTIONS: CheckInQuestion[] = [
  // Morning Clarity & Intention
  {
    id: 'morning-intention',
    text: "What is one intention you'd like to set for today?",
    options: [
      "Stay calm under pressure",
      "Be kind to yourself and others",
      "Stay focused and productive",
      "Prioritize your mental health"
    ],
    category: 'morning',
    followUpPrompt: "Why is this intention important to you today?"
  },
  {
    id: 'morning-mind-occupation',
    text: "What's currently occupying your mind the most?",
    options: [
      "Work-related stress",
      "Personal relationships",
      "Unfinished tasks",
      "General anxiety",
      "Nothing in particular"
    ],
    category: 'morning'
  },
  {
    id: 'morning-desired-feeling',
    text: "How do you want to feel by the end of today?",
    options: [
      "Accomplished",
      "Peaceful",
      "Energetic",
      "Connected",
      "Inspired"
    ],
    category: 'morning'
  },
  
  // Mind & Mood Check-ins
  {
    id: 'mind-current-mood',
    text: "Pick the word that best describes your current mood:",
    options: [
      "Calm",
      "Anxious",
      "Grateful",
      "Overwhelmed",
      "Hopeful"
    ],
    category: 'mind',
    followUpPrompt: "What's contributing to this feeling right now?"
  },
  {
    id: 'mind-internal-blocker',
    text: "What's your biggest internal blocker right now?",
    options: [
      "Fear of failure",
      "Lack of motivation",
      "Impostor syndrome",
      "Lack of clarity",
      "Emotional fatigue"
    ],
    category: 'mind'
  },
  
  // Focus & Priority Setting
  {
    id: 'focus-attention-area',
    text: "Which area needs your attention most today?",
    options: [
      "Physical health",
      "Mental clarity",
      "Work or school",
      "Relationships",
      "Creative pursuits"
    ],
    category: 'focus'
  },
  {
    id: 'focus-avoidance',
    text: "Which task are you most likely to avoid today?",
    options: [
      "Emails/messages",
      "Chores or errands",
      "Exercise",
      "Deep work or creative projects",
      "Financial stuff"
    ],
    category: 'focus',
    followUpPrompt: "What's one small step you could take to make this task more approachable?"
  },
  
  // Declutter Prompts
  {
    id: 'declutter-mental-clutter',
    text: "Where do you feel most mental clutter?",
    options: [
      "My to-do list",
      "My emotions",
      "My digital devices",
      "My home or space",
      "My relationships"
    ],
    category: 'declutter'
  },
  {
    id: 'declutter-letting-go',
    text: "What's one thing you can let go of today?",
    options: [
      "A negative thought",
      "An unrealistic expectation",
      "A toxic interaction",
      "A task that doesn't matter",
      "A regret or worry"
    ],
    category: 'declutter',
    followUpPrompt: "How might letting this go benefit you today?"
  }
];

// Helper function to determine the phase based on stage
const getPhaseFromStage = (stage: CognitiveStage): DayPhase => {
  if (stage >= 1 && stage <= 3) return 'morning';
  if (stage >= 4 && stage <= 6) return 'work';
  if (stage >= 7 && stage <= 9) {
    // Check if it's night time (7:30 PM - 5 AM)
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    
    if (hours >= 19 && minutes >= 30) return 'night';
    if (hours < 5) return 'night';
    
    return 'evening';
  }
  return 'noon'; // Stages 10-12 are noon mode
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      cognitiveStage: 1,
      currentPhase: 'morning',
      userPreferences: DEFAULT_USER_PREFERENCES,
      moodEntries: [],
      currentRoutine: null,
      weatherData: null,
      insights: [],
      gratitudeEntries: [],
      waterLogs: [],
      sleepQualities: [],
      dailyQuote: null,
      focusSessions: [],
      journalEntries: [],
      currentAffirmation: null,
      briefingItems: [],
      meditationSessions: [],
      newsItems: [],
      workTasks: [],
      eveningReflections: [],
      sleepPreparations: [],
      workBreaks: [],
      productivityMetrics: [],
      workMeetings: [],
      lunchBreaks: [],
      leisureActivities: [],
      noonReflections: [],
      eveningNewsItems: [],
      readingRecommendations: [],
      mediaRecommendations: [],
      savedReadings: [],
      savedMedia: [],
      isFirstLaunch: true,
      hasHydrated: false,
      
      // Badge System
      badges: DEFAULT_BADGES,
      badgeProgress: [],
      badgeUnlocks: [],
      newBadgeUnlocked: false,
      
      // Saved Insights
      savedInsights: [],
      
      // New features
      sunlightExposures: [],
      musicRecommendations: [],
      windDownProtocols: [],
      voiceCommands: [],
      voiceNotes: [],
      
      // Period tracking
      periodSymptoms: [],
      periodDays: [],
      
      // Mind Check-In
      checkInQuestions: DEFAULT_CHECK_IN_QUESTIONS,
      checkInResponses: [],
      
      // Alarm System
      alarmStatus: {
        isScheduled: false,
        nextAlarmTime: null,
      },
      
      setCognitiveStage: (stage) => {
        // Get current time to check if it's night time
        const now = new Date();
        const hours = now.getHours();
        const minutes = now.getMinutes();
        const isNightTime = (hours >= 19 && minutes >= 30) || hours < 5;
        
        // Determine phase based on stage and time
        let phase = getPhaseFromStage(stage);
        
        // Override with night phase if it's night time and in evening phase
        if (phase === 'evening' && isNightTime) {
          phase = 'night';
        }
        
        set({ 
          cognitiveStage: stage,
          currentPhase: phase
        });
        
        // Update widget data
        get().updateWidgetData();
      },
      
      setCurrentPhase: (phase) => {
        set({ currentPhase: phase });
        get().updateWidgetData();
      },
      
      setUserPreferences: (preferences) => 
        set((state) => {
          const updatedPreferences = { ...state.userPreferences, ...preferences };
          
          // Update widget data after preference changes
          setTimeout(() => get().updateWidgetData(), 100);
          
          return { userPreferences: updatedPreferences };
        }),
      
      setAlarmStatus: (status) => 
        set((state) => ({
          alarmStatus: { ...state.alarmStatus, ...status }
        })),
      
      addMoodEntry: (entry) => 
        set((state) => {
          // Update badge progress for mood tracking
          if (state.userPreferences.enableBadges) {
            state.updateBadgeProgress('reflection-master', 0.1); // Small increment for mood tracking
          }
          
          const updatedEntries = [entry, ...state.moodEntries.filter(e => e.date !== entry.date)].slice(0, 30);
          
          // Update widget data
          setTimeout(() => get().updateWidgetData(), 100);
          
          return { moodEntries: updatedEntries };
        }),
      
      setCurrentRoutine: (routine) => {
        set({ currentRoutine: routine });
        get().updateWidgetData();
      },
      
      updateRoutineItem: (itemId, completed) => 
        set((state) => {
          if (!state.currentRoutine) return state;
          
          const updatedItems = state.currentRoutine.items.map(item => 
            item.id === itemId ? { ...item, completed } : item
          );
          
          const completedItems = updatedItems.filter(item => item.completed).length;
          
          // Update badge progress if completing a task
          if (completed && state.userPreferences.enableBadges) {
            // Task completion badge
            state.updateBadgeProgress('task-master', 1);
            
            // Check for evening routine items
            const item = state.currentRoutine.items.find(i => i.id === itemId);
            if (item && item.phase === 'evening') {
              state.updateBadgeProgress('wind-down-pro', 0.15); // Partial credit for each evening item
            }
            
            // Check for morning routine items
            if (item && item.phase === 'morning') {
              const now = new Date();
              const hours = now.getHours();
              if (hours < 7) {
                state.updateBadgeProgress('early-bird', 0.15); // Partial credit for early morning activity
              }
            }
            
            // Check for night activities
            if (item && state.currentPhase === 'night') {
              const now = new Date();
              const hours = now.getHours();
              if (hours >= 20 || hours < 5) {
                state.updateBadgeProgress('night-owl', 0.1); // Partial credit for night activity
              }
            }
          }
          
          const updatedRoutine = {
            ...state.currentRoutine,
            items: updatedItems,
            completedItems
          };
          
          // Update widget data
          setTimeout(() => get().updateWidgetData(), 100);
          
          return { currentRoutine: updatedRoutine };
        }),
      
      setWeatherData: (data) => {
        set({ weatherData: data });
        get().updateWidgetData();
      },
      
      addInsight: (insight) => 
        set((state) => ({ 
          insights: [insight, ...state.insights].slice(0, 30) // Keep last 30 insights
        })),
      
      saveInsight: (insightId) => 
        set((state) => {
          // Update insights to mark as saved
          const updatedInsights = state.insights.map(insight => 
            insight.id === insightId ? { ...insight, saved: true } : insight
          );
          
          return { 
            insights: updatedInsights,
            savedInsights: [...state.savedInsights, insightId]
          };
        }),
        
      unsaveInsight: (insightId) => 
        set((state) => {
          // Update insights to mark as unsaved
          const updatedInsights = state.insights.map(insight => 
            insight.id === insightId ? { ...insight, saved: false } : insight
          );
          
          return { 
            insights: updatedInsights,
            savedInsights: state.savedInsights.filter(id => id !== insightId)
          };
        }),
      
      addGratitudeEntry: (entry) => 
        set((state) => {
          // Update badge progress for gratitude entries
          if (state.userPreferences.enableBadges) {
            state.updateBadgeProgress('gratitude-guru', 1);
          }
          
          const updatedEntries = [entry, ...state.gratitudeEntries].slice(0, 30);
          
          // Update widget data
          setTimeout(() => get().updateWidgetData(), 100);
          
          return { gratitudeEntries: updatedEntries };
        }),
      
      updateWaterCount: (date, count) => 
        set((state) => {
          const existingLogIndex = state.waterLogs.findIndex(log => log.date === date);
          const existingLog = existingLogIndex >= 0 ? state.waterLogs[existingLogIndex] : null;
          
          // Update badge progress if meeting daily water goal
          if (state.userPreferences.enableBadges && 
              count >= state.userPreferences.dailyWaterGoal && 
              (!existingLog || existingLog.count < state.userPreferences.dailyWaterGoal)) {
            state.updateBadgeProgress('well-hydrated', 1);
          }
          
          let updatedLogs;
          if (existingLogIndex >= 0) {
            updatedLogs = [...state.waterLogs];
            updatedLogs[existingLogIndex] = { date, count };
          } else {
            updatedLogs = [{ date, count }, ...state.waterLogs].slice(0, 30);
          }
          
          // Update widget data
          setTimeout(() => get().updateWidgetData(), 100);
          
          return { waterLogs: updatedLogs };
        }),
      
      addSleepQuality: (quality) => 
        set((state) => {
          const existingIndex = state.sleepQualities.findIndex(q => q.date === quality.date);
          
          // Update badge progress for good sleep quality
          if (state.userPreferences.enableBadges && quality.rating >= 4) {
            state.updateBadgeProgress('sleep-master', 1);
          }
          
          let updatedQualities;
          if (existingIndex >= 0) {
            updatedQualities = [...state.sleepQualities];
            updatedQualities[existingIndex] = quality;
          } else {
            updatedQualities = [quality, ...state.sleepQualities].slice(0, 30);
          }
          
          // Update widget data
          setTimeout(() => get().updateWidgetData(), 100);
          
          return { sleepQualities: updatedQualities };
        }),
      
      setDailyQuote: (quote) => {
        set({ dailyQuote: quote });
        get().updateWidgetData();
      },
      
      addFocusSession: (session) => 
        set((state) => {
          // Update badge progress for completed focus sessions
          if (state.userPreferences.enableBadges && session.completed) {
            state.updateBadgeProgress('deep-work', 1);
          }
          
          // Check for night time productivity
          if (session.completed && state.currentPhase === 'night') {
            const sessionDate = new Date(session.date);
            const hours = sessionDate.getHours();
            if (hours >= 20 || hours < 5) {
              state.updateBadgeProgress('night-owl', 1);
            }
          }
          
          const updatedSessions = [session, ...state.focusSessions].slice(0, 30);
          
          // Update widget data
          setTimeout(() => get().updateWidgetData(), 100);
          
          return { focusSessions: updatedSessions };
        }),
      
      updateFocusSession: (id, completed) => 
        set((state) => {
          const updatedSessions = state.focusSessions.map(session => {
            if (session.id === id) {
              // Update badge progress if completing a focus session
              if (completed && !session.completed && state.userPreferences.enableBadges) {
                state.updateBadgeProgress('deep-work', 1);
                
                // Check for night time productivity
                if (state.currentPhase === 'night') {
                  const sessionDate = new Date(session.date);
                  const hours = sessionDate.getHours();
                  if (hours >= 20 || hours < 5) {
                    state.updateBadgeProgress('night-owl', 1);
                  }
                }
              }
              
              return { ...session, completed };
            }
            return session;
          });
          
          // Update widget data
          setTimeout(() => get().updateWidgetData(), 100);
          
          return { focusSessions: updatedSessions };
        }),
        
      addJournalEntry: (entry) => 
        set((state) => {
          // Replace if entry with same date and promptId exists
          const existingIndex = state.journalEntries.findIndex(
            e => e.date === entry.date && e.promptId === entry.promptId
          );
          
          // Update badge progress for journal entries
          if (state.userPreferences.enableBadges) {
            if (entry.promptId.includes('evening')) {
              state.updateBadgeProgress('reflection-master', 1);
            }
            
            // Check for voice transcription
            if (entry.transcriptionSource === 'voice') {
              state.updateBadgeProgress('voice-journaler', 1);
            }
            
            // Check for night time productivity
            if (state.currentPhase === 'night') {
              const entryDate = new Date(entry.date);
              const hours = entryDate.getHours();
              if (hours >= 20 || hours < 5) {
                state.updateBadgeProgress('night-owl', 0.5);
              }
            }
          }
          
          let updatedEntries;
          if (existingIndex >= 0) {
            updatedEntries = [...state.journalEntries];
            updatedEntries[existingIndex] = entry;
          } else {
            updatedEntries = [entry, ...state.journalEntries].slice(0, 50);
          }
          
          // Update widget data
          setTimeout(() => get().updateWidgetData(), 100);
          
          return { journalEntries: updatedEntries };
        }),
        
      setCurrentAffirmation: (affirmation) => set({ currentAffirmation: affirmation }),
      
      setBriefingItems: (items) => set({ briefingItems: items }),
      
      addMeditationSession: (session) => 
        set((state) => {
          // Update badge progress for meditation sessions
          if (state.userPreferences.enableBadges && session.completed) {
            // Check if it's a morning meditation
            const sessionDate = new Date(session.date);
            const hours = sessionDate.getHours();
            
            if (hours < 12) {
              state.updateBadgeProgress('morning-meditator', 1);
            }
            
            // General meditation progress
            state.updateBadgeProgress('deep-breather', 0.5);
          }
          
          const updatedSessions = [session, ...state.meditationSessions].slice(0, 30);
          
          // Update widget data
          setTimeout(() => get().updateWidgetData(), 100);
          
          return { meditationSessions: updatedSessions };
        }),
        
      addNewsItem: (item) => 
        set((state) => ({ 
          newsItems: [item, ...state.newsItems].slice(0, 20) // Keep last 20 news items
        })),
        
      addWorkTask: (task) => 
        set((state) => {
          const updatedTasks = [task, ...state.workTasks];
          
          // Update widget data
          setTimeout(() => get().updateWidgetData(), 100);
          
          return { workTasks: updatedTasks };
        }),
        
      updateWorkTask: (id, updates) => 
        set((state) => {
          const updatedTasks = state.workTasks.map(task => {
            if (task.id === id) {
              // Update badge progress if completing a task
              if (updates.completed && !task.completed && state.userPreferences.enableBadges) {
                state.updateBadgeProgress('task-master', 1);
                
                // Check for night time productivity
                if (state.currentPhase === 'night') {
                  const now = new Date();
                  const hours = now.getHours();
                  if (hours >= 20 || hours < 5) {
                    state.updateBadgeProgress('night-owl', 1);
                  }
                }
              }
              
              return { ...task, ...updates };
            }
            return task;
          });
          
          // Update widget data
          setTimeout(() => get().updateWidgetData(), 100);
          
          return { workTasks: updatedTasks };
        }),
        
      addEveningReflection: (reflection) => 
        set((state) => {
          // Replace if reflection with same date exists
          const existingIndex = state.eveningReflections.findIndex(r => r.date === reflection.date);
          
          // Update badge progress for evening reflections
          if (state.userPreferences.enableBadges) {
            state.updateBadgeProgress('reflection-master', 1);
          }
          
          let updatedReflections;
          if (existingIndex >= 0) {
            updatedReflections = [...state.eveningReflections];
            updatedReflections[existingIndex] = reflection;
          } else {
            updatedReflections = [reflection, ...state.eveningReflections].slice(0, 30);
          }
          
          return { eveningReflections: updatedReflections };
        }),
        
      addSleepPreparation: (preparation) => 
        set((state) => {
          // Replace if preparation with same date exists
          const existingIndex = state.sleepPreparations.findIndex(p => p.date === preparation.date);
          
          // Update badge progress for sleep preparation
          if (state.userPreferences.enableBadges) {
            state.updateBadgeProgress('wind-down-pro', 0.5);
            state.updateBadgeProgress('sleep-ritual-master', 0.5);
          }
          
          let updatedPreparations;
          if (existingIndex >= 0) {
            updatedPreparations = [...state.sleepPreparations];
            updatedPreparations[existingIndex] = preparation;
          } else {
            updatedPreparations = [preparation, ...state.sleepPreparations].slice(0, 30);
          }
          
          // Update widget data
          setTimeout(() => get().updateWidgetData(), 100);
          
          return { sleepPreparations: updatedPreparations };
        }),
        
      updateSleepPreparation: (id, completedStep) => 
        set((state) => {
          const updatedPreparations = state.sleepPreparations.map(prep => {
            if (prep.id === id) {
              // Update badge progress for completing sleep preparation steps
              if (state.userPreferences.enableBadges && 
                  !prep.completedSteps.includes(completedStep)) {
                state.updateBadgeProgress('wind-down-pro', 0.1);
                state.updateBadgeProgress('sleep-ritual-master', 0.1);
              }
              
              return {
                ...prep,
                completedSteps: [...prep.completedSteps, completedStep]
              };
            }
            return prep;
          });
          
          // Update widget data
          setTimeout(() => get().updateWidgetData(), 100);
          
          return { sleepPreparations: updatedPreparations };
        }),
      
      addWorkBreak: (workBreak) => 
        set((state) => {
          // Update badge progress for taking breaks
          if (state.userPreferences.enableBadges && workBreak.completed) {
            state.updateBadgeProgress('break-taker', 1);
          }
          
          const updatedBreaks = [workBreak, ...state.workBreaks].slice(0, 30);
          
          // Update widget data
          setTimeout(() => get().updateWidgetData(), 100);
          
          return { workBreaks: updatedBreaks };
        }),
        
      updateWorkBreak: (id, updates) => 
        set((state) => {
          const updatedBreaks = state.workBreaks.map(workBreak => {
            if (workBreak.id === id) {
              // Update badge progress if completing a break
              if (updates.completed && !workBreak.completed && state.userPreferences.enableBadges) {
                state.updateBadgeProgress('break-taker', 1);
              }
              
              return { ...workBreak, ...updates };
            }
            return workBreak;
          });
          
          // Update widget data
          setTimeout(() => get().updateWidgetData(), 100);
          
          return { workBreaks: updatedBreaks };
        }),
        
      addProductivityMetric: (metric) => 
        set((state) => {
          const updatedMetrics = [metric, ...state.productivityMetrics].slice(0, 30);
          
          // Update widget data
          setTimeout(() => get().updateWidgetData(), 100);
          
          return { productivityMetrics: updatedMetrics };
        }),
        
      addWorkMeeting: (meeting) => 
        set((state) => ({ 
          workMeetings: [meeting, ...state.workMeetings].slice(0, 30) // Keep last 30 entries
        })),
        
      updateWorkMeeting: (id, updates) => 
        set((state) => {
          const updatedMeetings = state.workMeetings.map(meeting => 
            meeting.id === id ? { ...meeting, ...updates } : meeting
          );
          
          return { workMeetings: updatedMeetings };
        }),
        
      addLunchBreak: (lunchBreak) => 
        set((state) => {
          // Update badge progress for taking lunch breaks
          if (state.userPreferences.enableBadges && lunchBreak.completed) {
            state.updateBadgeProgress('break-taker', 0.5);
          }
          
          return { 
            lunchBreaks: [lunchBreak, ...state.lunchBreaks].slice(0, 30) // Keep last 30 entries
          };
        }),
        
      updateLunchBreak: (id, updates) => 
        set((state) => {
          const updatedLunchBreaks = state.lunchBreaks.map(lunchBreak => {
            if (lunchBreak.id === id) {
              // Update badge progress if completing a lunch break
              if (updates.completed && !lunchBreak.completed && state.userPreferences.enableBadges) {
                state.updateBadgeProgress('break-taker', 0.5);
              }
              
              return { ...lunchBreak, ...updates };
            }
            return lunchBreak;
          });
          
          return { lunchBreaks: updatedLunchBreaks };
        }),
      
      addLeisureActivity: (activity) => 
        set((state) => {
          // Update badge progress for outdoor activities in different weather
          if (state.userPreferences.enableBadges && 
              activity.category === 'outdoor' && 
              activity.weatherDependent && 
              state.weatherData) {
            state.updateBadgeProgress('weather-warrior', 0.2);
          }
          
          return { 
            leisureActivities: [activity, ...state.leisureActivities].slice(0, 30) // Keep last 30 entries
          };
        }),
        
      updateLeisureActivity: (id, updates) => 
        set((state) => {
          const updatedActivities = state.leisureActivities.map(activity => 
            activity.id === id ? { ...activity, ...updates } : activity
          );
          
          return { leisureActivities: updatedActivities };
        }),
        
      addNoonReflection: (reflection) => 
        set((state) => {
          // Replace if reflection with same date exists
          const existingIndex = state.noonReflections.findIndex(r => r.date === reflection.date);
          
          if (existingIndex >= 0) {
            const updatedReflections = [...state.noonReflections];
            updatedReflections[existingIndex] = reflection;
            return { noonReflections: updatedReflections };
          } else {
            return { 
              noonReflections: [reflection, ...state.noonReflections].slice(0, 30) // Keep last 30 entries
            };
          }
        }),
        
      setEveningNewsItems: (items) => set({ eveningNewsItems: items }),
      
      addReadingRecommendation: (recommendation) => 
        set((state) => ({ 
          readingRecommendations: [recommendation, ...state.readingRecommendations].slice(0, 20) // Keep last 20 entries
        })),
        
      addMediaRecommendation: (recommendation) => 
        set((state) => ({ 
          mediaRecommendations: [recommendation, ...state.mediaRecommendations].slice(0, 20) // Keep last 20 entries
        })),
        
      saveReading: (id) => 
        set((state) => {
          // Update badge progress for saving readings
          if (state.userPreferences.enableBadges && !state.savedReadings.includes(id)) {
            state.updateBadgeProgress('reading-enthusiast', 1);
          }
          
          return { 
            savedReadings: [...state.savedReadings, id]
          };
        }),
        
      unsaveReading: (id) => 
        set((state) => ({ 
          savedReadings: state.savedReadings.filter(readingId => readingId !== id)
        })),
        
      saveMedia: (id) => 
        set((state) => ({ 
          savedMedia: [...state.savedMedia, id]
        })),
        
      unsaveMedia: (id) => 
        set((state) => ({ 
          savedMedia: state.savedMedia.filter(mediaId => mediaId !== id)
        })),
      
      setIsFirstLaunch: (value) => set({ isFirstLaunch: value }),
      
      advanceToNextStage: () => {
        const currentStage = get().cognitiveStage;
        const nextStage = currentStage < 12 ? (currentStage + 1) as CognitiveStage : currentStage;
        
        // Update badge progress for experiencing all stages
        if (nextStage === 12 && get().userPreferences.enableBadges) {
          get().updateBadgeProgress('full-cycle', 1);
        }
        
        // Get current time to check if it's night time
        const now = new Date();
        const hours = now.getHours();
        const minutes = now.getMinutes();
        const isNightTime = (hours >= 19 && minutes >= 30) || hours < 5;
        
        // Determine phase based on stage and time
        let phase = getPhaseFromStage(nextStage);
        
        // Override with night phase if it's night time and in evening phase
        if (phase === 'evening' && isNightTime) {
          phase = 'night';
        }
        
        set({ 
          cognitiveStage: nextStage,
          currentPhase: phase
        });
        
        // Update widget data
        get().updateWidgetData();
      },
      
      // Badge System Actions
      updateBadgeProgress: (badgeId, increment) => 
        set((state) => {
          if (!state.userPreferences.enableBadges) return state;
          
          const badgeIndex = state.badges.findIndex(b => b.id === badgeId);
          if (badgeIndex === -1) return state;
          
          const badge = state.badges[badgeIndex];
          
          // Add to badge progress history
          const newProgress: BadgeProgress = {
            date: new Date().toISOString(),
            badgeId,
            progressIncrement: increment
          };
          
          // Calculate new progress value
          const newCurrentValue = Math.min(badge.currentValue + increment, badge.target);
          const newProgressPercentage = Math.min(100, Math.round((newCurrentValue / badge.target) * 100));
          
          // Check if badge should be unlocked
          let shouldUnlock = false;
          if (newCurrentValue >= badge.target && !badge.unlockedAt) {
            shouldUnlock = true;
          }
          
          // Update the badge
          const updatedBadges = [...state.badges];
          updatedBadges[badgeIndex] = {
            ...badge,
            currentValue: newCurrentValue,
            progress: newProgressPercentage,
            unlockedAt: shouldUnlock ? new Date().toISOString() : badge.unlockedAt
          };
          
          // If badge is unlocked, create an unlock record
          let updatedUnlocks = [...state.badgeUnlocks];
          if (shouldUnlock) {
            const newUnlock: BadgeUnlock = {
              id: Date.now().toString(),
              badgeId,
              date: new Date().toISOString(),
              seen: false
            };
            updatedUnlocks = [newUnlock, ...updatedUnlocks];
          }
          
          // Update widget data
          if (shouldUnlock) {
            setTimeout(() => get().updateWidgetData(), 100);
          }
          
          return {
            badges: updatedBadges,
            badgeProgress: [newProgress, ...state.badgeProgress],
            badgeUnlocks: updatedUnlocks,
            newBadgeUnlocked: shouldUnlock ? true : state.newBadgeUnlocked
          };
        }),
        
      unlockBadge: (badgeId) => 
        set((state) => {
          const badgeIndex = state.badges.findIndex(b => b.id === badgeId);
          if (badgeIndex === -1) return state;
          
          // Update the badge
          const updatedBadges = [...state.badges];
          updatedBadges[badgeIndex] = {
            ...updatedBadges[badgeIndex],
            unlockedAt: new Date().toISOString(),
            progress: 100,
            currentValue: updatedBadges[badgeIndex].target
          };
          
          // Create an unlock record
          const newUnlock: BadgeUnlock = {
            id: Date.now().toString(),
            badgeId,
            date: new Date().toISOString(),
            seen: false
          };
          
          // Update widget data
          setTimeout(() => get().updateWidgetData(), 100);
          
          return {
            badges: updatedBadges,
            badgeUnlocks: [newUnlock, ...state.badgeUnlocks],
            newBadgeUnlocked: true
          };
        }),
        
      markBadgeUnlockSeen: (unlockId) => 
        set((state) => {
          const unlockIndex = state.badgeUnlocks.findIndex(u => u.id === unlockId);
          if (unlockIndex === -1) return state;
          
          const updatedUnlocks = [...state.badgeUnlocks];
          updatedUnlocks[unlockIndex] = {
            ...updatedUnlocks[unlockIndex],
            seen: true
          };
          
          return {
            badgeUnlocks: updatedUnlocks
          };
        }),
        
      clearNewBadgeFlag: () => {
        set({ newBadgeUnlocked: false });
        get().updateWidgetData();
      },
      
      checkBadgeConditions: () => {
        const state = get();
        
        // Early Bird check
        const today = new Date().toISOString().split('T')[0];
        const earlyMorningEntries = state.moodEntries.filter(entry => {
          const entryDate = new Date(entry.date);
          return entryDate.getHours() < 6.5; // Before 6:30 AM
        });
        
        if (earlyMorningEntries.length >= 1) {
          state.updateBadgeProgress('early-bird', 0.15);
        }
        
        // Consistent Waker check
        const wakeTimeStart = state.userPreferences.wakeTimeWindow.start;
        const [wakeHours, wakeMinutes] = wakeTimeStart.split(':').map(Number);
        const targetWakeTime = wakeHours * 60 + wakeMinutes; // in minutes from midnight
        
        const recentMoodEntries = state.moodEntries.slice(0, 7); // Last 7 entries
        let consistentWakeUps = 0;
        
        recentMoodEntries.forEach(entry => {
          const entryDate = new Date(entry.date);
          const entryWakeTime = entryDate.getHours() * 60 + entryDate.getMinutes();
          
          // Within 30 minutes of target
          if (Math.abs(entryWakeTime - targetWakeTime) <= 30) {
            consistentWakeUps++;
          }
        });
        
        if (consistentWakeUps >= 1) {
          state.updateBadgeProgress('consistent-waker', 0.15);
        }
        
        // Check for full cycle progress
        const uniqueStagesVisited = new Set<number>();
        const today24h = new Date();
        today24h.setHours(today24h.getHours() - 24); // Last 24 hours
        
        // This is a placeholder - in a real app we would track stage history
        // For now, just increment slightly if in evening or noon phase
        if (state.currentPhase === 'evening' || state.currentPhase === 'noon' || state.currentPhase === 'night') {
          state.updateBadgeProgress('full-cycle', 0.1);
        }
        
        // Night Owl check
        if (state.currentPhase === 'night') {
          const now = new Date();
          const hours = now.getHours();
          if (hours >= 22 || hours < 5) {
            state.updateBadgeProgress('night-owl', 0.1);
          }
        }
        
        // Sunlight Seeker check
        if (state.sunlightExposures.length > 0) {
          const recentExposure = state.sunlightExposures[0];
          if (recentExposure.completed) {
            state.updateBadgeProgress('sunlight-seeker', 1);
          }
        }
        
        // Music Maestro check
        if (state.musicRecommendations.length > 0) {
          state.updateBadgeProgress('music-maestro', 0.1);
        }
        
        // Voice Commander check
        if (state.voiceCommands.length > 0) {
          const successfulCommands = state.voiceCommands.filter(cmd => cmd.successful);
          if (successfulCommands.length > 0) {
            state.updateBadgeProgress('voice-commander', 1);
          }
        }
        
        // Period tracking check
        if (state.userPreferences.enablePeriodTracking && state.periodSymptoms.length > 0) {
          state.updateBadgeProgress('cycle-tracker', 0.1);
        }
        
        // Physical metrics check
        if (state.userPreferences.physicalMetrics && 
            state.userPreferences.physicalMetrics.height && 
            state.userPreferences.physicalMetrics.weight) {
          state.updateBadgeProgress('body-aware', 0.1);
        }
        
        // Mind check-in badge
        if (state.checkInResponses.length > 0) {
          state.updateBadgeProgress('self-aware', 0.1);
        }
      },
      
      // New feature actions
      addSunlightExposure: (exposure) => 
        set((state) => {
          // Update badge progress
          if (state.userPreferences.enableBadges && exposure.completed) {
            state.updateBadgeProgress('sunlight-seeker', 1);
          }
          
          const updatedExposures = [exposure, ...state.sunlightExposures].slice(0, 30);
          
          // Update widget data
          setTimeout(() => get().updateWidgetData(), 100);
          
          return { sunlightExposures: updatedExposures };
        }),
        
      updateSunlightExposure: (id, updates) => 
        set((state) => {
          const updatedExposures = state.sunlightExposures.map(exposure => {
            if (exposure.id === id) {
              // Update badge progress if completing exposure
              if (updates.completed && !exposure.completed && state.userPreferences.enableBadges) {
                state.updateBadgeProgress('sunlight-seeker', 1);
              }
              
              return { ...exposure, ...updates };
            }
            return exposure;
          });
          
          // Update widget data
          setTimeout(() => get().updateWidgetData(), 100);
          
          return { sunlightExposures: updatedExposures };
        }),
        
      addMusicRecommendation: (recommendation) => 
        set((state) => {
          // Update badge progress
          if (state.userPreferences.enableBadges) {
            state.updateBadgeProgress('music-maestro', 1);
          }
          
          const updatedRecommendations = [recommendation, ...state.musicRecommendations].slice(0, 20);
          
          // Update widget data
          setTimeout(() => get().updateWidgetData(), 100);
          
          return { musicRecommendations: updatedRecommendations };
        }),
        
      addWindDownProtocol: (protocol) => 
        set((state) => {
          // Update badge progress
          if (state.userPreferences.enableBadges) {
            state.updateBadgeProgress('sleep-ritual-master', 0.5);
          }
          
          const updatedProtocols = [protocol, ...state.windDownProtocols].slice(0, 30);
          
          // Update widget data
          setTimeout(() => get().updateWidgetData(), 100);
          
          return { windDownProtocols: updatedProtocols };
        }),
        
      updateWindDownProtocol: (id, updates) => 
        set((state) => {
          const updatedProtocols = state.windDownProtocols.map(protocol => {
            if (protocol.id === id) {
              // Update badge progress if completing protocol
              if (updates.completed && !protocol.completed && state.userPreferences.enableBadges) {
                state.updateBadgeProgress('sleep-ritual-master', 1);
              }
              
              return { ...protocol, ...updates };
            }
            return protocol;
          });
          
          // Update widget data
          setTimeout(() => get().updateWidgetData(), 100);
          
          return { windDownProtocols: updatedProtocols };
        }),
        
      addVoiceCommand: (command) => 
        set((state) => {
          // Update badge progress
          if (state.userPreferences.enableBadges && command.successful) {
            state.updateBadgeProgress('voice-commander', 1);
          }
          
          return { 
            voiceCommands: [command, ...state.voiceCommands].slice(0, 50) // Keep last 50 commands
          };
        }),
        
      addVoiceNote: (note) => 
        set((state) => {
          // Update badge progress
          if (state.userPreferences.enableBadges && note.saved) {
            state.updateBadgeProgress('voice-journaler', 1);
          }
          
          return { 
            voiceNotes: [note, ...state.voiceNotes].slice(0, 30) // Keep last 30 notes
          };
        }),
        
      updateVoiceNote: (id, updates) => 
        set((state) => {
          const updatedNotes = state.voiceNotes.map(note => {
            if (note.id === id) {
              // Update badge progress if saving note
              if (updates.saved && !note.saved && state.userPreferences.enableBadges) {
                state.updateBadgeProgress('voice-journaler', 1);
              }
              
              return { ...note, ...updates };
            }
            return note;
          });
          
          return { voiceNotes: updatedNotes };
        }),
      
      // Period tracking actions
      addPeriodSymptom: (symptom) => 
        set((state) => {
          // Update badge progress
          if (state.userPreferences.enableBadges) {
            state.updateBadgeProgress('cycle-tracker', 0.5);
          }
          
          // Add to period symptoms
          const updatedSymptoms = [symptom, ...state.periodSymptoms].slice(0, 100);
          
          // Update widget data
          setTimeout(() => get().updateWidgetData(), 100);
          
          return { periodSymptoms: updatedSymptoms };
        }),
        
      updatePeriodTracking: (updates) => 
        set((state) => {
          if (!state.userPreferences.periodTracking) return state;
          
          // Update period tracking preferences
          const updatedPreferences = {
            ...state.userPreferences,
            periodTracking: {
              ...state.userPreferences.periodTracking,
              ...updates
            }
          };
          
          // Update badge progress
          if (state.userPreferences.enableBadges) {
            state.updateBadgeProgress('cycle-tracker', 0.5);
          }
          
          // Update widget data
          setTimeout(() => get().updateWidgetData(), 100);
          
          return { userPreferences: updatedPreferences };
        }),
        
      updatePhysicalMetrics: (updates) => 
        set((state) => {
          if (!state.userPreferences.physicalMetrics) return state;
          
          // Update physical metrics
          const updatedPreferences = {
            ...state.userPreferences,
            physicalMetrics: {
              ...state.userPreferences.physicalMetrics,
              ...updates
            }
          };
          
          // Calculate BMI if height and weight are available
          if (updates.height || updates.weight) {
            const height = updates.height || state.userPreferences.physicalMetrics.height;
            const weight = updates.weight || state.userPreferences.physicalMetrics.weight;
            
            if (height && weight) {
              const heightInMeters = height / 100;
              const bmi = weight / (heightInMeters * heightInMeters);
              updatedPreferences.physicalMetrics.bmi = parseFloat(bmi.toFixed(1));
            }
          }
          
          // Update badge progress
          if (state.userPreferences.enableBadges) {
            state.updateBadgeProgress('body-aware', 0.5);
          }
          
          // Update widget data
          setTimeout(() => get().updateWidgetData(), 100);
          
          return { userPreferences: updatedPreferences };
        }),
      
      // Mind Check-In actions
      addCheckInQuestion: (question) => 
        set((state) => {
          return { 
            checkInQuestions: [...state.checkInQuestions, question]
          };
        }),
        
      updateCheckInQuestion: (id, updates) => 
        set((state) => {
          const updatedQuestions = state.checkInQuestions.map(question => 
            question.id === id ? { ...question, ...updates } : question
          );
          
          return { checkInQuestions: updatedQuestions };
        }),
        
      removeCheckInQuestion: (id) => 
        set((state) => {
          const updatedQuestions = state.checkInQuestions.filter(question => 
            question.id !== id
          );
          
          return { checkInQuestions: updatedQuestions };
        }),
        
      addCheckInResponse: (response) => 
        set((state) => {
          // Update badge progress
          if (state.userPreferences.enableBadges) {
            state.updateBadgeProgress('self-aware', 1);
            
            // Also update reflection master badge for mind check-ins
            if (response.category === 'mind' || response.category === 'declutter') {
              state.updateBadgeProgress('reflection-master', 0.5);
            }
          }
          
          const updatedResponses = [response, ...state.checkInResponses].slice(0, 100);
          
          // Update widget data
          setTimeout(() => get().updateWidgetData(), 100);
          
          return { checkInResponses: updatedResponses };
        }),
        
      getRecentCheckInResponses: (count) => {
        const responses = get().checkInResponses;
        return responses
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
          .slice(0, count);
      },
      
      // Widget data update
      updateWidgetData: () => {
        const state = get();
        
        // Prepare widget data
        const widgetData = {
          // Morning Dashboard Widget
          currentTime: new Date().toISOString(),
          weatherTemp: state.weatherData?.temperature,
          weatherCondition: state.weatherData?.condition,
          routineProgress: state.currentRoutine ? 
            Math.round((state.currentRoutine.completedItems / state.currentRoutine.items.length) * 100) : 0,
          waterCount: state.waterLogs.length > 0 ? state.waterLogs[0].count : 0,
          waterGoal: state.userPreferences.dailyWaterGoal,
          currentMood: state.moodEntries.length > 0 ? state.moodEntries[0].mood : undefined,
          
          // Focus Timer Widget
          focusTimerActive: state.focusSessions.length > 0 ? 
            !state.focusSessions[0].completed : false,
          focusTimeLeft: state.focusSessions.length > 0 ? 
            state.focusSessions[0].duration : state.userPreferences.focusTimerDuration,
          focusDuration: state.userPreferences.focusTimerDuration,
          
          // Water Tracker Widget
          waterPercentage: state.waterLogs.length > 0 ? 
            Math.min(100, Math.round((state.waterLogs[0].count / state.userPreferences.dailyWaterGoal) * 100)) : 0,
          
          // Routine Progress Widget
          routineCompletedItems: state.currentRoutine?.completedItems || 0,
          routineTotalItems: state.currentRoutine?.items.length || 0,
          routineNextItem: state.currentRoutine?.items.find(item => !item.completed)?.title,
          
          // Cognitive Stage Widget
          cognitiveStage: state.cognitiveStage,
          currentPhase: state.currentPhase,
          
          // Mood & Gratitude Widget
          hasGratitudeToday: state.gratitudeEntries.some(entry => 
            entry.date.startsWith(new Date().toISOString().split('T')[0])),
          
          // Task Widget
          taskCount: state.workTasks.length,
          taskCompleted: state.workTasks.filter(task => task.completed).length,
          nextTaskTitle: state.workTasks.find(task => !task.completed)?.title,
          nextTaskDue: state.workTasks.find(task => !task.completed)?.dueDate,
          
          // Badge Progress Widget
          badgeCount: state.badges.length,
          badgeUnlocked: state.badges.filter(badge => badge.unlockedAt).length,
          nextBadgeProgress: state.badges.find(badge => !badge.unlockedAt)?.progress || 0,
          nextBadgeName: state.badges.find(badge => !badge.unlockedAt)?.name,
          newBadgeUnlocked: state.newBadgeUnlocked,
          
          // Productivity Stats Widget
          focusTimeToday: state.focusSessions
            .filter(session => session.date.startsWith(new Date().toISOString().split('T')[0]))
            .reduce((total, session) => total + (session.completed ? session.duration : 0), 0),
          tasksCompletedToday: state.workTasks
            .filter(task => {
              if (!task.completed || !task.dueDate) return false;
              return new Date(task.dueDate).toISOString().split('T')[0] === new Date().toISOString().split('T')[0];
            })
            .length,
          
          // Quote Widget
          quoteText: state.dailyQuote?.text,
          quoteAuthor: state.dailyQuote?.author,
          
          // New widgets data
          // Sunlight Sync Widget
          nextSunlightTime: calculateNextSunlightTime(),
          sunlightDuration: 15, // Default duration
          
          // Mood Music Widget
          currentMoodPlaylist: state.moodEntries.length > 0 ? 
            getMoodPlaylistName(state.moodEntries[0].mood) : "Balanced Energy",
          
          // Wind Down Protocol Widget
          windDownSteps: state.sleepPreparations.length > 0 ? 
            state.sleepPreparations[0].steps.length : 5,
          windDownCompleted: state.sleepPreparations.length > 0 ? 
            state.sleepPreparations[0].completedSteps.length : 0,
          
          // Voice Assistant Widget
          voiceAssistantEnabled: state.userPreferences.enableVoiceAssistant,
          
          // Voice Note Widget
          voiceNoteCount: state.voiceNotes.length,
          lastVoiceNoteDate: state.voiceNotes.length > 0 ? 
            state.voiceNotes[0].date : undefined,
            
          // Period Tracker Widget
          enablePeriodTracking: state.userPreferences.enablePeriodTracking,
          periodPhase: state.userPreferences.periodTracking?.currentPhase || 'follicular',
          cycleDay: calculateCycleDay(),
          daysUntilNextPeriod: calculateDaysUntilNextPeriod(),
          
          // Physical Metrics
          physicalMetrics: state.userPreferences.physicalMetrics,
          
          // Mind Check-In Widget
          checkInResponseCount: state.checkInResponses.length,
          lastCheckInDate: state.checkInResponses.length > 0 ? 
            state.checkInResponses[0].date : undefined,
          lastCheckInMood: state.checkInResponses.length > 0 && 
            state.checkInResponses[0].questionId === 'mind-current-mood' ? 
            state.checkInResponses[0].answer : undefined,
        };
        
        // Update widget data
        updateWidgetData(widgetData);
      }
    }),
    {
      name: 'morning-mind-storage',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.error('🚨 Store hydration error:', error);
        } else {
          console.log('✅ Store hydrated successfully');
          // Mark store as hydrated
          if (state) {
            state.hasHydrated = true;
          }
        }
      },
      partialize: (state) => ({
        userPreferences: state.userPreferences,
        moodEntries: state.moodEntries,
        insights: state.insights,
        gratitudeEntries: state.gratitudeEntries,
        waterLogs: state.waterLogs,
        sleepQualities: state.sleepQualities,
        dailyQuote: state.dailyQuote,
        focusSessions: state.focusSessions,
        journalEntries: state.journalEntries,
        meditationSessions: state.meditationSessions,
        workTasks: state.workTasks,
        eveningReflections: state.eveningReflections,
        sleepPreparations: state.sleepPreparations,
        workBreaks: state.workBreaks,
        productivityMetrics: state.productivityMetrics,
        workMeetings: state.workMeetings,
        lunchBreaks: state.lunchBreaks,
        leisureActivities: state.leisureActivities,
        noonReflections: state.noonReflections,
        savedReadings: state.savedReadings,
        savedMedia: state.savedMedia,
        isFirstLaunch: state.isFirstLaunch,
        hasHydrated: state.hasHydrated,
        badges: state.badges,
        badgeProgress: state.badgeProgress,
        badgeUnlocks: state.badgeUnlocks,
        savedInsights: state.savedInsights,
        sunlightExposures: state.sunlightExposures,
        musicRecommendations: state.musicRecommendations,
        windDownProtocols: state.windDownProtocols,
        voiceCommands: state.voiceCommands,
        voiceNotes: state.voiceNotes,
        periodSymptoms: state.periodSymptoms,
        periodDays: state.periodDays,
        checkInQuestions: state.checkInQuestions,
        checkInResponses: state.checkInResponses,
      }),
    }
  )
);

// Helper functions for widget data
function calculateNextSunlightTime(): string {
  // Mock calculation - in a real app, this would use the user's location and time of day
  const now = new Date();
  const hour = now.getHours();
  
  // Morning sunlight (7-10 AM)
  if (hour < 7) {
    return '7:00 AM';
  } 
  // Midday sunlight (11 AM - 2 PM)
  else if (hour < 11) {
    return '11:30 AM';
  } 
  // Afternoon sunlight (3-5 PM)
  else if (hour < 15) {
    return '3:15 PM';
  } 
  // Evening sunlight (before sunset)
  else if (hour < 18) {
    return 'Sunset (6:45 PM)';
  } 
  // No more sunlight today
  else {
    return 'Tomorrow at 7:00 AM';
  }
}

function getMoodPlaylistName(mood: string): string {
  switch (mood) {
    case 'terrible':
      return 'Calm & Soothing';
    case 'bad':
      return 'Uplifting Vibes';
    case 'neutral':
      return 'Balanced Energy';
    case 'good':
      return 'Good Mood Boost';
    case 'great':
      return 'Euphoric Mix';
    default:
      return 'Balanced Energy';
  }
}

function calculateCycleDay(): number {
  const state = useAppStore.getState();
  if (!state.userPreferences.enablePeriodTracking || !state.userPreferences.periodTracking) {
    return 1;
  }
  
  const { lastPeriodStartDate, cycleLength } = state.userPreferences.periodTracking;
  
  // Calculate current cycle day
  const lastStart = new Date(lastPeriodStartDate);
  const today = new Date();
  const diffTime = Math.abs(today.getTime() - lastStart.getTime());
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  // Calculate cycle day (1-based)
  return (diffDays % cycleLength) + 1;
}

function calculateDaysUntilNextPeriod(): number {
  const state = useAppStore.getState();
  if (!state.userPreferences.enablePeriodTracking || !state.userPreferences.periodTracking) {
    return 0;
  }
  
  const { cycleLength } = state.userPreferences.periodTracking;
  const currentCycleDay = calculateCycleDay();
  
  // Calculate days until next period
  return cycleLength - currentCycleDay + 1;
}
