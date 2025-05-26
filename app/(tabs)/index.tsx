import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, Platform, Animated } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Location from 'expo-location';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import { fetchWeatherData } from '@/utils/weatherUtils';
import { generateRoutine } from '@/utils/routineUtils';
import { generateDailyInsights } from '@/utils/aiUtils';
import { getTimeOfDay, getTimeUntil, getTodayISODate, isWorkDay, getCurrentDayPhase } from '@/utils/dateUtils';
import { getQuoteOfTheDay, getPhaseAppropriateQuote } from '@/utils/quoteUtils';
import { DayPhase } from '@/types';

// Components
import TimeBasedBackground from '@/components/TimeBasedBackground';
import TimeDisplay from '@/components/TimeDisplay';
import WeatherWidget from '@/components/WeatherWidget';
import StageIndicator from '@/components/StageIndicator';
import InsightCard from '@/components/InsightCard';
import MoodSelector from '@/components/MoodSelector';
import RoutineList from '@/components/RoutineList';
import SmartAlarmCard from '@/components/SmartAlarmCard';
import FocusTimer from '@/components/FocusTimer';
import WaterTracker from '@/components/WaterTracker';
import GratitudeJournal from '@/components/GratitudeJournal';
import BreathingExercise from '@/components/BreathingExercise';
import DailyQuote from '@/components/DailyQuote';
import SleepQualityTracker from '@/components/SleepQualityTracker';
import PersonalizedAffirmation from '@/components/PersonalizedAffirmation';
import MorningBriefing from '@/components/MorningBriefing';
import GuidedMorningMeditation from '@/components/GuidedMorningMeditation';
import MorningJournal from '@/components/MorningJournal';
import WorkBreakReminder from '@/components/WorkBreakReminder';
import LunchReminder from '@/components/LunchReminder';
import ProductivityChart from '@/components/ProductivityChart';
import WorkTaskManager from '@/components/WorkTaskManager';
import LeisureActivityCard from '@/components/LeisureActivityCard';
import NoonReflection from '@/components/NoonReflection';
import EveningBriefing from '@/components/EveningBriefing';
import ReadingRecommendation from '@/components/ReadingRecommendation';
import MediaRecommendation from '@/components/MediaRecommendation';
import { BadgeUnlockNotification } from '@/components/BadgeUnlockNotification';
import { BadgeProgressSection } from '@/components/BadgeProgressSection';

