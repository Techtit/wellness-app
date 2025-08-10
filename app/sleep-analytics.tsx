import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft, Moon, TrendingUp, Clock, Brain } from 'lucide-react-native';
import { router } from 'expo-router';
import Colors, { getPhaseCardColor, getPhaseCardTextColor } from '@/constants/colors';
import PhaseBackgroundImage from '@/components/PhaseBackgroundImage';
import { useAppStore } from '@/store/appStore';
import { 
  SleepData, 
  SleepTrend,
  loadSleepData, 
  getSleepTrends,
  getQualityScore,
  getSleepQualityMessage,
  formatTime
} from '@/utils/sleepUtils';
import Svg, { Circle, Path, Line, Text as SvgText } from 'react-native-svg';

export default function SleepAnalyticsScreen() {
  const insets = useSafeAreaInsets();
  const { currentPhase } = useAppStore();
  const [sleepData, setSleepData] = useState<SleepData[]>([]);
  const [trends, setTrends] = useState<SleepTrend[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Get phase-aware colors
  const cardColor = getPhaseCardColor(currentPhase);
  const textColor = getPhaseCardTextColor(currentPhase);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const data = await loadSleepData();
      setSleepData(data);
      
      const sleepTrends = getSleepTrends(data);
      setTrends(sleepTrends);
    } catch (error) {
      console.error('Error loading sleep analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getLastNightData = () => {
    return sleepData[sleepData.length - 1];
  };  const getWeeklyAverage = () => {
    if (sleepData.length === 0 || sleepData.length < 7) return null;
    
    const recentData = sleepData.slice(-7);
    const avgEfficiency = recentData.reduce((sum, d) => sum + (d.sleepEfficiency || 0), 0) / recentData.length;
    // Fix: deepSleep and remSleep are already in minutes, so we need to convert to percentage properly
    const avgDeepSleep = recentData.reduce((sum, d) => {
      const deepSleepPercent = (d.totalSleep > 0 && d.deepSleep >= 0) ? (d.deepSleep / d.totalSleep) * 100 : 0;
      return sum + deepSleepPercent;
    }, 0) / recentData.length;    const avgRemSleep = recentData.reduce((sum, d) => {
      const remSleepPercent = (d.totalSleep > 0 && d.remSleep >= 0) ? (d.remSleep / d.totalSleep) * 100 : 0;
      return sum + remSleepPercent;
    }, 0) / recentData.length;
    
    // Calculate most common sleep quality in the week
    const qualityCount = recentData.reduce((acc, d) => {
      acc[d.quality] = (acc[d.quality] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const mostCommonQuality = Object.keys(qualityCount).reduce((a, b) => 
      qualityCount[a] > qualityCount[b] ? a : b
    );
    
    return {
      efficiency: Math.round(avgEfficiency || 0),
      deepSleep: Math.round(avgDeepSleep || 0),
      remSleep: Math.round(avgRemSleep || 0),
      quality: mostCommonQuality
    };
  };const getSleepDebt = () => {
    if (sleepData.length === 0) return 0;
    
    const optimalSleep = 7.5 * 60; // 7.5 hours in minutes as baseline
    let totalDebt = 0;
    
    // Calculate cumulative sleep debt - debt accumulates when sleep < 7.5 hours
    sleepData.forEach(d => {
      const deficit = optimalSleep - d.totalSleep;
      if (deficit > 0) {
        totalDebt += deficit; // Add to debt if sleep was insufficient
      }
      // Note: We don't subtract from debt for oversleeping as debt doesn't get "paid back" that way
    });
      return Math.round(totalDebt / 60 * 10) / 10; // Convert to hours with 1 decimal place
  };

  const getSleepQualityColor = (quality: string) => {
    switch (quality) {
      case 'excellent':
        return '#4CAF50'; // Green
      case 'very good':
        return '#8BC34A'; // Light Green
      case 'good':
        return '#FFC107'; // Yellow
      case 'fair':
        return '#FF9800'; // Orange
      case 'poor':
        return '#F44336'; // Red
      default:
        return Colors.light.text;
    }
  };
  const generateTrendChart = () => {
    if (sleepData.length === 0) return null;
    
    const chartWidth = 320;
    const chartHeight = 180;
    const padding = 50;
    const plotWidth = chartWidth - (padding * 2);
    const plotHeight = chartHeight - (padding * 2);
    
    // Get last 7 days of data, pad with empty if needed
    const last7Days = sleepData.slice(-7);
    const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    
    // Create data array for the last 7 days
    const chartData = Array.from({ length: 7 }, (_, index) => {
      const dataIndex = last7Days.length - 7 + index;
      const data = dataIndex >= 0 ? last7Days[dataIndex] : null;
      const sleepHours = data ? data.totalSleep / 60 : 0; // Convert minutes to hours
      
      return {
        day: dayLabels[index],
        hours: sleepHours,
        hasData: !!data
      };
    });
    
    const maxHours = Math.max(10, Math.max(...chartData.map(d => d.hours))); // Minimum 10 hours for scale
    const barWidth = plotWidth / chartData.length * 0.7; // 70% of available space for bars
    const barSpacing = plotWidth / chartData.length;
    
    return (
      <Svg width={chartWidth} height={chartHeight} style={styles.chart}>
        {/* Grid lines for hours */}
        {[0, 2, 4, 6, 8, 10].map((hours) => {
          const y = padding + plotHeight - (hours / maxHours) * plotHeight;
          return (
            <Line
              key={hours}
              x1={padding}
              y1={y}
              x2={padding + plotWidth}
              y2={y}
              stroke="#E5E5E5"
              strokeWidth="1"
              opacity={0.5}
            />
          );
        })}
          {/* Bars */}
        {chartData.map((item, index) => {
          const barHeight = (item.hours / maxHours) * plotHeight;
          const x = padding + index * barSpacing + (barSpacing - barWidth) / 2;
          const y = padding + plotHeight - barHeight;
          
          return (
            <React.Fragment key={index}>
              {/* Bar using Rectangle */}
              <Path
                d={`M ${x} ${y + barHeight} L ${x} ${y} L ${x + barWidth} ${y} L ${x + barWidth} ${y + barHeight} Z`}
                fill={item.hasData ? Colors.light.primary : '#E5E5E5'}
                opacity={item.hasData ? 1 : 0.3}
              />
                {/* Hour label on top of bar */}
              {item.hasData && item.hours > 0 && (
                <SvgText
                  x={x + barWidth / 2}
                  y={y - 5}
                  fontSize="10"
                  fill="#FFFFFF"
                  textAnchor="middle"
                >
                  {item.hours.toFixed(1)}h
                </SvgText>
              )}
              
              {/* Day label at bottom */}
              <SvgText
                x={x + barWidth / 2}
                y={padding + plotHeight + 15}
                fontSize="12"
                fill="#FFFFFF"
                textAnchor="middle"
              >
                {item.day}
              </SvgText>
            </React.Fragment>
          );
        })}
          {/* Y-axis labels (hours) */}
        {[0, 2, 4, 6, 8, 10].map((hours) => {
          const y = padding + plotHeight - (hours / maxHours) * plotHeight;
          return (
            <SvgText
              key={hours}
              x={padding - 10}
              y={y + 4}
              fontSize="12"
              fill="#FFFFFF"
              textAnchor="end"
            >
              {hours}h
            </SvgText>
          );
        })}
        
        {/* Chart title */}
        <SvgText
          x={chartWidth / 2}
          y={20}
          fontSize="14"
          fill="#FFFFFF"
          textAnchor="middle"
          fontWeight="600"
        >
          Sleep Hours by Day
        </SvgText>
      </Svg>
    );
  };

  const getPersonalizedRecommendations = () => {
    const lastNight = getLastNightData();
    const weeklyAvg = getWeeklyAverage();
    const sleepDebt = getSleepDebt();
    
    const recommendations = [];
    
    if (sleepDebt > 2) {      recommendations.push({
        title: "Reduce Sleep Debt",
        message: `You have ${sleepDebt.toFixed(1)} hours of cumulative sleep debt. Aim for 7.5+ hours nightly to prevent further accumulation.`,
        icon: "🛌"
      });
    }
    
    if (weeklyAvg && weeklyAvg.efficiency < 80) {
      recommendations.push({
        title: "Improve Sleep Efficiency",
        message: "Your sleep efficiency is below 80%. Consider limiting screen time before bed and keeping your bedroom cool.",
        icon: "⚡"
      });
    }
    
    if (weeklyAvg && weeklyAvg.deepSleep < 20) {
      recommendations.push({
        title: "Boost Deep Sleep",
        message: "Try exercising earlier in the day and avoiding caffeine after 2 PM to improve deep sleep.",
        icon: "💤"
      });
    }
    
    if (weeklyAvg && weeklyAvg.remSleep < 20) {
      recommendations.push({
        title: "Enhance REM Sleep",
        message: "Maintain a consistent sleep schedule and reduce alcohol consumption for better REM sleep.",
        icon: "🧠"
      });
    }
    
    return recommendations.slice(0, 3);
  };

  const lastNight = getLastNightData();
  const weeklyAvg = getWeeklyAverage();
  const sleepDebt = getSleepDebt();
  const recommendations = getPersonalizedRecommendations();
  return (
    <PhaseBackgroundImage>
      <StatusBar style="auto" />
      
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ChevronLeft size={24} color={Colors.light.primary} />
        </Pressable>
        
        <View style={styles.headerContent}>
          <Text style={styles.title}>Sleep Analytics</Text>
          <Text style={styles.subtitle}>Detailed sleep insights and trends</Text>
        </View>
      </View>
      
      <ScrollView 
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 40 + insets.bottom }
        ]}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading sleep analytics...</Text>
          </View>
        ) : (
          <>            {/* Last Night Summary */}
            {lastNight && (
              <View style={[styles.card, { backgroundColor: cardColor }]}>
                <View style={styles.cardHeader}>
                  <Moon size={20} color={Colors.light.primary} />
                  <Text style={[styles.cardTitle, { color: textColor }]}>Last Night</Text>
                </View>
                  <View style={styles.statsGrid}>                  <View style={styles.statCard}>
                    <Text style={styles.statValue}>{Math.round(lastNight.sleepEfficiency)}%</Text>
                    <Text style={styles.statLabel}>Efficiency</Text>
                  </View>
                  <View style={styles.statCard}>
                    <Text style={styles.statValue}>
                      {lastNight.totalSleep > 0 ? 
                        Math.round((lastNight.deepSleep / lastNight.totalSleep) * 100) : 0}%
                    </Text>
                    <Text style={styles.statLabel}>Deep Sleep</Text>
                  </View>
                  <View style={styles.statCard}>
                    <Text style={styles.statValue}>
                      {lastNight.totalSleep > 0 ? 
                        Math.round((lastNight.remSleep / lastNight.totalSleep) * 100) : 0}%
                    </Text>
                    <Text style={styles.statLabel}>REM Sleep</Text>
                  </View>                  <View style={styles.statCard}>                    <Text style={[
                      styles.statQualityValue,
                      { color: getSleepQualityColor(lastNight.quality) }
                    ]}>
                      {lastNight.quality.charAt(0).toUpperCase() + lastNight.quality.slice(1)}
                    </Text>
                    <Text style={styles.statLabel}>Quality</Text>
                  </View>
                </View>
              </View>
            )}            {/* 7-Day Trend Chart */}
            {sleepData.length >= 7 && (
              <View style={[styles.card, { backgroundColor: cardColor }]}>
                <View style={styles.cardHeader}>
                  <TrendingUp size={20} color={Colors.light.primary} />
                  <Text style={[styles.cardTitle, { color: textColor }]}>7-Day Sleep Hours Trend</Text>
                </View>
                
                <View style={styles.chartContainer}>
                  {generateTrendChart()}
                </View>
              </View>
            )}            {/* Weekly Averages */}
            {weeklyAvg && (
              <View style={[styles.card, { backgroundColor: cardColor }]}>
                <View style={styles.cardHeader}>
                  <Brain size={20} color={Colors.light.primary} />
                  <Text style={[styles.cardTitle, { color: textColor }]}>Weekly Averages</Text>
                </View>
                  <View style={styles.statsGrid}>                  <View style={styles.statCard}>
                    <Text style={styles.statValue}>{weeklyAvg.efficiency}%</Text>
                    <Text style={styles.statLabel}>Efficiency</Text>
                  </View>
                  <View style={styles.statCard}>
                    <Text style={styles.statValue}>{weeklyAvg.deepSleep}%</Text>
                    <Text style={styles.statLabel}>Deep Sleep</Text>
                  </View>
                  <View style={styles.statCard}>
                    <Text style={styles.statValue}>{weeklyAvg.remSleep}%</Text>
                    <Text style={styles.statLabel}>REM Sleep</Text>
                  </View>                  <View style={styles.statCard}>                    <Text style={[
                      styles.statQualityValue,
                      { color: getSleepQualityColor(weeklyAvg.quality) }
                    ]}>
                      {weeklyAvg.quality.charAt(0).toUpperCase() + weeklyAvg.quality.slice(1)}
                    </Text>
                    <Text style={styles.statLabel}>Quality</Text>
                  </View>
                </View>
              </View>
            )}            {/* Insufficient Data Message */}
            {!weeklyAvg && sleepData.length < 7 && (
              <View style={[styles.card, { backgroundColor: cardColor }]}>
                <View style={styles.cardHeader}>
                  <Brain size={20} color={Colors.light.primary} />
                  <Text style={[styles.cardTitle, { color: textColor }]}>Weekly Insights</Text>
                </View>
                <View style={styles.insufficientDataContainer}>
                  <Text style={styles.insufficientDataIcon}>📊</Text>
                  <Text style={styles.insufficientDataMessage}>
                    Use morning for 7 days to uncover your grogginess
                  </Text>
                  <Text style={styles.insufficientDataSubtext}>
                    Track your sleep for {7 - sleepData.length} more day{7 - sleepData.length !== 1 ? 's' : ''} to see weekly patterns
                  </Text>
                </View>
              </View>
            )}            {/* Sleep Debt */}
            <View style={[styles.card, { backgroundColor: cardColor }]}>
              <View style={styles.cardHeader}>
                <Clock size={20} color={Colors.light.warning} />
                <Text style={[styles.cardTitle, { color: textColor }]}>Sleep Debt</Text>
              </View>
              
              <View style={styles.debtContainer}>                <Text style={[
                  styles.debtValue,
                  { color: sleepDebt > 2 ? Colors.light.error : Colors.light.success }
                ]}>
                  {sleepDebt.toFixed(1)} hours
                </Text><Text style={styles.debtDescription}>
                  {sleepDebt > 2 
                    ? "Cumulative sleep debt from getting less than 7.5 hours of sleep" 
                    : sleepDebt > 0
                    ? "Minor sleep debt - try to get 7.5+ hours consistently"
                    : "Excellent! You're maintaining healthy sleep patterns"
                  }
                </Text>
              </View>
            </View>            {/* Personalized Recommendations */}
            {recommendations.length > 0 && (
              <View style={[styles.card, { backgroundColor: cardColor }]}>
                <View style={styles.cardHeader}>
                  <Text style={[styles.cardTitle, { color: textColor }]}>Personalized Recommendations</Text>
                </View>
                
                <View style={styles.recommendationsContainer}>
                  {recommendations.map((rec, index) => (
                    <View key={index} style={styles.recommendationCard}>
                      <View style={styles.recommendationHeader}>
                        <Text style={styles.recommendationIcon}>{rec.icon}</Text>
                        <Text style={styles.recommendationTitle}>{rec.title}</Text>
                      </View>
                      <Text style={styles.recommendationMessage}>{rec.message}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </>
        )}      </ScrollView>
    </PhaseBackgroundImage>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.light.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  headerContent: {
    flex: 1,
  },  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#FFFFFF',
  },
  scrollContent: {
    paddingHorizontal: 20,
    gap: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },  loadingText: {
    fontSize: 16,
    color: '#FFFFFF',
  },card: {
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  statCard: {
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: 4,
  },  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },statQualityValue: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 4,
    textAlign: 'center',
  },  statLabel: {
    fontSize: 12,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  chartContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  chart: {
    backgroundColor: 'transparent',
  },
  debtContainer: {
    alignItems: 'center',
  },
  debtValue: {
    fontSize: 36,
    fontWeight: '700',
    marginBottom: 8,
  },  debtDescription: {
    fontSize: 14,
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 20,
  },
  recommendationsContainer: {
    gap: 12,
  },
  recommendationCard: {
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  recommendationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  recommendationIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  recommendationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.primary,
  },  recommendationMessage: {
    fontSize: 14,
    color: '#FFFFFF',
    lineHeight: 20,
  },
  insufficientDataContainer: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 16,
  },
  insufficientDataIcon: {
    fontSize: 48,
    marginBottom: 16,
  },  insufficientDataMessage: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
  },
  insufficientDataSubtext: {
    fontSize: 14,
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 20,
  },
});