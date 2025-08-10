import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Colors from '@/constants/colors';
import SplashScreen from '@/components/SplashScreen';
import GlassNavigationBar from '@/components/GlassNavigationBar';
import ErrorBoundary from '@/components/ErrorBoundary';

// Import screen components
import HomeScreen from './index';
import WellnessScreen from './wellness';
import ProfileScreen from './profile';

export default function TabsLayout() {
  const [showSplash, setShowSplash] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const insets = useSafeAreaInsets();

  console.log('📱 TabsLayout State:', { showSplash, currentIndex });

  const handleSplashComplete = () => {
    console.log('✅ Splash screen completed');
    setShowSplash(false);
  };

  const handleTabPress = (index: number) => {
    console.log('📱 Tab pressed:', index);
    setCurrentIndex(index);
  };

  const pages = [
    {
      name: 'Home',
      component: HomeScreen,
    },
    {
      name: 'Wellness',
      component: WellnessScreen,
    },
    {
      name: 'Profile',
      component: ProfileScreen,
    },
  ];

  const renderCurrentScreen = () => {
    const CurrentComponent = pages[currentIndex].component;
    return <CurrentComponent />;
  };

  return (
    <ErrorBoundary onError={(error, errorInfo) => {
      console.error('🚨 Tabs Layout Error:', error);
      console.error('Error Info:', errorInfo);
    }}>
      <View style={styles.container}>
        {showSplash && <SplashScreen onAnimationComplete={handleSplashComplete} />}
        {!showSplash && (
          <>
            <View style={styles.screenContainer}>
              {renderCurrentScreen()}
            </View>
            <GlassNavigationBar
              currentIndex={currentIndex}
              onTabPress={handleTabPress}
            />
          </>
        )}
      </View>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  screenContainer: {
    flex: 1,
  },
});
