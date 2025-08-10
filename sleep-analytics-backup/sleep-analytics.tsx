import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft, Moon, TrendingUp, Clock, Brain } from 'lucide-react-native';
import { router } from 'expo-router';
import Colors from '@/constants/colors';
import TimeBasedBackground from '@/components/TimeBasedBackground';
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
  const [sleepData, setSleepData] = useState<SleepData[]>([]);
  const [trends, setTrends] = useState<SleepTrend[]>([]);
  const [loading, setLoading] = useState(true);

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
  };

  const getWeeklyAverage = () => {
    if (sleepData.length === 0) return null;
    
    const recentData = sleepData.slice(-7);
    const avgEfficiency = recentData.reduce((sum, d) => sum + d.sleepEfficiency, 0) / recentData.length;
    const avgDeepSleep = recentData.reduce((sum, d) => sum + (d.deepSleep / d.totalSleep * 100), 0) / recentData.length;
    const avgRemSleep = recentData.reduce((sum, d) => sum + (d.remSleep / d.totalSleep * 100), 0) / recentData.length;
    
    return {
      efficiency: Math.round(avgEfficiency),
      deepSleep: Math.round(avgDeepSleep),
      remSleep: Math.round(avgRemSleep)
    };
  };

  const getSleepDebt = () => {
    if (sleepData.length === 0) return 0;
    
    const recentData = sleepData.slice(-7);
    const optimalSleep = 8 * 60; // 8 hours in minutes
    const totalDebt = recentData.reduce((debt, d) => {
      const deficit = optimalSleep - d.totalSleep;
      return debt + Math.max(0, deficit);
    }, 0);
    
    return Math.round(totalDebt / 60 * 10) / 10; // Convert to hours with 1 decimal
  };

  const generateTrendChart = () => {
    if (trends.length === 0) return null;
    
    const chartWidth = 300;
    const chartHeight = 150;
    const padding = 40;
    const plotWidth = chartWidth - (padding * 2);
    const plotHeight = chartHeight - (padding * 2);
    
    const maxEfficiency = 100;
    const minEfficiency = 0;
    
    let pathData = '';
    trends.forEach((trend, index) => {
      const x = padding + (index / Math.max(1, trends.length - 1)) * plotWidth;
      const y = padding + plotHeight - ((trend.efficiency - minEfficiency) / (maxEfficiency - minEfficiency)) * plotHeight;
      
      if (index === 0) {
        pathData += `M ${x} ${y}`;
      } else {
        pathData += ` L ${x} ${y}`;
      }
    });

    return (
      <Svg width={chartWidth} height={chartHeight} style={styles.chart}>
        {/* Grid lines */}
        {[0, 25, 50, 75, 100].map((value) => {
          const y = padding + plotHeight - ((value - minEfficiency) / (maxEfficiency - minEfficiency)) * plotHeight;
          return (
            <Line
              key={value}
              x1={padding}
              y1={y}
              x2={chartWidth - padding}
              y2={y}
              stroke="#E0E0E0"
              strokeWidth="1"
              strokeDasharray="2,2"
            />
          );
        })}
        
        {/* Trend line */}
        <Path
          d={pathData}
          stroke={Colors.light.primary}
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        
        {/* Data points */}
        {trends.map((trend, index) => {
          const x = padding + (index / Math.max(1, trends.length - 1)) * plotWidth;
          const y = padding + plotHeight - ((trend.efficiency - minEfficiency) / (maxEfficiency - minEfficiency)) * plotHeight;
          
          return (
            <Circle
              key={index}
              cx={x}
              cy={y}
              r="4"
              fill={Colors.light.primary}
              stroke="white"
              strokeWidth="2"
            />
          );
        })}
        
        {/* Y-axis labels */}
        {[0, 25, 50, 75, 100].map((value) => {
          const y = padding + plotHeight - ((value - minEfficiency) / (maxEfficiency - minEfficiency)) * plotHeight;
          return (
            <SvgText
              key={value}
              x={padding - 10}
              y={y + 4}
              fontSize="12"
              fill="#666"
              textAnchor="end"
            >
              {value}%
            </SvgText>
          );
        })}
      </Svg>
    );
  };

  const getPersonalizedRecommendations = () => {
    const lastNight = getLastNightData();
    const weeklyAvg = getWeeklyAverage();
    const sleepDebt = getSleepDebt();
    
    const recommendations = [];
    
    if (sleepDebt > 2) {
      recommendations.push({
        title: "Reduce Sleep Debt",
        message: `You have ${sleepDebt} hours of sleep debt. Try going to bed 30 minutes earlier tonight.`,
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
    <TimeBasedBackground>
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
          <>
            {/* Last Night Summary */}
            {lastNight && (
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Moon size={20} color={Colors.light.primary} />
                  <Text style={styles.cardTitle}>Last Night</Text>
                </View>
                
                <View style={styles.statsGrid}>
                  <View style={styles.statCard}>
                    <Text style={styles.statValue}>{lastNight.sleepEfficiency}%</Text>
                    <Text style={styles.statLabel}>Sleep Efficiency</Text>
                  </View>
                  <View style={styles.statCard}>
                    <Text style={styles.statValue}>
                      {Math.round((lastNight.deepSleep / lastNight.totalSleep) * 100)}%
                    </Text>
                    <Text style={styles.statLabel}>Deep Sleep</Text>
                  </View>
                  <View style={styles.statCard}>
                    <Text style={styles.statValue}>
                      {Math.round((lastNight.remSleep / lastNight.totalSleep) * 100)}%
                    </Text>
                    <Text style={styles.statLabel}>REM Sleep</Text>
                  </View>
                </View>
              </View>
            )}

            {/* 7-Day Trend Chart */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <TrendingUp size={20} color={Colors.light.primary} />
                <Text style={styles.cardTitle}>7-Day Sleep Efficiency Trend</Text>
              </View>
              
              <View style={styles.chartContainer}>
                {generateTrendChart()}
              </View>
            </View>

            {/* Weekly Averages */}
            {weeklyAvg && (
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Brain size={20} color={Colors.light.primary} />
                  <Text style={styles.cardTitle}>Weekly Averages</Text>
                </View>
                
                <View style={styles.statsGrid}>
                  <View style={styles.statCard}>
                    <Text style={styles.statValue}>{weeklyAvg.efficiency}%</Text>
                    <Text style={styles.statLabel}>Avg Efficiency</Text>
                  </View>
                  <View style={styles.statCard}>
                    <Text style={styles.statValue}>{weeklyAvg.deepSleep}%</Text>
                    <Text style={styles.statLabel}>Avg Deep Sleep</Text>
                  </View>
                  <View style={styles.statCard}>
                    <Text style={styles.statValue}>{weeklyAvg.remSleep}%</Text>
                    <Text style={styles.statLabel}>Avg REM Sleep</Text>
                  </View>
                </View>
              </View>
            )}

            {/* Sleep Debt */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Clock size={20} color={Colors.light.warning} />
                <Text style={styles.cardTitle}>Sleep Debt</Text>
              </View>
              
              <View style={styles.debtContainer}>
                <Text style={[
                  styles.debtValue,
                  { color: sleepDebt > 2 ? Colors.light.error : Colors.light.success }
                ]}>
                  {sleepDebt} hours
                </Text>
                <Text style={styles.debtDescription}>
                  {sleepDebt > 2 
                    ? "You have accumulated sleep debt over the past week" 
                    : "Great! You're maintaining healthy sleep patterns"
                  }
                </Text>
              </View>
            </View>

            {/* Personalized Recommendations */}
            {recommendations.length > 0 && (
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>Personalized Recommendations</Text>
                </View>
                
                {recommendations.map((rec, index) => (
                  <View key={index} style={styles.recommendationItem}>
                    <Text style={styles.recommendationIcon}>{rec.icon}</Text>
                    <View style={styles.recommendationContent}>
                      <Text style={styles.recommendationTitle}>{rec.title}</Text>
                      <Text style={styles.recommendationMessage}>{rec.message}</Text>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </TimeBasedBackground>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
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
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.light.subtext,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 20,
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: Colors.light.subtext,
  },
  card: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: Colors.light.background,
    padding: 16,
    borderRadius: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.light.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.light.subtext,
    textAlign: 'center',
  },
  chartContainer: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  chart: {
    marginVertical: 10,
  },
  debtContainer: {
    alignItems: 'center',
    gap: 8,
  },
  debtValue: {
    fontSize: 36,
    fontWeight: '700',
  },
  debtDescription: {
    fontSize: 14,
    color: Colors.light.subtext,
    textAlign: 'center',
    lineHeight: 20,
  },
  recommendationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 16,
    padding: 12,
    backgroundColor: Colors.light.background,
    borderRadius: 8,
  },
  recommendationIcon: {
    fontSize: 20,
  },
  recommendationContent: {
    flex: 1,
  },
  recommendationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 4,
  },
  recommendationMessage: {
    fontSize: 14,
    color: Colors.light.subtext,
    lineHeight: 20,
  },
});
