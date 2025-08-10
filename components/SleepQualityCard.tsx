import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Animated, Pressable } from 'react-native';
import Svg, { Circle, Path, Line } from 'react-native-svg';
import Colors from '@/constants/colors';
import { 
  SleepData, 
  SleepTrend,
  loadSleepData, 
  getSleepTrends,
  getQualityScore,
  getSleepQualityMessage,
  formatTime
} from '@/utils/sleepUtils';

interface SleepQualityCardProps {
  compact?: boolean;
}

const SleepQualityCard: React.FC<SleepQualityCardProps> = ({ compact = false }) => {
  const [sleepData, setSleepData] = useState<SleepData[]>([]);
  const [lastNightData, setLastNightData] = useState<SleepData | null>(null);
  const [trends, setTrends] = useState<SleepTrend[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);
  
  // Animation values
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const efficiencyAnim = React.useRef(new Animated.Value(0)).current;
  const deepSleepAnim = React.useRef(new Animated.Value(0)).current;
  const remSleepAnim = React.useRef(new Animated.Value(0)).current;
  const expandAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadData();
  }, []);
  const loadData = async () => {
    try {
      const data = await loadSleepData();
      setSleepData(data);
      
      // Get last night's data (most recent)
      const lastNight = data[data.length - 1];
      setLastNightData(lastNight);
      
      // Get trends
      const sleepTrends = getSleepTrends(data);
      setTrends(sleepTrends);
      
      // Animate in
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),        Animated.timing(efficiencyAnim, {
          toValue: lastNight ? Math.max(0, Math.min(1, lastNight.sleepEfficiency / 100)) : 0,
          duration: 1500,
          useNativeDriver: false,
        }),
        Animated.timing(deepSleepAnim, {
          toValue: lastNight && lastNight.totalSleep > 0 ? Math.max(0, Math.min(1, lastNight.deepSleep / lastNight.totalSleep)) : 0,
          duration: 1200,
          useNativeDriver: false,
        }),
        Animated.timing(remSleepAnim, {
          toValue: lastNight && lastNight.totalSleep > 0 ? Math.max(0, Math.min(1, lastNight.remSleep / lastNight.totalSleep)) : 0,
          duration: 1400,
          useNativeDriver: false,
        }),
      ]).start();
      
    } catch (error) {
      console.error('Error loading sleep quality data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePress = () => {
    setExpanded(!expanded);
    Animated.timing(expandAnim, {
      toValue: expanded ? 0 : 1,
      duration: 300,
      useNativeDriver: false,
    }).start();
  };
  const generateTrendChart = () => {
    if (trends.length === 0) return null;
    
    const chartWidth = 100;
    const chartHeight = 30;
    const maxQuality = 4;
    
    let pathData = '';
    trends.forEach((trend, index) => {
      const x = trends.length === 1 ? chartWidth / 2 : (index / (trends.length - 1)) * chartWidth;
      const y = chartHeight - (trend.quality / maxQuality) * chartHeight;
      
      if (index === 0) {
        pathData += `M ${x} ${y}`;
      } else {
        pathData += ` L ${x} ${y}`;
      }
    });

    const avgQuality = trends.reduce((sum, t) => sum + t.quality, 0) / trends.length;
    const qualityColor = getQualityColor(avgQuality);

    return (
      <Svg width={chartWidth} height={chartHeight} style={styles.trendChart}>
        <Path
          d={pathData}
          stroke={qualityColor}
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {trends.map((trend, index) => {
          const x = trends.length === 1 ? chartWidth / 2 : (index / (trends.length - 1)) * chartWidth;
          const y = chartHeight - (trend.quality / maxQuality) * chartHeight;
          
          return (
            <Circle
              key={index}
              cx={x}
              cy={y}
              r="2"
              fill={qualityColor}
            />
          );
        })}
      </Svg>
    );
  };
  const getQualityColor = (quality: number) => {
    if (quality >= 3.5) return Colors.light.success;
    if (quality >= 2.5) return Colors.light.warning;
    return Colors.light.error;
  };

  const getQualityEmoji = (quality: string) => {
    switch (quality) {
      case 'excellent': return '🌟';
      case 'good': return '😊';
      case 'fair': return '😐';
      case 'poor': return '😴';
      default: return '💤';
    }
  };
  const renderProgressBar = (label: string, value: number, color: string, animatedValue: Animated.Value) => {
    const safeValue = isFinite(value) && !isNaN(value) ? Math.max(0, Math.min(100, value)) : 0;
    
    return (
      <View style={styles.progressBarContainer}>
        <View style={styles.progressBarHeader}>
          <Text style={styles.progressBarLabel}>{label}</Text>
          <Text style={styles.progressBarValue}>{Math.round(safeValue)}%</Text>
        </View>
        <View style={styles.progressBarTrack}>
          <Animated.View 
            style={[
              styles.progressBarFill,
              {
                backgroundColor: color,
                width: animatedValue.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', `${safeValue}%`]
                })
              }
            ]}
          />
        </View>
      </View>
    );
  };

  if (loading || !lastNightData) {
    return (
      <View style={[styles.container, compact && styles.compactContainer]}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading sleep quality...</Text>
        </View>
      </View>
    );
  }
  const deepSleepPercent = lastNightData.totalSleep > 0 ? (lastNightData.deepSleep / lastNightData.totalSleep) * 100 : 0;
  const remSleepPercent = lastNightData.totalSleep > 0 ? (lastNightData.remSleep / lastNightData.totalSleep) * 100 : 0;
  return (
    <Pressable onPress={handlePress}>
      <Animated.View 
        style={[
          styles.container, 
          compact && styles.compactContainer,
          { opacity: fadeAnim }
        ]}
      >        {/* Header - Always Visible */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.title}>
              {getQualityEmoji(lastNightData.quality)} Sleep Quality
            </Text>
            <Text style={styles.subtitle}>
              {formatTime(lastNightData.bedtime)} - {formatTime(lastNightData.wakeTime)}
            </Text>
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.expandIcon}>{expanded ? '▼' : '▶'}</Text>
          </View>
        </View>

        {/* Collapsed Content - Basic Info */}
        <View style={styles.collapsedContent}>
          <View style={styles.qualityRow}>
            <Text style={[styles.qualityScore, { color: getQualityColor(getQualityScore(lastNightData.quality)) }]}>
              {getQualityScore(lastNightData.quality)}/4
            </Text>
            <Text style={styles.efficiencyText}>
              {Math.round(lastNightData.sleepEfficiency)}% efficiency
            </Text>
          </View>
          
          <Text style={styles.summaryMessage}>
            {lastNightData.quality === 'excellent' 
              ? 'Excellent sleep quality! You\'re well-rested 🌟'
              : `${lastNightData.quality.charAt(0).toUpperCase() + lastNightData.quality.slice(1)} quality sleep`
            }
          </Text>
        </View>

        {/* Expanded Content - Detailed Info */}
        {expanded && (
          <Animated.View 
            style={[
              styles.expandedContent,
              {
                maxHeight: expandAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 500]
                }),
                opacity: expandAnim
              }
            ]}
          >
            {/* Trend Chart */}
            <View style={styles.chartContainer}>
              <Text style={styles.chartTitle}>7-Day Quality Trend</Text>
              {generateTrendChart()}
            </View>

      {/* Main Metrics */}
      <View style={styles.metricsContainer}>
        {/* Sleep Efficiency */}
        <View style={styles.mainMetric}>
          <Text style={styles.metricValue}>
            {Math.round(lastNightData.sleepEfficiency)}%
          </Text>
          <Text style={styles.metricLabel}>Efficiency</Text>
        </View>
          {/* Interruptions */}
        <View style={styles.mainMetric}>
          <Text style={[styles.metricValue, { color: lastNightData.interruptions <= 2 ? Colors.light.success : Colors.light.warning }]}>
            {lastNightData.interruptions}
          </Text>
          <Text style={styles.metricLabel}>Wake-ups</Text>
        </View>
        
        {/* Quality Score */}
        <View style={styles.mainMetric}>
          <Text style={[styles.metricValue, { color: getQualityColor(getQualityScore(lastNightData.quality)) }]}>
            {getQualityScore(lastNightData.quality)}/4
          </Text>
          <Text style={styles.metricLabel}>Quality</Text>
        </View>
      </View>

      {/* Progress Bars */}
      <View style={styles.progressSection}>
        {renderProgressBar(
          'Sleep Efficiency', 
          lastNightData.sleepEfficiency, 
          getQualityColor(lastNightData.sleepEfficiency / 25), 
          efficiencyAnim
        )}
          {renderProgressBar(
          'Deep Sleep', 
          deepSleepPercent, 
          Colors.light.primary, 
          deepSleepAnim
        )}
        
        {renderProgressBar(
          'REM Sleep', 
          remSleepPercent, 
          Colors.light.secondary, 
          remSleepAnim
        )}
      </View>

      {/* Quality Message */}
      <View style={styles.messageContainer}>
        <Text style={styles.qualityMessage}>
          {getSleepQualityMessage(lastNightData.quality, lastNightData.sleepEfficiency)}
        </Text>
      </View>

      {/* Sleep Stages Breakdown */}
      <View style={styles.stagesContainer}>
        <Text style={styles.stagesTitle}>Sleep Stages</Text>        <View style={styles.stagesRow}>
          <View style={styles.stageItem}>
            <View style={[styles.stageIndicator, { backgroundColor: Colors.light.primary }]} />
            <Text style={styles.stageLabel}>Deep</Text>
            <Text style={styles.stageValue}>{Math.round(deepSleepPercent)}%</Text>
          </View>
          <View style={styles.stageItem}>
            <View style={[styles.stageIndicator, { backgroundColor: Colors.light.secondary }]} />
            <Text style={styles.stageLabel}>REM</Text>
            <Text style={styles.stageValue}>{Math.round(remSleepPercent)}%</Text>
          </View>
          <View style={styles.stageItem}>
            <View style={[styles.stageIndicator, { backgroundColor: Colors.light.subtext }]} />
            <Text style={styles.stageLabel}>Light</Text>            <Text style={styles.stageValue}>
              {lastNightData.totalSleep > 0 ? Math.round(((lastNightData.lightSleep / lastNightData.totalSleep) * 100)) : 0}%
            </Text>
          </View>
        </View>
      </View>
      
      </Animated.View>
        )}
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 16,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: Colors.light.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  compactContainer: {
    padding: 12,
    marginVertical: 4,
  },
  loadingContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },  loadingText: {
    color: Colors.light.subtext,
    fontSize: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  headerLeft: {
    flex: 1,
  },  headerRight: {
    marginLeft: 12,
  },
  expandIcon: {
    fontSize: 14,
    color: Colors.light.subtext,
  },
  collapsedContent: {
    gap: 8,
  },
  expandedContent: {
    gap: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    overflow: 'hidden',
  },
  qualityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  qualityScore: {
    fontSize: 24,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  efficiencyText: {
    fontSize: 14,
    color: Colors.light.subtext,
  },
  summaryMessage: {
    fontSize: 14,
    color: Colors.light.subtext,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  chartContainer: {
    alignItems: 'center',
    gap: 8,
  },
  chartTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.light.text,
  },title: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    color: Colors.light.subtext,
    fontVariant: ['tabular-nums'],
  },
  trendChart: {
    marginTop: 4,
  },  metricsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
    paddingVertical: 12,
    backgroundColor: Colors.light.background,
    borderRadius: 12,
  },
  mainMetric: {
    alignItems: 'center',
  },  metricValue: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.light.text,
    fontVariant: ['tabular-nums'],
  },
  metricLabel: {
    fontSize: 11,
    color: Colors.light.subtext,
    marginTop: 2,
  },
  progressSection: {
    gap: 12,
    marginBottom: 16,
  },
  progressBarContainer: {
    gap: 6,
  },
  progressBarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },  progressBarLabel: {
    fontSize: 12,
    color: Colors.light.text,
    fontWeight: '500',
  },
  progressBarValue: {
    fontSize: 12,
    color: Colors.light.subtext,
    fontVariant: ['tabular-nums'],
  },
  progressBarTrack: {
    height: 6,
    backgroundColor: Colors.light.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },  messageContainer: {
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  qualityMessage: {
    fontSize: 14,
    color: Colors.light.text,
    lineHeight: 20,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  stagesContainer: {
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    paddingTop: 16,
  },
  stagesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 12,
  },
  stagesRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  stageItem: {
    alignItems: 'center',
    gap: 4,
  },
  stageIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },  stageLabel: {
    fontSize: 11,
    color: Colors.light.subtext,
  },
  stageValue: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.light.text,
    fontVariant: ['tabular-nums'],
  },
});

export default SleepQualityCard;
