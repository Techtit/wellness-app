import React, { useEffect, useRef, useState } from 'react';
import { Stack, useRouter, useRootNavigationState } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '@/store/appStore';
import ErrorBoundary from '@/components/ErrorBoundary';

// Global sound reference for alarm notifications
let globalAlarmSound: Audio.Sound | null = null;

// Export function to stop global alarm sound
export const stopGlobalAlarmSound = async () => {
  try {
    if (globalAlarmSound) {
      await globalAlarmSound.stopAsync();
      await globalAlarmSound.unloadAsync();
      globalAlarmSound = null;
      console.log('🔇 Global alarm sound stopped');
    }
  } catch (error) {
    console.error('Failed to stop global alarm sound:', error);
  }
};

// Set up notification handler with error handling
try {
  Notifications.setNotificationHandler({
    handleNotification: async (notification) => {
      try {
        const isAlarm = notification.request.content.data?.type === 'SMART_ALARM';
        
        return {
          shouldPlaySound: isAlarm, // Only play sound for alarm notifications
          shouldSetBadge: false,
          shouldShowBanner: true,
          shouldShowList: true,
        };
      } catch (error) {
        console.error('Error handling notification:', error);
        return {
          shouldPlaySound: false,
          shouldSetBadge: false,
          shouldShowBanner: true,
          shouldShowList: true,
        };
      }
    },
  });
} catch (error) {
  console.error('Failed to set notification handler:', error);
  console.log('📝 Note: Notifications not available - this is expected in Expo Go with SDK 53+');
}

