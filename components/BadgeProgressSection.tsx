import React from 'react';
import { View, Text, StyleSheet, Pressable, Animated } from 'react-native';
import { Award, ChevronRight } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import Colors, { getPhaseCardColor, getPhaseCardTextColor } from '@/constants/colors';
import { Badge } from '@/types';
import { useAppStore } from '@/store/appStore';

interface BadgeProgressSectionProps {
  badges: Badge[];
  showTitle?: boolean;
  title?: string;
}

export const BadgeProgressSection: React.FC<BadgeProgressSectionProps> = ({ 
  badges,
  showTitle = false,
  title = "Badge Progress"
}) => {
  const router = useRouter();
  const { currentPhase } = useAppStore();
  
  // Get phase-aware colors
  const cardColor = getPhaseCardColor(currentPhase);
  const textColor = getPhaseCardTextColor(currentPhase);
  
  // Filter badges for night phase to show specific ones
  const displayBadges = currentPhase === 'night' 
    ? badges.filter(badge => badge.id === 'sleep-master' || badge.id === 'reflection-master')
    : badges;
  
  // Animation for badge progress
  const progressAnim = React.useRef(displayBadges.map(() => new Animated.Value(0))).current;
  
  React.useEffect(() => {
    // Animate progress bars sequentially
    displayBadges.forEach((_, index) => {
      Animated.timing(progressAnim[index], {
        toValue: displayBadges[index].progress / 100,
        duration: 1000,
        delay: index * 300,
        useNativeDriver: false
      }).start();
    });
  }, [displayBadges]);
  
  const navigateToProfile = () => {
    router.push('/(tabs)/profile');
  };
  
  if (displayBadges.length === 0) return null;
  
  return (
    <View style={[styles.container, { backgroundColor: cardColor }]}>
      {showTitle && (
        <Text style={[styles.title, { color: textColor }]}>{title}</Text>
      )}
      
      {displayBadges.map((badge, index) => (
        <View key={badge.id} style={styles.badgeItem}>
          <View 
            style={[
              styles.iconContainer,
              { backgroundColor: `${badge.color}20` }
            ]}
          >
            <Award size={20} color={badge.color} />
          </View>
          
          <View style={styles.badgeInfo}>
            <Text style={[styles.badgeName, { color: textColor }]}>{badge.name}</Text>
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <Animated.View 
                  style={[
                    styles.progressFill, 
                    { 
                      width: progressAnim[index].interpolate({
                        inputRange: [0, 1],
                        outputRange: ['0%', '100%']
                      }),
                      backgroundColor: badge.color
                    }
                  ]} 
                />
              </View>
              <Text style={[styles.progressText, { color: textColor }]}>
                {badge.currentValue}/{badge.target}
              </Text>
            </View>
          </View>
        </View>
      ))}
      
      <Pressable 
        style={styles.viewAllButton}
        onPress={navigateToProfile}
      >
        <Text style={[styles.viewAllText, { color: textColor }]}>View All Badges</Text>
        <ChevronRight size={16} color={textColor} />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  badgeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  badgeInfo: {
    flex: 1,
  },
  badgeName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: Colors.light.border,
    borderRadius: 2,
    overflow: 'hidden',
    marginRight: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    minWidth: 40,
    textAlign: 'right',
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    marginTop: 8,
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '600',
    marginRight: 4,
  },
});
