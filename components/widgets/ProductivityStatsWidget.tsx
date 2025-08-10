import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { BarChart2, Clock, CheckSquare, Zap } from 'lucide-react-native';
import { useAppStore } from '@/store/appStore';
import Colors from '@/constants/colors';
import { LinearGradient } from 'expo-linear-gradient';

interface ProductivityStatsWidgetProps {
  compact?: boolean;
}

export default function ProductivityStatsWidget({ compact = false }: ProductivityStatsWidgetProps) {
  const { 
    productivityMetrics, 
    focusSessions, 
    workTasks 
  } = useAppStore();
  
  // Calculate today's stats
  const today = new Date().toISOString().split('T')[0];
  
  // Focus time today (in minutes)
  const focusTimeToday = focusSessions
    .filter(session => session.date.startsWith(today) && session.completed)
    .reduce((total, session) => total + session.duration, 0);
  
  // Tasks completed today
  const tasksCompletedToday = workTasks
    .filter(task => {
      if (!task.completed || !task.dueDate) return false;
      return new Date(task.dueDate).toISOString().startsWith(today);
    })
    .length;
  
  // Energy level today (average if multiple entries)
  const todayMetrics = productivityMetrics.find(metric => metric.date === today);
  const energyLevelToday = todayMetrics ? todayMetrics.energyLevel : 0;
  
  // Calculate 7-day averages
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - i);
    return date.toISOString().split('T')[0];
  });
  
  const focusTime7DayAvg = Math.round(
    focusSessions
      .filter(session => 
        last7Days.includes(session.date.split('T')[0]) && 
        session.completed
      )
      .reduce((total, session) => total + session.duration, 0) / 7
  );
  
  const tasksCompleted7DayAvg = Math.round(
    workTasks
      .filter(task => {
        if (!task.completed || !task.dueDate) return false;
        return last7Days.includes(new Date(task.dueDate).toISOString().split('T')[0]);
      })
      .length / 7
  );
  
  // Format time (minutes to hours and minutes)
  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    
    if (hours === 0) {
      return `${mins}m`;
    } else if (mins === 0) {
      return `${hours}h`;
    } else {
      return `${hours}h ${mins}m`;
    }
  };
  
  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <LinearGradient
          colors={['#5B8AF9', '#4A7DF7']}
          style={styles.compactGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.compactHeader}>
            <BarChart2 size={16} color="white" />
            <Text style={styles.compactTitle}>Productivity</Text>
          </View>
          
          <View style={styles.compactStatsGrid}>
            <View style={styles.compactStatItem}>
              <Clock size={14} color="white" />
              <Text style={styles.compactStatValue}>
                {formatTime(focusTimeToday)}
              </Text>
              <Text style={styles.compactStatLabel}>Focus</Text>
            </View>
            
            <View style={styles.compactStatItem}>
              <CheckSquare size={14} color="white" />
              <Text style={styles.compactStatValue}>
                {tasksCompletedToday}
              </Text>
              <Text style={styles.compactStatLabel}>Tasks</Text>
            </View>
            
            <View style={styles.compactStatItem}>
              <Zap size={14} color="white" />
              <Text style={styles.compactStatValue}>
                {energyLevelToday}/10
              </Text>
              <Text style={styles.compactStatLabel}>Energy</Text>
            </View>
          </View>
        </LinearGradient>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <BarChart2 size={18} color={Colors.light.primary} />
          <Text style={styles.title}>Productivity Stats</Text>
        </View>
        <Text style={styles.subtitle}>Today</Text>
      </View>
      
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <View style={styles.statHeader}>
            <Clock size={18} color={Colors.light.primary} />
            <Text style={styles.statTitle}>Focus Time</Text>
          </View>
          
          <Text style={styles.statValue}>{formatTime(focusTimeToday)}</Text>
          
          <View style={styles.comparisonContainer}>
            <Text style={styles.comparisonLabel}>7-day avg:</Text>
            <Text style={styles.comparisonValue}>{formatTime(focusTime7DayAvg)}</Text>
            
            {focusTimeToday > focusTime7DayAvg ? (
              <Text style={styles.positiveChange}>↑</Text>
            ) : focusTimeToday < focusTime7DayAvg ? (
              <Text style={styles.negativeChange}>↓</Text>
            ) : (
              <Text style={styles.neutralChange}>→</Text>
            )}
          </View>
        </View>
        
        <View style={styles.statCard}>
          <View style={styles.statHeader}>
            <CheckSquare size={18} color={Colors.light.primary} />
            <Text style={styles.statTitle}>Tasks Completed</Text>
          </View>
          
          <Text style={styles.statValue}>{tasksCompletedToday}</Text>
          
          <View style={styles.comparisonContainer}>
            <Text style={styles.comparisonLabel}>7-day avg:</Text>
            <Text style={styles.comparisonValue}>{tasksCompleted7DayAvg}</Text>
            
            {tasksCompletedToday > tasksCompleted7DayAvg ? (
              <Text style={styles.positiveChange}>↑</Text>
            ) : tasksCompletedToday < tasksCompleted7DayAvg ? (
              <Text style={styles.negativeChange}>↓</Text>
            ) : (
              <Text style={styles.neutralChange}>→</Text>
            )}
          </View>
        </View>
        
        <View style={styles.statCard}>
          <View style={styles.statHeader}>
            <Zap size={18} color={Colors.light.primary} />
            <Text style={styles.statTitle}>Energy Level</Text>
          </View>
          
          <Text style={styles.statValue}>{energyLevelToday}/10</Text>
          
          <View style={styles.energyBarContainer}>
            <View style={styles.energyBar}>
              <View 
                style={[
                  styles.energyFill,
                  { width: `${energyLevelToday * 10}%` },
                  energyLevelToday <= 3 && styles.lowEnergy,
                  energyLevelToday > 3 && energyLevelToday <= 7 && styles.mediumEnergy,
                  energyLevelToday > 7 && styles.highEnergy,
                ]} 
              />
            </View>
          </View>
        </View>
      </View>
      
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Tap to view detailed productivity insights
        </Text>
      </View>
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
  statsGrid: {
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  statTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.text,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: 8,
  },
  comparisonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  comparisonLabel: {
    fontSize: 12,
    color: Colors.light.subtext,
    marginRight: 4,
  },
  comparisonValue: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.light.text,
    marginRight: 4,
  },
  positiveChange: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2ECC71',
  },
  negativeChange: {
    fontSize: 14,
    fontWeight: '700',
    color: '#E74C3C',
  },
  neutralChange: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.light.subtext,
  },
  energyBarContainer: {
    marginTop: 4,
  },
  energyBar: {
    height: 6,
    backgroundColor: Colors.light.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  energyFill: {
    height: '100%',
    borderRadius: 3,
  },
  lowEnergy: {
    backgroundColor: '#E74C3C',
  },
  mediumEnergy: {
    backgroundColor: '#F39C12',
  },
  highEnergy: {
    backgroundColor: '#2ECC71',
  },
  footer: {
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: Colors.light.subtext,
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
  compactStatsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flex: 1,
  },
  compactStatItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  compactStatValue: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
    marginVertical: 4,
  },
  compactStatLabel: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.8)',
  },
});
