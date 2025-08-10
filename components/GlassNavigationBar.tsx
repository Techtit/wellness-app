import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Dimensions,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

const { width: screenWidth } = Dimensions.get('window');

export interface GlassNavigationBarProps {
  currentIndex: number;
  onTabPress: (index: number) => void;
}

interface TabItem {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
}

const tabs: TabItem[] = [
  { icon: 'home-outline', label: 'Home' },
  { icon: 'heart-outline', label: 'Wellness' },
  { icon: 'person-outline', label: 'Profile' },
];

const GlassNavigationBar: React.FC<GlassNavigationBarProps> = ({
  currentIndex,
  onTabPress,
}) => {
  const insets = useSafeAreaInsets();

  const handleTabPress = (index: number) => {
    if (index !== currentIndex) {
      // Provide haptic feedback on tab change
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onTabPress(index);
    }
  };
  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>      <BlurView
        intensity={Platform.OS === 'ios' ? 15 : 10}
        tint="light"
        style={styles.blurContainer}
      >
        <View style={styles.tabContainer}>
          {tabs.map((tab, index) => (
            <TouchableOpacity
              key={index}
              style={styles.tabItem}
              onPress={() => handleTabPress(index)}
              activeOpacity={0.7}
            >              <Ionicons
                name={tab.icon}
                size={20}
                color={currentIndex === index ? '#FFFFFFFF' : '#FFFFFF99'}
                style={styles.tabIcon}
              />
              <Text
                style={[
                  styles.tabLabel,
                  {
                    color: currentIndex === index ? '#FFFFFFFF' : '#FFFFFF99',
                    fontWeight: currentIndex === index ? '500' : '400',
                  },
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </BlurView>
    </View>
  );
};

const styles = StyleSheet.create({  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
    paddingTop: 8,
    backgroundColor: 'transparent',
    zIndex: 1000,
    borderWidth: 0,
    // Remove all shadows from container
  },blurContainer: {
    borderRadius: 25,
    overflow: 'hidden',
    backgroundColor: 'transparent',
    borderWidth: 0,
    // Remove ALL shadows completely
  },  tabContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    paddingVertical: 8,
    minWidth: screenWidth * 0.55,
    backgroundColor: 'transparent', // Completely transparent - no overlay at all
    borderWidth: 0,
  },tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingVertical: 2,
    borderWidth: 0, // Remove any borders that might create lines
  },tabIcon: {
    marginBottom: 1,
    borderWidth: 0, // Remove any borders
    // Remove shadows that might create lines
  },
  tabLabel: {
    fontSize: 9,
    textAlign: 'center',
    borderWidth: 0, // Remove any borders
    // Remove shadows that might create lines
  },
});

export default GlassNavigationBar;