export default function HomeScreen() {
  const { 
    cognitiveStage, 
    currentPhase,
    weatherData, 
    setWeatherData, 
    userPreferences,
    currentRoutine,
    setCurrentRoutine,
    insights,
    addInsight,
    gratitudeEntries,
    addGratitudeEntry,
    updateWaterCount,
    sleepQualities,
    addSleepQuality,
    dailyQuote,
    setDailyQuote,
    addMeditationSession,
    workTasks,
    addWorkTask,
    updateWorkTask,
    addWorkBreak,
    addLunchBreak,
    addProductivityMetric,
    focusSessions,
    addLeisureActivity,
    updateLeisureActivity,
    addNoonReflection,
    setCurrentPhase,
    badges,
    badgeUnlocks,
    newBadgeUnlocked,
    markBadgeUnlockSeen,
    checkBadgeConditions
  } = useAppStore();
  
  const [loading, setLoading] = useState(true);
  const [showLunchReminder, setShowLunchReminder] = useState(false);
  const [showBreakReminder, setShowBreakReminder] = useState(false);
  const [lastBreakTime, setLastBreakTime] = useState<Date | null>(null);
  const [showBadgeNotification, setShowBadgeNotification] = useState(false);
  const [currentBadgeUnlock, setCurrentBadgeUnlock] = useState<string | null>(null);
  
  // Animation for badge notification
  const badgeNotificationOpacity = React.useRef(new Animated.Value(0)).current;
  
  // Check if today is a work day
  const todayIsWorkDay = isWorkDay(userPreferences);
  
  // Check for new badge unlocks
  useEffect(() => {
    if (newBadgeUnlocked && userPreferences.enableBadges) {
      const unseenUnlock = badgeUnlocks.find(unlock => !unlock.seen);
      
      if (unseenUnlock) {
        setCurrentBadgeUnlock(unseenUnlock.badgeId);
        setShowBadgeNotification(true);
        
        // Animate notification in
        Animated.timing(badgeNotificationOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true
        }).start();
        
        // Provide haptic feedback
        if (Platform.OS !== 'web') {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
          Animated.timing(badgeNotificationOpacity, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true
          }).start(() => {
            setShowBadgeNotification(false);
            if (unseenUnlock) {
              markBadgeUnlockSeen(unseenUnlock.id);
            }
          });
        }, 5000);
      }
    }
  }, [newBadgeUnlocked, badgeUnlocks]);
  
  // Automatic phase transition effect
  useEffect(() => {
    if (!userPreferences.enableAutomaticPhaseTransition) {
      return;
    }

    // Function to check and update the current phase
    const checkAndUpdatePhase = () => {
      const correctPhase = getCurrentDayPhase(userPreferences);
      
      if (correctPhase !== currentPhase) {
        console.log(`Auto-transitioning from ${currentPhase} to ${correctPhase} phase`);
        setCurrentPhase(correctPhase);
        
        // Provide haptic feedback for phase transition
        if (Platform.OS !== 'web') {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
      }
    };

    // Check immediately
    checkAndUpdatePhase();

    // Set up interval to check every minute
    const phaseCheckInterval = setInterval(checkAndUpdatePhase, 60000); // Check every minute

    return () => clearInterval(phaseCheckInterval);
  }, [userPreferences.enableAutomaticPhaseTransition, userPreferences, currentPhase]);

  useEffect(() => {
    // Fallback: If automatic phase transition is enabled, check if we should be in noon mode
    if (userPreferences.enableAutomaticPhaseTransition && 
        userPreferences.enableNoonMode && 
        !todayIsWorkDay && 
        currentPhase === 'work') {
      setCurrentPhase('noon');
    }
  }, [todayIsWorkDay, userPreferences.enableNoonMode, userPreferences.enableAutomaticPhaseTransition]);
  
  useEffect(() => {
    async function loadData() {
      try {
        // Get location permission and fetch weather
        if (Platform.OS !== 'web') {
          const { status } = await Location.requestForegroundPermissionsAsync();
          
          if (status === 'granted') {
            const location = await Location.getCurrentPositionAsync({});
            const { latitude, longitude } = location.coords;
            
            const weather = await fetchWeatherData(latitude, longitude);
            setWeatherData(weather);
          } else {
            // Use default location if permission not granted
            const weather = await fetchWeatherData(40.7128, -74.0060); // NYC coordinates
            setWeatherData(weather);
          }
        } else {
          // For web, just use default location
          const weather = await fetchWeatherData(40.7128, -74.0060);
          setWeatherData(weather);
        }
        
        // Generate routine if we don't have one for today
        if (!currentRoutine || currentRoutine.date !== getTodayISODate()) {
          // Calculate available time (30 minutes by default)
          const availableMinutes = 30;
          
          const routine = generateRoutine(availableMinutes, weatherData, currentPhase);
          setCurrentRoutine(routine);
        }
        
        // Generate insights if we don't have any
        if (insights.length === 0 && userPreferences.enableAIInsights) {
          const newInsights = generateDailyInsights(weatherData, currentPhase);
          newInsights.forEach(insight => addInsight(insight));
        }
        
        // Set daily quote if we don't have one or update it for the current phase
        if (!dailyQuote || dailyQuote.category !== currentPhase) {
          setDailyQuote(getPhaseAppropriateQuote(currentPhase));
        }
        
        // Check badge conditions
        if (userPreferences.enableBadges) {
          checkBadgeConditions();
        }
        
        setLoading(false);
      } catch (error) {
        console.error('Error loading data:', error);
        setLoading(false);
      }
    }
    
    loadData();
  }, [currentPhase]);
  
  // Check for lunch time
  useEffect(() => {
    if (currentPhase === 'work' && userPreferences.enableLunchReminder) {
      const checkLunchTime = () => {
        const now = new Date();
        const currentHours = now.getHours();
        const currentMinutes = now.getMinutes();
        
        const [lunchHours, lunchMinutes] = userPreferences.lunchTime.split(':').map(Number);
        
        // Check if it's lunch time (within a 5-minute window)
        if (
          currentHours === lunchHours && 
          currentMinutes >= lunchMinutes && 
          currentMinutes <= lunchMinutes + 5
        ) {
          setShowLunchReminder(true);
          
          // Provide haptic feedback
          if (Platform.OS !== 'web') {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          }
        }
      };
      
      // Check every minute
      const interval = setInterval(checkLunchTime, 60000);
      checkLunchTime(); // Check immediately
      
      return () => clearInterval(interval);
    }
  }, [currentPhase, userPreferences.enableLunchReminder, userPreferences.lunchTime]);
  
  // Check for break reminders
  useEffect(() => {
    if (
      currentPhase === 'work' && 
      userPreferences.enableWorkBreakReminders && 
      cognitiveStage === 4 // Only in deep focus mode
    ) {
      const checkBreakTime = () => {
        const now = new Date();
        
        // If we haven't taken a break yet or it's been more than 50 minutes since the last break
        if (!lastBreakTime || (now.getTime() - lastBreakTime.getTime()) > 50 * 60 * 1000) {
          setShowBreakReminder(true);
          
          // Provide haptic feedback
          if (Platform.OS !== 'web') {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          }
        }
      };
      
      // Check every 15 minutes
      const interval = setInterval(checkBreakTime, 15 * 60 * 1000);
      
      return () => clearInterval(interval);
    }
  }, [currentPhase, userPreferences.enableWorkBreakReminders, cognitiveStage, lastBreakTime]);
  
  // Handle water tracking
  const handleWaterUpdate = (count: number) => {
    updateWaterCount(getTodayISODate(), count);
  };
  
  // Handle gratitude entry
  const handleGratitudeEntry = (entry: any) => {
    addGratitudeEntry(entry);
  };
  
  // Handle sleep quality rating
  const handleSleepRating = (rating: number) => {
    addSleepQuality({
      date: getTodayISODate(),
      rating
    });
  };
  
  // Handle meditation completion
  const handleMeditationComplete = () => {
    addMeditationSession({
      id: Date.now().toString(),
      date: new Date().toISOString(),
      duration: 5, // Default 5 minute meditation
      completed: true
    });
  };
  
  // Handle work task addition
  const handleAddWorkTask = (task: any) => {
    addWorkTask({
      id: Date.now().toString(),
      title: task.title,
      description: task.description || "",
      priority: task.priority || "medium",
      completed: false,
      dueDate: task.dueDate || new Date().toISOString(),
      category: task.category || "work"
    });
  };
  
  // Handle work task update
  const handleUpdateWorkTask = (id: string, updates: any) => {
    updateWorkTask(id, updates);
  };
  
  // Handle break taken
  const handleBreakTaken = () => {
    setShowBreakReminder(false);
    setLastBreakTime(new Date());
    
    // Record the break
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    
    addWorkBreak({
      id: Date.now().toString(),
      date: now.toISOString().split('T')[0],
      startTime: `${hours}:${minutes}`,
      duration: userPreferences.breakDuration,
      type: 'coffee',
      completed: true
    });
  };
  
  // Handle lunch taken
  const handleLunchTaken = () => {
    setShowLunchReminder(false);
    
    // Record the lunch break
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    
    addLunchBreak({
      id: Date.now().toString(),
      date: now.toISOString().split('T')[0],
      startTime: `${hours}:${minutes}`,
      duration: userPreferences.lunchDuration,
      withColleagues: false,
      completed: true
    });
  };
  
  // Handle leisure activity
  const handleLeisureActivity = (activity: any) => {
    addLeisureActivity(activity);
  };
  
  // Handle noon reflection
  const handleNoonReflection = (reflection: any) => {
    addNoonReflection(reflection);
  };
  
  // Handle badge notification dismiss
  const handleBadgeNotificationDismiss = () => {
    Animated.timing(badgeNotificationOpacity, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true
    }).start(() => {
      setShowBadgeNotification(false);
      if (currentBadgeUnlock) {
        const unlock = badgeUnlocks.find(u => u.badgeId === currentBadgeUnlock && !u.seen);
        if (unlock) {
          markBadgeUnlockSeen(unlock.id);
        }
      }
    });
  };
  
  // Get today's sleep quality if available
  const todaySleepQuality = sleepQualities.find(q => q.date === getTodayISODate());
  
  // Get badge by ID
  const getBadgeById = (id: string) => {
    return badges.find(badge => badge.id === id);
  };
  
  // MORNING PHASE STAGES
  
  // Morning Phase - Stage 1 (Just woke up - Minimal, gentle wake up)
  const renderMorningStage1 = () => (
    <View style={styles.stageContainer}>
      <TimeDisplay />
      <WeatherWidget weatherData={weatherData} />
      
      <PersonalizedAffirmation 
        category="morning" 
        compact 
      />
      
      <BreathingExercise 
        title="Morning Breath" 
        description="Start your day with calm, deep breaths" 
        compact 
      />
      
      {insights.filter(i => i.type === 'weather' || i.type === 'quote').slice(0, 1).map(insight => (
        <InsightCard key={insight.id} insight={insight} />
      ))}
    </View>
  );
  
  // Morning Phase - Stage 2 (Morning routine - Personal care, breakfast)
  const renderMorningStage2 = () => (
    <View style={styles.stageContainer}>
      <View style={styles.headerRow}>
        <TimeDisplay compact />
        <WeatherWidget weatherData={weatherData} compact />
      </View>
      
      <RoutineList 
        title="Morning Routine" 
        filter={item => item.category === 'wellness' || item.category === 'nutrition'} 
      />
      
      <MoodSelector />
      
      <SleepQualityTracker 
        initialRating={todaySleepQuality?.rating || 0}
        onRate={handleSleepRating}
      />
      
      <WaterTracker 
        dailyGoal={userPreferences.dailyWaterGoal}
        onUpdate={handleWaterUpdate}
      />
      
      <GuidedMorningMeditation 
        compact
        onComplete={handleMeditationComplete}
      />
    </View>
  );
  
  // Morning Phase - Stage 3 (Day planning - Calendar, to-dos, work prep)
  const renderMorningStage3 = () => (
    <View style={styles.stageContainer}>
      <View style={styles.headerRow}>
        <TimeDisplay compact />
        <WeatherWidget weatherData={weatherData} compact />
      </View>
      
      <MorningBriefing />
      
      <RoutineList 
        title="Today's Plan" 
        filter={item => item.category === 'productivity'} 
      />
      
      <View style={styles.row}>
        <View style={styles.halfColumn}>
          <WaterTracker 
            compact 
            dailyGoal={userPreferences.dailyWaterGoal}
            onUpdate={handleWaterUpdate}
          />
        </View>
        <View style={styles.halfColumn}>
          <PersonalizedAffirmation 
            category="energy" 
            compact 
          />
        </View>
      </View>
      
      <MorningJournal 
        title="Morning Intentions" 
        prompt="What are your top priorities for today?" 
        compact 
      />
      
      <GratitudeJournal 
        compact 
        entries={gratitudeEntries}
        onSave={handleGratitudeEntry}
      />
      
      {dailyQuote && (
        <DailyQuote 
          quote={dailyQuote.text}
          author={dailyQuote.author}
          category="morning"
          onRefresh={() => setDailyQuote(getPhaseAppropriateQuote('morning'))}
          compact
        />
      )}
    </View>
  );
  
  // WORK PHASE STAGES
  
  // Work Phase - Stage 4 (Deep Focus - Minimal distractions, focus tools)
  const renderWorkStage4 = () => (
    <View style={styles.stageContainer}>
      <View style={styles.headerRow}>
        <TimeDisplay compact />
        <WeatherWidget weatherData={weatherData} compact />
      </View>
      
      {showLunchReminder && (
        <LunchReminder 
          onDismiss={() => setShowLunchReminder(false)}
          onTakeLunch={handleLunchTaken}
        />
      )}
      
      {showBreakReminder && (
        <WorkBreakReminder 
          onDismiss={() => setShowBreakReminder(false)}
          onTakeBreak={handleBreakTaken}
        />
      )}
      
      <FocusTimer 
        defaultDuration={userPreferences.focusTimerDuration} 
      />
      
      <WorkTaskManager compact />
      
      <View style={styles.row}>
        <View style={styles.halfColumn}>
          <BreathingExercise 
            title="Focus Breath" 
            description="Center your mind before deep work" 
            compact 
          />
        </View>
        <View style={styles.halfColumn}>
          <PersonalizedAffirmation 
            category="work" 
            compact 
          />
        </View>
      </View>
      
      {dailyQuote && (
        <DailyQuote 
          quote={dailyQuote.text}
          author={dailyQuote.author}
          category="work"
          onRefresh={() => setDailyQuote(getPhaseAppropriateQuote('work'))}
          compact
        />
      )}
    </View>
  );
  
  // Work Phase - Stage 5 (Task Management - Organize and track work)
  const renderWorkStage5 = () => (
    <View style={styles.stageContainer}>
      <View style={styles.headerRow}>
        <TimeDisplay compact />
        <WeatherWidget weatherData={weatherData} compact />
      </View>
      
      {showLunchReminder && (
        <LunchReminder 
          onDismiss={() => setShowLunchReminder(false)}
          onTakeLunch={handleLunchTaken}
          compact
        />
      )}
      
      <WorkTaskManager />
      
      <ProductivityChart compact />
      
      <View style={styles.row}>
        <View style={styles.halfColumn}>
          <FocusTimer 
            defaultDuration={25} 
            compact
          />
        </View>
        <View style={styles.halfColumn}>
          <WaterTracker 
            compact 
            dailyGoal={userPreferences.dailyWaterGoal}
            onUpdate={handleWaterUpdate}
          />
        </View>
      </View>
      
      <MorningJournal 
        title="Work Notes" 
        prompt="Capture important thoughts or decisions" 
        compact 
      />
      
      {dailyQuote && (
        <DailyQuote 
          quote={dailyQuote.text}
          author={dailyQuote.author}
          category="work"
          onRefresh={() => setDailyQuote(getPhaseAppropriateQuote('work'))}
          compact
        />
      )}
    </View>
  );
  
  // Work Phase - Stage 6 (Transition - Wrap up work, plan tomorrow)
  const renderWorkStage6 = () => (
    <View style={styles.stageContainer}>
      <View style={styles.headerRow}>
        <TimeDisplay compact />
        <WeatherWidget weatherData={weatherData} compact />
      </View>
      
      <ProductivityChart />
      
      <RoutineList 
        title="Wrap Up Tasks" 
        filter={item => item.category === 'productivity' && item.phase === 'work'} 
      />
      
      <MorningJournal 
        title="Work Reflection" 
        prompt="What did you accomplish today? What will you tackle tomorrow?" 
      />
      
      <BreathingExercise 
        title="Transition Breath" 
        description="Shift from work mode to personal time" 
        compact
      />
      
      <GratitudeJournal 
        compact 
        entries={gratitudeEntries}
        onSave={handleGratitudeEntry}
      />
      
      {dailyQuote && (
        <DailyQuote 
          quote={dailyQuote.text}
          author={dailyQuote.author}
          category="work"
          onRefresh={() => setDailyQuote(getPhaseAppropriateQuote('work'))}
        />
      )}
    </View>
  );
  
  // EVENING PHASE STAGES
  
  // Evening Phase - Stage 7 (Personal time - Hobbies, relaxation, social)
  const renderEveningStage7 = () => (
    <View style={styles.stageContainer}>
      <View style={styles.headerRow}>
        <TimeDisplay compact />
        <WeatherWidget weatherData={weatherData} compact />
      </View>
      
      <RoutineList 
        title="Evening Activities" 
        filter={item => (item.category === 'selfcare' || item.category === 'wellness') && item.phase === 'evening'} 
      />
      
      <PersonalizedAffirmation 
        category="evening" 
      />
      
      <GratitudeJournal 
        entries={gratitudeEntries}
        onSave={handleGratitudeEntry}
      />
      
      <WaterTracker 
        compact 
        dailyGoal={userPreferences.dailyWaterGoal}
        onUpdate={handleWaterUpdate}
      />
      
      {dailyQuote && (
        <DailyQuote 
          quote={dailyQuote.text}
          author={dailyQuote.author}
          category="evening"
          onRefresh={() => setDailyQuote(getPhaseAppropriateQuote('evening'))}
        />
      )}
    </View>
  );
  
  // Evening Phase - Stage 8 (Wind down - Evening routines, reflection)
  const renderEveningStage8 = () => (
    <View style={styles.stageContainer}>
      <View style={styles.headerRow}>
        <TimeDisplay compact />
        <WeatherWidget weatherData={weatherData} compact />
      </View>
      
      <EveningBriefing />
      
      <View style={styles.row}>
        <View style={styles.halfColumn}>
          <ReadingRecommendation compact />
        </View>
        <View style={styles.halfColumn}>
          <MediaRecommendation compact />
        </View>
      </View>
      
      <RoutineList 
        title="Wind Down Routine" 
        filter={item => item.category === 'selfcare' && item.phase === 'evening'} 
      />
      
      <BreathingExercise 
        title="Evening Calm" 
        description="Slow down your mind and body" 
      />
      
      <ReadingRecommendation />
      
      <MediaRecommendation />
      
      <GuidedMorningMeditation 
        title="Evening Meditation"
        description="Reflect on your day and release tension"
        onComplete={handleMeditationComplete}
      />
      
      <MorningJournal 
        title="Evening Reflection" 
        prompt="What went well today? What are you looking forward to tomorrow?" 
      />
      
      <PersonalizedAffirmation 
        category="evening" 
        compact 
      />
      
      {dailyQuote && (
        <DailyQuote 
          quote={dailyQuote.text}
          author={dailyQuote.author}
          category="evening"
          onRefresh={() => setDailyQuote(getPhaseAppropriateQuote('evening'))}
          compact
        />
      )}
      
      {/* Badge Progress Section - Only show in evening */}
      {userPreferences.showBadgeProgress && (
        <BadgeProgressSection 
          badges={badges.filter(b => b.progress > 0 && b.progress < 100).slice(0, 3)}
        />
      )}
    </View>
  );
  
  // Evening Phase - Stage 9 (Sleep prep - Sleep hygiene, tomorrow prep)
  const renderEveningStage9 = () => (
    <View style={styles.stageContainer}>
      <TimeDisplay />
      
      <SmartAlarmCard />
      
      <RoutineList 
        title="Sleep Preparation" 
        filter={item => item.category === 'wellness' && item.phase === 'evening'} 
      />
      
      <BreathingExercise 
        title="Sleep Breath" 
        description="Calm your mind for restful sleep" 
      />
      
      <PersonalizedAffirmation 
        category="calm" 
      />
      
      {dailyQuote && (
        <DailyQuote 
          quote={dailyQuote.text}
          author={dailyQuote.author}
          category="evening"
          onRefresh={() => setDailyQuote(getPhaseAppropriateQuote('evening'))}
        />
      )}
      
      {/* Badge Progress Section - Only show in evening */}
      {userPreferences.showBadgeProgress && (
        <BadgeProgressSection 
          badges={badges.filter(b => b.progress > 0 && b.progress < 100)}
          showTitle={true}
          title="Today's Progress"
        />
      )}
    </View>
  );
  
  // NOON PHASE STAGES (Weekend/Non-work days)
  
  // Noon Phase - Stage 10 (Free time - Leisure planning, relaxation)
  const renderNoonStage10 = () => (
    <View style={styles.stageContainer}>
      <TimeDisplay />
      <WeatherWidget weatherData={weatherData} />
      
      <PersonalizedAffirmation 
        category="leisure" 
      />
      
      <RoutineList 
        title="Weekend Ideas" 
        filter={item => item.category === 'leisure' || item.category === 'social'} 
      />
      
      <MoodSelector />
      
      <WaterTracker 
        dailyGoal={userPreferences.dailyWaterGoal}
        onUpdate={handleWaterUpdate}
      />
      
      {dailyQuote && (
        <DailyQuote 
          quote={dailyQuote.text}
          author={dailyQuote.author}
          category="leisure"
          onRefresh={() => setDailyQuote(getPhaseAppropriateQuote('noon'))}
        />
      )}
    </View>
  );
  
  // Noon Phase - Stage 11 (Activities - Suggestions for leisure activities)
  const renderNoonStage11 = () => (
    <View style={styles.stageContainer}>
      <View style={styles.headerRow}>
        <TimeDisplay compact />
        <WeatherWidget weatherData={weatherData} compact />
      </View>
      
      <LeisureActivityCard 
        onSave={handleLeisureActivity}
      />
      
      <RoutineList 
        title="Weekend Activities" 
        filter={item => item.category === 'leisure' || item.category === 'creative'} 
      />
      
      <View style={styles.row}>
        <View style={styles.halfColumn}>
          <WaterTracker 
            compact 
            dailyGoal={userPreferences.dailyWaterGoal}
            onUpdate={handleWaterUpdate}
          />
        </View>
        <View style={styles.halfColumn}>
          <PersonalizedAffirmation 
            category="leisure" 
            compact 
          />
        </View>
      </View>
      
      <GuidedMorningMeditation 
        title="Weekend Meditation"
        description="Center yourself and enjoy the present moment"
        compact
        onComplete={handleMeditationComplete}
      />
      
      {dailyQuote && (
        <DailyQuote 
          quote={dailyQuote.text}
          author={dailyQuote.author}
          category="leisure"
          onRefresh={() => setDailyQuote(getPhaseAppropriateQuote('noon'))}
          compact
        />
      )}
    </View>
  );
  
  // Noon Phase - Stage 12 (Relaxation - Mindfulness, reflection)
  const renderNoonStage12 = () => (
    <View style={styles.stageContainer}>
      <View style={styles.headerRow}>
        <TimeDisplay compact />
        <WeatherWidget weatherData={weatherData} compact />
      </View>
      
      <NoonReflection 
        onSave={handleNoonReflection}
      />
      
      <BreathingExercise 
        title="Weekend Relaxation" 
        description="Take a moment to fully unwind" 
      />
      
      <GratitudeJournal 
        entries={gratitudeEntries}
        onSave={handleGratitudeEntry}
      />
      
      <LeisureActivityCard 
        compact
        onSave={handleLeisureActivity}
      />
      
      {dailyQuote && (
        <DailyQuote 
          quote={dailyQuote.text}
          author={dailyQuote.author}
          category="leisure"
          onRefresh={() => setDailyQuote(getPhaseAppropriateQuote('noon'))}
        />
      )}
      
      {/* Badge Progress Section - Show in noon relaxation mode too */}
      {userPreferences.showBadgeProgress && (
        <BadgeProgressSection 
          badges={badges.filter(b => b.progress > 0 && b.progress < 100).slice(0, 3)}
        />
      )}
    </View>
  );
  
  const renderContent = () => {
    switch (cognitiveStage) {
      // Morning stages
      case 1:
        return renderMorningStage1();
      case 2:
        return renderMorningStage2();
      case 3:
        return renderMorningStage3();
      
      // Work stages
      case 4:
        return renderWorkStage4();
      case 5:
        return renderWorkStage5();
      case 6:
        return renderWorkStage6();
      
      // Evening stages
      case 7:
        return renderEveningStage7();
      case 8:
        return renderEveningStage8();
      case 9:
        return renderEveningStage9();
      
      // Noon stages (weekend/non-work days)
      case 10:
        return renderNoonStage10();
      case 11:
        return renderNoonStage11();
      case 12:
        return renderNoonStage12();
      
      default:
        return renderMorningStage1();
    }
  };
  
  return (
    <TimeBasedBackground>
      <StatusBar style="auto" />
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <StageIndicator />
        {renderContent()}
      </ScrollView>
      
      {/* Badge Unlock Notification */}
      {showBadgeNotification && currentBadgeUnlock && (
        <Animated.View 
          style={[
            styles.badgeNotificationContainer,
            { opacity: badgeNotificationOpacity }
          ]}
        >
          <BadgeUnlockNotification 
            badge={getBadgeById(currentBadgeUnlock)}
            onDismiss={handleBadgeNotificationDismiss}
          />
        </Animated.View>
      )}
    </TimeBasedBackground>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 40,
  },
  stageContainer: {
    gap: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfColumn: {
    flex: 1,
  },
  insightsContainer: {
    gap: 8,
  },
  badgeNotificationContainer: {
    position: 'absolute',
    top: 100,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 1000,
  },
});
