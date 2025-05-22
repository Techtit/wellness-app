import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Award, Star, Trophy } from 'lucide-react-native';
import { useAppStore } from '@/store/appStore';
import Colors from '@/constants/colors';
import { LinearGradient } from 'expo-linear-gradient';

interface BadgeProgressWidgetProps {
  compact?: boolean;
}

export default function BadgeProgressWidget({ compact = false }: BadgeProgressWidgetProps) {
  const { badges, newBadgeUnlocked } = useAppStore();
  
  // Get badges in progress (not completed and with some progress)
  const inProgressBadges = badges
    .filter(badge => !badge.unlockedAt && badge.progress > 0)
    .sort((a, b) => b.progress - a.progress)
    .slice(0, compact ? 2 : 3);
  
  // Get recently unlocked badges
  const unlockedBadges = badges
    .filter(badge => badge.unlockedAt)
    .sort((a, b) => {
      if (!a.unlockedAt || !b.unlockedAt) return 0;
      return new Date(b.unlockedAt).getTime() - new Date(a.unlockedAt).getTime();
    })
    .slice(0, 1);
  
  // Get badge icon based on rarity
  const getBadgeIcon = (rarity: string, size: number, color: string) => {
    switch (rarity) {
      case 'legendary':
        return <Trophy size={size} color={color} />;
      case 'epic':
        return <Star size={size} color={color} />;
      default:
        return <Award size={size} color={color} />;
    }
  };
  
  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <LinearGradient
          colors={['#FFD700', '#FFC000']}
          style={styles.compactGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.compactHeader}>
            <Award size={16} color="white" />
            <Text style={styles.compactTitle}>Badges</Text>
          </View>
          
          {newBadgeUnlocked && unlockedBadges.length > 0 ? (
            <View style={styles.compactUnlockedContainer}>
              <View style={styles.compactIconContainer}>
                {getBadgeIcon(unlockedBadges[0].rarity, 20, 'white')}
              </View>
              <View style={styles.compactUnlockedContent}>
                <Text style={styles.compactUnlockedLabel}>New Badge!</Text>
                <Text style={styles.compactUnlockedName} numberOfLines={1}>
                  {unlockedBadges[0].name}
                </Text>
              </View>
            </View>
          ) : inProgressBadges.length > 0 ? (
            <View style={styles.compactProgressList}>
              {inProgressBadges.map((badge) => (
                <View key={badge.id} style={styles.compactProgressItem}>
                  <View style={styles.compactBadgeInfo}>
                    <Text style={styles.compactBadgeName} numberOfLines={1}>
                      {badge.name}
                    </Text>
                    <Text style={styles.compactProgressText}>
                      {badge.progress}%
                    </Text>
                  </View>
                  <View style={styles.compactProgressBar}>
                    <View 
                      style={[
                        styles.compactProgressFill,
                        { width: `${badge.progress}%` }
                      ]} 
                    />
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.compactEmptyText}>Complete activities to earn badges</Text>
          )}
        </LinearGradient>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Award size={18} color={Colors.light.primary} />
          <Text style={styles.title}>Badge Progress</Text>
        </View>
        <Text style={styles.subtitle}>
          {badges.filter(b => b.unlockedAt).length}/{badges.length} earned
        </Text>
      </View>
      
      {newBadgeUnlocked && unlockedBadges.length > 0 ? (
        <View style={styles.unlockedContainer}>
          <View style={[
            styles.badgeIconContainer,
            { backgroundColor: unlockedBadges[0].color }
          ]}>
            {getBadgeIcon(unlockedBadges[0].rarity, 28, 'white')}
          </View>
          
          <View style={styles.unlockedContent}>
            <View style={styles.unlockedHeader}>
              <Text style={styles.unlockedLabel}>New Badge Unlocked!</Text>
              <View style={[
                styles.rarityBadge,
                unlockedBadges[0].rarity === 'legendary' && styles.legendaryBadge,
                unlockedBadges[0].rarity === 'epic' && styles.epicBadge,
                unlockedBadges[0].rarity === 'rare' && styles.rareBadge,
                unlockedBadges[0].rarity === 'uncommon' && styles.uncommonBadge,
                unlockedBadges[0].rarity === 'common' && styles.commonBadge,
              ]}>
                <Text style={styles.rarityText}>{unlockedBadges[0].rarity}</Text>
              </View>
            </View>
            
            <Text style={styles.unlockedName}>{unlockedBadges[0].name}</Text>
            <Text style={styles.unlockedDescription} numberOfLines={2}>
              {unlockedBadges[0].description}
            </Text>
            
            <Pressable style={styles.viewButton}>
              <Text style={styles.viewButtonText}>View All Badges</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <>
          {inProgressBadges.length > 0 ? (
            <View style={styles.progressList}>
              {inProgressBadges.map((badge) => (
                <View key={badge.id} style={styles.progressItem}>
                  <View style={styles.progressHeader}>
                    <View style={styles.badgeInfo}>
                      <View style={[
                        styles.smallIconContainer,
                        { backgroundColor: badge.color }
                      ]}>
                        {getBadgeIcon(badge.rarity, 14, 'white')}
                      </View>
                      <Text style={styles.badgeName}>{badge.name}</Text>
                    </View>
                    <Text style={styles.progressPercent}>{badge.progress}%</Text>
                  </View>
                  
                  <View style={styles.progressBarContainer}>
                    <View style={styles.progressBar}>
                      <View 
                        style={[
                          styles.progressFill,
                          { width: `${badge.progress}%`, backgroundColor: badge.color }
                        ]} 
                      />
                    </View>
                    <Text style={styles.progressDetails}>
                      {badge.currentValue}/{badge.target} {badge.target === 1 ? 'completion' : 'completions'}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No badges in progress</Text>
              <Text style={styles.emptySubtext}>Complete activities to earn badges</Text>
            </View>
          )}
          
          <Pressable style={styles.allBadgesButton}>
            <Text style={styles.allBadgesText}>View All Badges</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.light.subtext,
  },
  unlockedContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.3)',
  },
  badgeIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  unlockedContent: {
    flex: 1,
  },
  unlockedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  unlockedLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFD700',
  },
  rarityBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: 'rgba(149, 165, 166, 0.2)',
  },
  legendaryBadge: {
    backgroundColor: 'rgba(155, 89, 182, 0.2)',
  },
  epicBadge: {
    backgroundColor: 'rgba(142, 68, 173, 0.2)',
  },
  rareBadge: {
    backgroundColor: 'rgba(41, 128, 185, 0.2)',
  },
  uncommonBadge: {
    backgroundColor: 'rgba(39, 174, 96, 0.2)',
  },
  commonBadge: {
    backgroundColor: 'rgba(149, 165, 166, 0.2)',
  },
  rarityText: {
    fontSize: 10,
    fontWeight: '500',
    color: Colors.light.text,
  },
  unlockedName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 4,
  },
  unlockedDescription: {
    fontSize: 12,
    color: Colors.light.subtext,
    marginBottom: 12,
  },
  viewButton: {
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    borderRadius: 8,
    paddingVertical: 6,
    alignItems: 'center',
  },
  viewButtonText: {
    color: '#FFD700',
    fontWeight: '600',
    fontSize: 12,
  },
  progressList: {
    gap: 16,
    marginBottom: 16,
  },
  progressItem: {
    gap: 8,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badgeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  smallIconContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeName: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.text,
  },
  progressPercent: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
  },
  progressBarContainer: {
    gap: 4,
  },
  progressBar: {
    height: 6,
    backgroundColor: Colors.light.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressDetails: {
    fontSize: 12,
    color: Colors.light.subtext,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.light.text,
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.light.subtext,
  },
  allBadgesButton: {
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  allBadgesText: {
    color: Colors.light.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  
  // Compact styles
  compactContainer: {
    borderRadius: 16,
    overflow: 'hidden',
    height: 120,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  compactGradient: {
    flex: 1,
    padding: 12,
  },
  compactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  compactTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
  },
  compactUnlockedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    padding: 8,
  },
  compactIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  compactUnlockedContent: {
    flex: 1,
  },
  compactUnlockedLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: 'white',
  },
  compactUnlockedName: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
  },
  compactProgressList: {
    gap: 8,
  },
  compactProgressItem: {
    gap: 4,
  },
  compactBadgeInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  compactBadgeName: {
    fontSize: 12,
    fontWeight: '500',
    color: 'white',
    flex: 1,
  },
  compactProgressText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
  },
  compactProgressBar: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  compactProgressFill: {
    height: '100%',
    backgroundColor: 'white',
    borderRadius: 2,
  },
  compactEmptyText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginTop: 16,
  },
});
