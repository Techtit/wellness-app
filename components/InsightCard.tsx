import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { AIInsight } from '@/types';
import Colors from '@/constants/colors';
import { Lightbulb, Quote, Cloud, Focus, Zap, BookOpen } from 'lucide-react-native';
import { useAppStore } from '@/store/appStore';

interface InsightCardProps {
  insight: AIInsight;
  compact?: boolean;
  onPress?: () => void;
}

export default function InsightCard({ insight, compact = false, onPress }: InsightCardProps) {
  const { text, type } = insight;
  const { currentPhase } = useAppStore();

  // Get phase-specific color
  const getPhaseColor = () => {
    switch (currentPhase) {
      case 'morning':
        return Colors.light.morning.primary;
      case 'work':
        return Colors.light.work.primary;
      case 'evening':
        return Colors.light.evening.primary;
      case 'noon':
        return Colors.light.noon.primary;
      default:
        return Colors.light.primary;
    }
  };

  const renderIcon = () => {
    const color = getPhaseColor();
    const size = compact ? 16 : 24;
    
    switch (type) {
      case 'affirmation':
        return <Lightbulb size={size} color={color} />;
      case 'quote':
        return <Quote size={size} color={color} />;
      case 'weather':
        return <Cloud size={size} color={color} />;
      case 'focus':
        return <Focus size={size} color={color} />;
      case 'tip':
        return <BookOpen size={size} color={color} />;
      case 'leisure':
        return <Zap size={size} color={color} />;
      default:
        return <Lightbulb size={size} color={color} />;
    }
  };

  const getTypeLabel = () => {
    switch (type) {
      case 'affirmation':
        return 'Affirmation';
      case 'quote':
        return 'Quote';
      case 'weather':
        return 'Weather';
      case 'focus':
        return 'Focus Tip';
      case 'tip':
        return 'Productivity Tip';
      case 'leisure':
        return 'Leisure Idea';
      default:
        return 'Insight';
    }
  };

  if (compact) {
    return (
      <TouchableOpacity 
        style={styles.compactContainer}
        onPress={onPress}
        disabled={!onPress}
      >
        <View style={styles.iconContainer}>
          {renderIcon()}
        </View>
        <Text style={styles.compactText} numberOfLines={2}>
          {text}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity 
      style={styles.container}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.header}>
        {renderIcon()}
        <Text style={[styles.type, { color: getPhaseColor() }]}>
          {getTypeLabel()}
        </Text>
      </View>
      <Text style={styles.text}>{text}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    borderRadius: 12,
    padding: 12,
    marginVertical: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconContainer: {
    marginRight: 12,
  },
  type: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  text: {
    fontSize: 16,
    lineHeight: 24,
    color: Colors.light.text,
  },
  compactText: {
    flex: 1,
    fontSize: 14,
    color: Colors.light.text,
  },
});
