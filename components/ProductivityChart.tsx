import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Colors, { getPhaseCardColor, getPhaseCardTextColor } from '@/constants/colors';
import { useAppStore } from '@/store/appStore';
import { BarChart3 } from 'lucide-react-native';

interface ProductivityChartProps {
  compact?: boolean;
}

export default function ProductivityChart({ compact = false }: ProductivityChartProps) {
  const { productivityMetrics, focusSessions, workTasks, currentPhase } = useAppStore();
  
  // Get phase-aware colors
  const cardColor = getPhaseCardColor(currentPhase);
  const textColor = getPhaseCardTextColor(currentPhase);
  
  // Calculate productivity metrics
  const totalFocusMinutes = focusSessions.reduce((sum, session) => {
    return sum + (session.completed ? session.duration : 0);
  }, 0);
  
  const completedTasks = workTasks.filter(task => task.completed).length;
  const totalTasks = workTasks.length;
  const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
  
  // Mock data for the chart
  const weekdayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const focusData = [120, 95, 150, 85, totalFocusMinutes || 110]; // Minutes per day
  const maxValue = Math.max(...focusData);
  
  if (compact) {
    return (
      <View style={[styles.compactContainer, { backgroundColor: cardColor }]}>
        <View style={styles.compactHeader}>
          <BarChart3 size={16} color={Colors.light.work.primary} />
          <Text style={[styles.compactTitle, { color: textColor }]}>Productivity</Text>
        </View>
        
        <View style={styles.compactMetricsContainer}>
          <View style={styles.compactMetric}>
            <Text style={styles.compactMetricValue}>{totalFocusMinutes}</Text>
            <Text style={styles.compactMetricLabel}>Focus minutes</Text>
          </View>
          
          <View style={styles.compactMetric}>
            <Text style={styles.compactMetricValue}>{completedTasks}</Text>
            <Text style={styles.compactMetricLabel}>Tasks completed</Text>
          </View>
          
          <View style={styles.compactMetric}>
            <Text style={styles.compactMetricValue}>{completionRate.toFixed(0)}%</Text>
            <Text style={styles.compactMetricLabel}>Completion rate</Text>
          </View>
        </View>
      </View>
    );
  }
  
  return (
    <View style={[styles.container, { backgroundColor: cardColor }]}>
      <Text style={[styles.title, { color: textColor }]}>Productivity Insights</Text>
      
      <View style={styles.metricsContainer}>
        <View style={styles.metric}>
          <Text style={styles.metricValue}>{totalFocusMinutes}</Text>
          <Text style={styles.metricLabel}>Focus minutes today</Text>
        </View>
        
        <View style={styles.metric}>
          <Text style={styles.metricValue}>{completedTasks}</Text>
          <Text style={styles.metricLabel}>Tasks completed</Text>
        </View>
        
        <View style={styles.metric}>
          <Text style={styles.metricValue}>{completionRate.toFixed(0)}%</Text>
          <Text style={styles.metricLabel}>Completion rate</Text>
        </View>
      </View>
      
      <Text style={styles.chartTitle}>Weekly Focus Time (minutes)</Text>
      
      <View style={styles.chartContainer}>
        {focusData.map((value, index) => (
          <View key={index} style={styles.barContainer}>
            <View style={styles.barLabelContainer}>
              <Text style={styles.barLabel}>{weekdayLabels[index]}</Text>
            </View>
            <View style={styles.barWrapper}>
              <View 
                style={[
                  styles.bar, 
                  { 
                    height: `${(value / maxValue) * 100}%`,
                    backgroundColor: index === focusData.length - 1 ? Colors.light.work.primary : `${Colors.light.work.primary}80`
                  }
                ]} 
              />
            </View>
            <Text style={styles.barValue}>{value}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 20,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  compactContainer: {
    borderRadius: 12,
    padding: 12,
    marginVertical: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  compactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  compactTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  metricsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  compactMetricsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metric: {
    alignItems: 'center',
    flex: 1,
  },
  compactMetric: {
    alignItems: 'center',
    flex: 1,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.light.work.primary,
    marginBottom: 4,
  },
  compactMetricValue: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.light.work.primary,
    marginBottom: 2,
  },
  metricLabel: {
    fontSize: 12,
    color: Colors.light.subtext,
    textAlign: 'center',
  },
  compactMetricLabel: {
    fontSize: 10,
    color: Colors.light.subtext,
    textAlign: 'center',
  },
  chartTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.text,
    marginBottom: 12,
  },
  chartContainer: {
    flexDirection: 'row',
    height: 150,
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  barContainer: {
    flex: 1,
    alignItems: 'center',
  },
  barLabelContainer: {
    position: 'absolute',
    bottom: -20,
    width: '100%',
    alignItems: 'center',
  },
  barLabel: {
    fontSize: 12,
    color: Colors.light.subtext,
  },
  barWrapper: {
    width: '60%',
    height: '100%',
    justifyContent: 'flex-end',
  },
  bar: {
    width: '100%',
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  barValue: {
    fontSize: 10,
    color: Colors.light.subtext,
    marginTop: 4,
  },
});
