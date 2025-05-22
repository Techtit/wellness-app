import React from 'react';
import { View, Text, StyleSheet, Pressable, Animated } from 'react-native';
import { Award } from 'lucide-react-native';
import { Colors } from '@/constants/colors';
import { Badge } from '@/types';

interface BadgeUnlockNotificationProps {
  badge?: Badge;
  onDismiss: () => void;
}

export const BadgeUnlockNotification: React.FC<BadgeUnlockNotificationProps> = ({ 
  badge,
  onDismiss
}) => {
  // Animation for the badge icon
  const rotateAnim = React.useRef(new Animated.Value(0)).current;
  const scaleAnim = React.useRef(new Animated.Value(0.5)).current;
  
  React.useEffect(() => {
    // Start rotation animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true
        }),
        Animated.timing(rotateAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true
        })
      ])
    ).start();
    
    // Start scale animation
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 4,
      tension: 40,
      useNativeDriver: true
    }).start();
  }, []);
  
  // Interpolate rotation value
  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg']
  });
  
  if (!badge) return null;
  
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Pressable 
          style={styles.closeButton}
          onPress={onDismiss}
        >
          <Text style={styles.closeText}>×</Text>
        </Pressable>
        
        <Text style={styles.title}>Badge Unlocked!</Text>
        
        <Animated.View 
          style={[
            styles.iconContainer,
            { 
              backgroundColor: `${badge.color}20`,
              borderColor: badge.color,
              transform: [
                { rotate: spin },
                { scale: scaleAnim }
              ]
            }
          ]}
        >
          <Award size={32} color={badge.color} />
        </Animated.View>
        
        <Text style={styles.badgeName}>{badge.name}</Text>
        
        <Text style={styles.badgeDescription}>{badge.description}</Text>
        
        {badge.featureUnlock && (
          <View style={styles.featureContainer}>
            <Text style={styles.featureTitle}>New Feature Unlocked</Text>
            <Text style={styles.featureText}>{badge.featureUnlock}</Text>
          </View>
        )}
        
        <Pressable 
          style={[styles.viewButton, { backgroundColor: badge.color }]}
          onPress={onDismiss}
        >
          <Text style={styles.viewButtonText}>Awesome!</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    maxWidth: 320,
  },
  card: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.light.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    fontSize: 18,
    color: Colors.light.text,
    lineHeight: 18,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: 16,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
  },
  badgeName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 8,
  },
  badgeDescription: {
    fontSize: 14,
    color: Colors.light.subtext,
    textAlign: 'center',
    marginBottom: 16,
  },
  featureContainer: {
    backgroundColor: Colors.light.background,
    borderRadius: 8,
    padding: 12,
    width: '100%',
    marginBottom: 16,
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 4,
  },
  featureText: {
    fontSize: 13,
    color: Colors.light.subtext,
  },
  viewButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: Colors.light.primary,
  },
  viewButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
  },
});
