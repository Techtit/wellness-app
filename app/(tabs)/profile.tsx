import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Image, Animated } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { User, Clock, Calendar, ArrowRight, Award, ChevronRight, Target, Droplet, Wind, Sunrise, Moon, BookOpen, Heart, CheckSquare, Coffee, Sunset, BookMarked, Cloud, Flower, Settings } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { router } from 'expo-router';
import Colors from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import { formatTime, formatDate } from '@/utils/dateUtils';
import { MoodIcon } from '@/components/MoodIcon';
import { Badge, BadgeCategory } from '@/types';
import { BadgeUnlockNotification } from '@/components/BadgeUnlockNotification';
import { BadgeProgressSection } from '@/components/BadgeProgressSection';
import PhaseBackgroundImage from '@/components/PhaseBackgroundImage';

export default function ProfileScreen() {
  const { userPreferences, moodEntries, badges, badgeUnlocks, newBadgeUnlocked, clearNewBadgeFlag, alarmStatus } = useAppStore();
  const insets = useSafeAreaInsets();
  const [selectedCategory, setSelectedCategory] = useState<BadgeCategory | 'all'>('all');
  const [selectedBadge, setSelectedBadge] = useState<Badge | null>(null);
  
  // Animation values
  const badgeScaleAnim = React.useRef(new Animated.Value(1)).current;
  const badgeDetailAnim = React.useRef(new Animated.Value(0)).current;
  
  // Clear new badge flag when viewing profile
  React.useEffect(() => {
    if (newBadgeUnlocked) {
      clearNewBadgeFlag();
    }
  }, [newBadgeUnlocked]);
  
  const renderMoodHistory = () => {
    if (moodEntries.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No mood entries yet</Text>
        </View>
      );
    }
    
    return moodEntries.slice(0, 7).map((entry, index) => {
      const date = new Date(entry.date);
      
      return (
        <View key={index} style={styles.moodEntry}>
          <View style={styles.moodDate}>
            <Calendar size={16} color={Colors.light.subtext} />
            <Text style={styles.dateText}>{formatDate(date)}</Text>
          </View>
          <View style={styles.moodContent}>
            <MoodIcon mood={entry.mood} size={24} style={{ marginRight: 12 }} />
            {entry.notes && <Text style={styles.moodNotes}>{entry.notes}</Text>}
          </View>
        </View>
      );
    });
  };
  
  const getBadgeIcon = (badge: Badge) => {
    switch (badge.icon) {
      case 'Sunrise':
        return <Sunrise size={24} color={badge.unlockedAt ? badge.color : Colors.light.inactive} />;
      case 'Clock':
        return <Clock size={24} color={badge.unlockedAt ? badge.color : Colors.light.inactive} />;
      case 'Lotus':
        return <Flower size={24} color={badge.unlockedAt ? badge.color : Colors.light.inactive} />;
      case 'Droplet':
        return <Droplet size={24} color={badge.unlockedAt ? badge.color : Colors.light.inactive} />;
      case 'Wind':
        return <Wind size={24} color={badge.unlockedAt ? badge.color : Colors.light.inactive} />;
      case 'Moon':
        return <Moon size={24} color={badge.unlockedAt ? badge.color : Colors.light.inactive} />;
      case 'Target':
        return <Target size={24} color={badge.unlockedAt ? badge.color : Colors.light.inactive} />;
      case 'CheckSquare':
        return <CheckSquare size={24} color={badge.unlockedAt ? badge.color : Colors.light.inactive} />;
      case 'Coffee':
        return <Coffee size={24} color={badge.unlockedAt ? badge.color : Colors.light.inactive} />;
      case 'BookOpen':
        return <BookOpen size={24} color={badge.unlockedAt ? badge.color : Colors.light.inactive} />;
      case 'Sunset':
        return <Sunset size={24} color={badge.unlockedAt ? badge.color : Colors.light.inactive} />;
      case 'BookMarked':
        return <BookMarked size={24} color={badge.unlockedAt ? badge.color : Colors.light.inactive} />;
      case 'Award':
        return <Award size={24} color={badge.unlockedAt ? badge.color : Colors.light.inactive} />;
      case 'Heart':
        return <Heart size={24} color={badge.unlockedAt ? badge.color : Colors.light.inactive} />;
      case 'Cloud':
        return <Cloud size={24} color={badge.unlockedAt ? badge.color : Colors.light.inactive} />;
      default:
        return <Award size={24} color={badge.unlockedAt ? badge.color : Colors.light.inactive} />;
    }
  };
  
  const getCategoryName = (category: BadgeCategory | 'all'): string => {
    switch (category) {
      case 'morning':
        return 'Morning Mastery';
      case 'wellness':
        return 'Wellness Warrior';
      case 'focus':
        return 'Focus Champion';
      case 'evening':
        return 'Evening Excellence';
      case 'special':
        return 'Special Achievements';
      case 'all':
        return 'All Badges';
      default:
        return 'Badges';
    }
  };
  
  const getCategoryColor = (category: BadgeCategory): string => {
    switch (category) {
      case 'morning':
        return Colors.light.morning.primary;
      case 'wellness':
        return Colors.light.secondary;
      case 'focus':
        return Colors.light.work.primary;
      case 'evening':
        return Colors.light.evening.primary;
      case 'special':
        return '#FFD700'; // Gold
      default:
        return Colors.light.primary;
    }
  };
  
  const getRarityColor = (rarity: string): string => {
    switch (rarity) {
      case 'common':
        return '#A0A0A0'; // Silver
      case 'uncommon':
        return '#0099CC'; // Blue
      case 'rare':
        return '#9933CC'; // Purple
      case 'epic':
        return '#FF6600'; // Orange
      case 'legendary':
        return '#FFD700'; // Gold
      default:
        return '#A0A0A0';
    }
  };
  
  const handleBadgePress = (badge: Badge) => {
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    // Animate badge press
    Animated.sequence([
      Animated.timing(badgeScaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true
      }),
      Animated.timing(badgeScaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true
      })
    ]).start();
    
    // Show badge details
    setSelectedBadge(badge);
    
    // Animate badge detail appearance
    Animated.timing(badgeDetailAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true
    }).start();
  };
  
  const handleCloseBadgeDetail = () => {
    // Animate badge detail disappearance
    Animated.timing(badgeDetailAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true
    }).start(() => {
      setSelectedBadge(null);
    });
  };
  
  const handleAlarmSettingsPress = () => {
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    // Navigate to settings page with smart alarm section parameter
    router.push('/settings?section=smartAlarm');
  };
  
  const filteredBadges = selectedCategory === 'all' 
    ? badges 
    : badges.filter(badge => badge.category === selectedCategory);
  
  const unlockedBadges = badges.filter(badge => badge.unlockedAt);
  const totalBadges = badges.length;
  const unlockedPercentage = Math.round((unlockedBadges.length / totalBadges) * 100);
  
  return (
    <PhaseBackgroundImage>
      <StatusBar style="auto" />
      
      <ScrollView 
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 40 + insets.bottom, paddingTop: 60 + insets.top }
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.profileTitle}>Profile</Text>
        
        <View style={styles.profileCard}>
          <View style={styles.profileHeader}>
            <View style={styles.avatarContainer}>
              <User size={32} color={Colors.light.primary} />
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{userPreferences.name}</Text>
              <Text style={styles.profileSubtitle}>Morning Mind User</Text>
            </View>
            <Pressable 
              style={styles.floatingSettingsButton}
              onPress={() => {
                if (Platform.OS !== 'web') {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }
                router.push('/settings');
              }}
            >
              <Settings size={20} color={Colors.light.primary} />
            </Pressable>
          </View>
          
          <View style={styles.badgeSummary}>
            <View style={styles.badgeProgress}>
              <View style={styles.progressBar}>
                <View 
                  style={[
                    styles.progressFill, 
                    { width: `${unlockedPercentage}%` }
                  ]} 
                />
              </View>
              <Text style={styles.progressText}>
                {unlockedBadges.length} of {totalBadges} badges unlocked
              </Text>
            </View>
          </View>
        </View>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Achievements</Text>
          
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryScroll}
          >
            <Pressable
              style={[
                styles.categoryButton,
                selectedCategory === 'all' && styles.activeCategoryButton
              ]}
              onPress={() => setSelectedCategory('all')}
            >
              <Text 
                style={[
                  styles.categoryButtonText,
                  selectedCategory === 'all' && styles.activeCategoryButtonText
                ]}
              >
                All
              </Text>
            </Pressable>
            
            {(['morning', 'wellness', 'focus', 'evening', 'special'] as BadgeCategory[]).map((category) => (
              <Pressable
                key={category}
                style={[
                  styles.categoryButton,
                  selectedCategory === category && styles.activeCategoryButton,
                  { borderColor: getCategoryColor(category) }
                ]}
                onPress={() => setSelectedCategory(category)}
              >
                <Text 
                  style={[
                    styles.categoryButtonText,
                    selectedCategory === category && styles.activeCategoryButtonText,
                    { color: selectedCategory === category ? 'white' : getCategoryColor(category) }
                  ]}
                >
                  {getCategoryName(category)}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
          
          <View style={styles.badgesContainer}>
            {filteredBadges.map((badge) => (
              <Animated.View 
                key={badge.id} 
                style={[
                  { transform: [{ scale: badgeScaleAnim }] }
                ]}
              >
                <Pressable 
                  style={styles.badgeCard}
                  onPress={() => handleBadgePress(badge)}
                >
                  <View 
                    style={[
                      styles.badgeIconContainer,
                      { 
                        backgroundColor: badge.unlockedAt 
                          ? `${badge.color}20` 
                          : `${Colors.light.inactive}20`,
                        borderColor: badge.unlockedAt 
                          ? badge.color 
                          : Colors.light.inactive
                      }
                    ]}
                  >
                    {getBadgeIcon(badge)}
                  </View>
                  
                  <Text 
                    style={[
                      styles.badgeName,
                      { color: badge.unlockedAt ? Colors.light.text : Colors.light.subtext }
                    ]}
                    numberOfLines={1}
                  >
                    {badge.name}
                  </Text>
                  
                  <View style={styles.badgeProgressBar}>
                    <View 
                      style={[
                        styles.badgeProgressFill, 
                        { 
                          width: `${badge.progress}%`,
                          backgroundColor: badge.unlockedAt 
                            ? badge.color 
                            : Colors.light.inactive
                        }
                      ]} 
                    />
                  </View>
                  
                  <View style={styles.badgeFooter}>
                    <Text style={styles.badgeRarity}>
                      {badge.rarity.charAt(0).toUpperCase() + badge.rarity.slice(1)}
                    </Text>
                    <Text style={styles.badgeProgressText}>
                      {badge.currentValue}/{badge.target}
                    </Text>
                  </View>
                </Pressable>
              </Animated.View>
            ))}
          </View>
          
          {unlockedBadges.length > 0 && (
            <View style={styles.scienceInsightCard}>
              <Text style={styles.scienceInsightTitle}>Science Insight</Text>
              <Text style={styles.scienceInsightText}>
                {unlockedBadges[0].scienceInsight || 
                  "Research shows that tracking achievements increases motivation and leads to better habit formation."}
              </Text>
            </View>
          )}
        </View>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Smart Alarm Settings</Text>
          <Pressable 
            style={styles.card}
            onPress={handleAlarmSettingsPress}
          >
            <View style={styles.settingRow}>
              <View style={styles.settingLabelContainer}>
                <Clock size={20} color={Colors.light.primary} />
                <Text style={styles.settingLabel}>Wake Window</Text>
              </View>
              <View style={styles.settingValueContainer}>
                <Text style={styles.settingValue}>
                  {userPreferences.alarmWindowStart} - {userPreferences.alarmWindowEnd}
                </Text>
                <ChevronRight size={16} color={Colors.light.subtext} />
              </View>
            </View>
            
            <View style={styles.settingRow}>
              <View style={styles.settingLabelContainer}>
                <Calendar size={20} color={Colors.light.primary} />
                <Text style={styles.settingLabel}>Smart Alarm</Text>
              </View>
              <Text style={styles.settingValue}>
                {userPreferences.enableSmartWakeup ? 
                  (userPreferences.enableRecurringAlarms ? 'Recurring' : 'Single') : 
                  'Disabled'
                }
              </Text>
            </View>
            
            {alarmStatus?.isScheduled && (
              <View style={styles.settingRow}>
                <View style={styles.settingLabelContainer}>
                  <Sunrise size={20} color={Colors.light.morning.primary} />
                  <Text style={styles.settingLabel}>Next Alarm</Text>
                </View>
                <Text style={styles.settingValue}>
                  {alarmStatus.nextAlarmTime ? formatTime(new Date(alarmStatus.nextAlarmTime)) : 'Not set'}
                </Text>
              </View>
            )}
            
            <View style={styles.alarmTestButton}>
              <Text style={styles.alarmTestButtonText}>
                Tap to customize alarm settings
              </Text>
            </View>
          </Pressable>
        </View>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Mood History</Text>
          <View style={styles.card}>
            {renderMoodHistory()}
          </View>
        </View>
        
        <Pressable 
          style={styles.editButton}
          onPress={() => router.push('/settings')}
        >
          <Text style={styles.editButtonText}>Edit Profile</Text>
          <ArrowRight size={16} color={Colors.light.primary} />
        </Pressable>
      </ScrollView>
      
      {/* Badge Detail Modal */}
      {selectedBadge && (
        <Animated.View 
          style={[
            styles.badgeDetailContainer,
            {
              opacity: badgeDetailAnim,
              transform: [
                { 
                  translateY: badgeDetailAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [50, 0]
                  })
                }
              ]
            }
          ]}
        >
          <View style={styles.badgeDetailCard}>
            <Pressable 
              style={styles.badgeDetailCloseButton}
              onPress={handleCloseBadgeDetail}
            >
              <Text style={styles.badgeDetailCloseText}>×</Text>
            </Pressable>
            
            <View style={styles.badgeDetailHeader}>
              <View 
                style={[
                  styles.badgeDetailIconContainer,
                  { 
                    backgroundColor: selectedBadge.unlockedAt 
                      ? `${selectedBadge.color}20` 
                      : `${Colors.light.inactive}20`,
                    borderColor: selectedBadge.unlockedAt 
                      ? selectedBadge.color 
                      : Colors.light.inactive
                  }
                ]}
              >
                {getBadgeIcon(selectedBadge)}
              </View>
              
              <Text style={styles.badgeDetailName}>
                {selectedBadge.name}
              </Text>
              
              <Text style={styles.badgeDetailCategory}>
                {getCategoryName(selectedBadge.category)}
              </Text>
              
              <View style={styles.badgeDetailRarityContainer}>
                <Text 
                  style={[
                    styles.badgeDetailRarity,
                    { color: getRarityColor(selectedBadge.rarity) }
                  ]}
                >
                  {selectedBadge.rarity.toUpperCase()}
                </Text>
              </View>
            </View>
            
            <View style={styles.badgeDetailContent}>
              <Text style={styles.badgeDetailDescription}>
                {selectedBadge.description}
              </Text>
              
              <View style={styles.badgeDetailProgressContainer}>
                <Text style={styles.badgeDetailProgressLabel}>Progress</Text>
                <View style={styles.badgeDetailProgressBar}>
                  <View 
                    style={[
                      styles.badgeDetailProgressFill, 
                      { 
                        width: `${selectedBadge.progress}%`,
                        backgroundColor: selectedBadge.unlockedAt 
                          ? selectedBadge.color 
                          : Colors.light.inactive
                      }
                    ]} 
                  />
                </View>
                <Text style={styles.badgeDetailProgressText}>
                  {selectedBadge.currentValue}/{selectedBadge.target}
                </Text>
              </View>
              
              {selectedBadge.scienceInsight && (
                <View style={styles.badgeDetailInsightContainer}>
                  <Text style={styles.badgeDetailInsightTitle}>Science Insight</Text>
                  <Text style={styles.badgeDetailInsightText}>
                    {selectedBadge.scienceInsight}
                  </Text>
                </View>
              )}
              
              {selectedBadge.featureUnlock && (
                <View style={styles.badgeDetailFeatureContainer}>
                  <Text style={styles.badgeDetailFeatureTitle}>Unlocks Feature</Text>
                  <Text style={styles.badgeDetailFeatureText}>
                    {selectedBadge.featureUnlock}
                  </Text>
                </View>
              )}
              
              {selectedBadge.unlockedAt && (
                <Text style={styles.badgeDetailUnlockedDate}>
                  Unlocked on {formatDate(new Date(selectedBadge.unlockedAt))}
                </Text>
              )}
            </View>
          </View>
        </Animated.View>
      )}
    </PhaseBackgroundImage>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  profileTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 20,
  },
  profileCard: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  floatingSettingsButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: `${Colors.light.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 'auto',
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: `${Colors.light.primary}20`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 4,
  },
  profileSubtitle: {
    fontSize: 14,
    color: Colors.light.subtext,
  },
  badgeSummary: {
    marginTop: 8,
  },
  badgeProgress: {
    marginTop: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: Colors.light.border,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.light.primary,
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: Colors.light.subtext,
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 12,
  },
  categoryScroll: {
    paddingBottom: 12,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: Colors.light.primary,
  },
  activeCategoryButton: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  categoryButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.primary,
  },
  activeCategoryButtonText: {
    color: 'white',
  },
  badgesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  badgeCard: {
    width: 160,
    backgroundColor: Colors.light.card,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  badgeIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 1,
  },
  badgeName: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 8,
  },
  badgeProgressBar: {
    height: 4,
    backgroundColor: Colors.light.border,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 8,
  },
  badgeProgressFill: {
    height: '100%',
    backgroundColor: Colors.light.primary,
    borderRadius: 2,
  },
  badgeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badgeRarity: {
    fontSize: 12,
    color: Colors.light.subtext,
  },
  badgeProgressText: {
    fontSize: 12,
    color: Colors.light.subtext,
    fontWeight: '500',
  },
  scienceInsightCard: {
    backgroundColor: Colors.light.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.primary,
  },
  scienceInsightTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 8,
  },
  scienceInsightText: {
    fontSize: 14,
    color: Colors.light.text,
    lineHeight: 20,
  },
  card: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  settingLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingLabel: {
    fontSize: 16,
    color: Colors.light.text,
    marginLeft: 12,
  },
  settingValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingValue: {
    fontSize: 16,
    color: Colors.light.primary,
    fontWeight: '500',
    marginRight: 4,
  },
  alarmTestButton: {
    marginTop: 16,
    alignItems: 'center',
  },
  alarmTestButtonText: {
    fontSize: 14,
    color: Colors.light.primary,
    fontWeight: '500',
  },
  moodEntry: {
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    paddingBottom: 16,
  },
  moodDate: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  dateText: {
    fontSize: 14,
    color: Colors.light.subtext,
    marginLeft: 8,
  },
  moodContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  moodEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  moodNotes: {
    flex: 1,
    fontSize: 14,
    color: Colors.light.text,
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: Colors.light.subtext,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.card,
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
  editButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.primary,
    marginRight: 8,
  },
  // Badge Detail Modal Styles
  badgeDetailContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    zIndex: 1000,
  },
  badgeDetailCard: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    width: '100%',
    maxHeight: '80%',
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  badgeDetailCloseButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.light.border,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  badgeDetailCloseText: {
    fontSize: 24,
    color: Colors.light.text,
    lineHeight: 24,
  },
  badgeDetailHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  badgeDetailIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
  },
  badgeDetailName: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: 4,
    textAlign: 'center',
  },
  badgeDetailCategory: {
    fontSize: 14,
    color: Colors.light.subtext,
    marginBottom: 8,
  },
  badgeDetailRarityContainer: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: Colors.light.background,
    marginBottom: 8,
  },
  badgeDetailRarity: {
    fontSize: 12,
    fontWeight: '700',
  },
  badgeDetailContent: {
    flex: 1,
  },
  badgeDetailDescription: {
    fontSize: 16,
    color: Colors.light.text,
    lineHeight: 22,
    marginBottom: 20,
    textAlign: 'center',
  },
  badgeDetailProgressContainer: {
    marginBottom: 20,
  },
  badgeDetailProgressLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 8,
  },
  badgeDetailProgressBar: {
    height: 8,
    backgroundColor: Colors.light.border,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  badgeDetailProgressFill: {
    height: '100%',
    backgroundColor: Colors.light.primary,
    borderRadius: 4,
  },
  badgeDetailProgressText: {
    fontSize: 14,
    color: Colors.light.subtext,
    textAlign: 'right',
  },
  badgeDetailInsightContainer: {
    backgroundColor: `${Colors.light.primary}10`,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  badgeDetailInsightTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 8,
  },
  badgeDetailInsightText: {
    fontSize: 14,
    color: Colors.light.text,
    lineHeight: 20,
  },
  badgeDetailFeatureContainer: {
    backgroundColor: `${Colors.light.secondary}10`,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  badgeDetailFeatureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 8,
  },
  badgeDetailFeatureText: {
    fontSize: 14,
    color: Colors.light.text,
    lineHeight: 20,
  },
  badgeDetailUnlockedDate: {
    fontSize: 14,
    color: Colors.light.subtext,
    textAlign: 'center',
    marginTop: 8,
  },
});