export default function RootLayout() {
  const soundRef = useRef<Audio.Sound | null>(null);
  const { userPreferences, isFirstLaunch, hasHydrated, setIsFirstLaunch } = useAppStore();
  const router = useRouter();
  const rootNavigationState = useRootNavigationState();
  
  // Navigation safety state
  const [hasAttemptedNavigation, setHasAttemptedNavigation] = useState(false);
  const [navigationAttempts, setNavigationAttempts] = useState(0);
  
  // Check if navigation is truly ready
  const isNavigationReady = rootNavigationState?.key != null;
  
  console.log('🚀 RootLayout State:', {
    isNavigationReady,
    hasHydrated,
    isFirstLaunch,
    hasAttemptedNavigation,
    navigationAttempts,
    rootNavigationState: !!rootNavigationState
  });

  // Safe navigation function with multiple safety checks
  const attemptOnboardingNavigation = async () => {
    // Prevent multiple navigation attempts
    if (hasAttemptedNavigation || navigationAttempts >= 3) {
      console.log('⚠️ Navigation already attempted or max attempts reached');
      return;
    }

    // Comprehensive safety checks
    if (!isNavigationReady) {
      console.log('❌ Navigation not ready, delaying...');
      return;
    }

    if (!hasHydrated) {
      console.log('❌ Store not hydrated, delaying...');
      return;
    }

    if (!isFirstLaunch) {
      console.log('✅ Not first launch, skipping onboarding');
      return;
    }

    try {
      console.log('🚀 Attempting navigation to onboarding...');
      setHasAttemptedNavigation(true);
      setNavigationAttempts(prev => prev + 1);
      
      // Use replace instead of push to prevent back navigation issues
      router.replace('/onboarding');
      console.log('✅ Navigation successful');
      
    } catch (error) {
      console.error('❌ Navigation failed:', error);
      setHasAttemptedNavigation(false); // Reset to allow retry
      
      // Fallback: mark onboarding as complete to prevent infinite loops
      if (navigationAttempts >= 2) {
        console.log('🔄 Max navigation attempts reached, marking onboarding complete');
        setIsFirstLaunch(false);
      }
    }
  };

  // Handle onboarding navigation with proper timing and safety
  useEffect(() => {
    if (isNavigationReady && hasHydrated && isFirstLaunch && !hasAttemptedNavigation) {
      // Add a small delay to ensure everything is properly mounted
      const timer = setTimeout(() => {
        attemptOnboardingNavigation();
      }, 750); // Increased delay for safety

      return () => clearTimeout(timer);
    }
  }, [isNavigationReady, hasHydrated, isFirstLaunch, hasAttemptedNavigation]);

  // Retry mechanism if navigation fails
  useEffect(() => {
    if (isNavigationReady && hasHydrated && isFirstLaunch && !hasAttemptedNavigation && navigationAttempts > 0 && navigationAttempts < 3) {
      console.log(`🔄 Retrying navigation attempt ${navigationAttempts + 1}`);
      const retryTimer = setTimeout(() => {
        attemptOnboardingNavigation();
      }, 1000 * navigationAttempts); // Progressive delay

      return () => clearTimeout(retryTimer);
    }
  }, [isNavigationReady, hasHydrated, isFirstLaunch, hasAttemptedNavigation, navigationAttempts]);

  useEffect(() => {
    // Request notification permissions and set up categories
    const requestPermissions = async () => {
      try {
        // Check if notifications are available (not in Expo Go with SDK 53+)
        if (!Notifications.getExpoPushTokenAsync) {
          console.log('📱 Running in environment without push notification support');
          return;
        }

        const { status } = await Notifications.requestPermissionsAsync();
        if (status !== 'granted') {
          console.warn('Notification permissions not granted');
          return;
        }

        // Set up notification categories for alarms
        await Notifications.setNotificationCategoryAsync('alarm', [
          {
            identifier: 'dismiss',
            buttonTitle: 'Dismiss',
            options: {
              isDestructive: true,
            },
          },
          {
            identifier: 'snooze',
            buttonTitle: 'Snooze',
            options: {
              isAuthenticationRequired: false,
            },
          },
        ]);

        console.log('✅ Notification permissions and categories set up');
      } catch (error) {
        console.error('❌ Failed to set up notifications:', error);
        // Don't crash the app - notifications might not be available in current environment
        console.log('📝 Note: Push notifications are not available in Expo Go with SDK 53+');
      }
    };    // Set up foreground notification listener for alarm sound
    let foregroundSubscription: any = null;
    let responseSubscription: any = null;
    
    try {
      foregroundSubscription = Notifications.addNotificationReceivedListener(async (notification) => {
        const isAlarm = notification.request.content.data?.type === 'SMART_ALARM';
        
        // Only play sound if it's an alarm AND smart alarm is currently enabled
        if (isAlarm && userPreferences.enableSmartWakeup) {
          console.log('🚨 Alarm notification received - smart alarm enabled - starting looping sound');
          await playAlarmSound();
          
          // Start alarm vibration if enabled
          if (userPreferences.enableAlarmVibration) {
            console.log('🔊 Starting alarm vibration from notification');
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          }
        } else if (isAlarm && !userPreferences.enableSmartWakeup) {
          console.log('⚠️ Alarm notification received but smart alarm is disabled - ignoring');
        }
      });

      // Set up notification response listener
      responseSubscription = Notifications.addNotificationResponseReceivedListener(async (response) => {
        const data = response.notification.request.content.data;
        
        // If this is a smart alarm notification, handle based on current settings
        if (data?.type === 'SMART_ALARM') {          if (userPreferences.enableSmartWakeup) {
            console.log('🚨 Alarm notification tapped - smart alarm enabled - stopping sound and navigating');
            await stopAlarmSound();
            try {
              router.push('/alarm-ring');
            } catch (error) {
              console.error('❌ Failed to navigate to alarm screen:', error);
            }
          } else {
            console.log('⚠️ Alarm notification tapped but smart alarm is disabled - stopping any sound');
            await stopAlarmSound();
            // Don't navigate to alarm screen if smart alarm is disabled
          }
        }
      });
    } catch (error) {
      console.error('Failed to set up notification listeners:', error);
      console.log('📝 Note: Notification listeners not available - this is expected in Expo Go with SDK 53+');
    }

    requestPermissions();    return () => {
      foregroundSubscription.remove();
      responseSubscription.remove();
      stopAlarmSound();
    };
  }, [userPreferences.enableSmartWakeup]); // Add dependency to re-register listeners when smart alarm preference changes

  const playAlarmSound = async () => {
    try {
      // Stop any existing sound first
      await stopAlarmSound();

      // Configure audio mode for alarm
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: false,
        playThroughEarpieceAndroid: false,
      });

      // Load and play the alarm sound
      const { sound } = await Audio.Sound.createAsync(
        require('@/assets/sounds/br_1.mp3'),
        {
          shouldPlay: true,
          isLooping: true,
          volume: 1.0,
        }
      );

      soundRef.current = sound;
      globalAlarmSound = sound;
      
      console.log('🔊 Alarm sound started looping');
    } catch (error) {
      console.error('Failed to play alarm sound:', error);
    }
  };

  const stopAlarmSound = async () => {
    try {
      if (soundRef.current) {
        await soundRef.current.stopAsync();
        await soundRef.current.unloadAsync();
        soundRef.current = null;
      }
      
      if (globalAlarmSound) {
        await globalAlarmSound.stopAsync();
        await globalAlarmSound.unloadAsync();
        globalAlarmSound = null;
      }
      
      console.log('🔇 Alarm sound stopped');
    } catch (error) {
      console.error('Failed to stop alarm sound:', error);
    }
  };
  return (
    <ErrorBoundary onError={(error, errorInfo) => {
      console.error('🚨 Root Layout Error:', error);
      console.error('Error Info:', errorInfo);
    }}>
      <SafeAreaProvider>
        <StatusBar style="auto" />
        <Stack
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="settings" options={{ headerShown: false }} />
          <Stack.Screen name="record-sleep" options={{ headerShown: false }} />
          <Stack.Screen name="sleep-analytics" options={{ headerShown: false }} />
          <Stack.Screen name="alarm-ring" options={{ headerShown: false }} />
        </Stack>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}
