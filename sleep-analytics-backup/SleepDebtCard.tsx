import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Animated, Pressable } from 'react-native';
import Svg, { Path, Line, Circle } from 'react-native-svg';
import Colors from '@/constants/colors';
import { 
  SleepData, 
  SleepDebt, 
  loadSleepData, 
  loadSleepPreferences, 
  calculateSleepDebt,
  formatSleepDuration,
  getSleepDebtMessage
} from '@/utils/sleepUtils';

interface SleepDebtCardProps {
  compact?: boolean;
}

const SleepDebtCard: React.FC<SleepDebtCardProps> = ({ compact = false }) => {
  const [sleepData, setSleepData] = useState<SleepData[]>([]);
  const [sleepDebt, setSleepDebt] = useState<SleepDebt>({ current: 0, trend: 'stable', weeklyAverage: 0 });
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);
  
  // Animation values
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const progressAnim = React.useRef(new Animated.Value(0)).current;
  const expandAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [data, preferences] = await Promise.all([
        loadSleepData(),
        loadSleepPreferences()
      ]);
      
      setSleepData(data);
      const debt = calculateSleepDebt(data, preferences.idealSleepDuration);
      setSleepDebt(debt);
      
      // Animate in
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(progressAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: false,
        }),
      ]).start();
      
    } catch (error) {
      console.error('Error loading sleep debt data:', error);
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
  const generateMiniChart = () => {
    if (sleepData.length === 0) return null;
    
    const chartWidth = 80;
    const chartHeight = 30;
    const maxDebt = Math.max(...sleepData.map(d => Math.max(0, 480 - d.totalSleep)), 1);
    
    let pathData = '';
    sleepData.forEach((data, index) => {
      const debt = Math.max(0, 480 - data.totalSleep);
      const x = sleepData.length === 1 ? chartWidth / 2 : (index / (sleepData.length - 1)) * chartWidth;
      const y = chartHeight - (debt / maxDebt) * chartHeight;
      
      if (index === 0) {
        pathData += `M ${x} ${y}`;
      } else {
        pathData += ` L ${x} ${y}`;
      }
    });

    return (
      <Svg width={chartWidth} height={chartHeight} style={styles.miniChart}>
        <Path
          d={pathData}
          stroke={getTrendColor()}
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {sleepData.map((_, index) => {
          const debt = Math.max(0, 480 - sleepData[index].totalSleep);
          const x = sleepData.length === 1 ? chartWidth / 2 : (index / (sleepData.length - 1)) * chartWidth;
          const y = chartHeight - (debt / maxDebt) * chartHeight;
          
          return (
            <Circle
              key={index}
              cx={x}
              cy={y}
              r="2"
              fill={getTrendColor()}
            />
          );
        })}
      </Svg>
    );
  };
  const getTrendColor = () => {
    switch (sleepDebt.trend) {
      case 'improving': return Colors.light.success;
      case 'worsening': return Colors.light.error;
      default: return Colors.light.warning;
    }
  };

  const getTrendIcon = () => {
    switch (sleepDebt.trend) {
      case 'improving': return '↗️';
      case 'worsening': return '↘️';
      default: return '→';
    }
  };

  const getDebtSeverity = () => {
    if (sleepDebt.current === 0) return 'none';
    if (sleepDebt.current < 60) return 'low';
    if (sleepDebt.current < 180) return 'medium';
    return 'high';
  };
  const getDebtColor = () => {
    const severity = getDebtSeverity();
    switch (severity) {
      case 'none': return Colors.light.success;
      case 'low': return Colors.light.warning;
      case 'medium': return Colors.light.notification;
      case 'high': return Colors.light.error;
      default: return Colors.light.subtext;
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, compact && styles.compactContainer]}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading sleep data...</Text>
        </View>
      </View>
    );
  }
  return (
    <Pressable onPress={handlePress}>
      <Animated.View 
        style={[
          styles.container, 
          compact && styles.compactContainer,
          { opacity: fadeAnim }
        ]}
      >
        {/* Header - Always Visible */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.title}>💤 Sleep Debt</Text>
            <Text style={styles.subtitle}>7-day analysis</Text>
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.expandIcon}>{expanded ? '▼' : '▶'}</Text>
          </View>
        </View>

        {/* Collapsed Content - Basic Info */}
        <View style={styles.collapsedContent}>
          <View style={styles.debtRow}>
            <Text style={[styles.debtAmount, { color: getDebtColor() }]}>
              {sleepDebt.current === 0 ? '0h 00m' : formatSleepDuration(sleepDebt.current)}
            </Text>
            <View style={styles.trendContainer}>
              <Text style={styles.trendIcon}>{getTrendIcon()}</Text>
              <Text style={[styles.trendText, { color: getTrendColor() }]}>
                {sleepDebt.trend}
              </Text>
            </View>
          </View>
          
          <Text style={styles.summaryMessage}>
            {getDebtSeverity() === 'none' 
              ? 'You\'re perfectly rested! 🌟' 
              : `${formatSleepDuration(sleepDebt.current)} behind ideal sleep`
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
                  outputRange: [0, 300]
                }),
                opacity: expandAnim
              }
            ]}
          >
            {/* Mini Chart */}
            <View style={styles.chartContainer}>
              <Text style={styles.chartTitle}>7-Day Trend</Text>
              {generateMiniChart()}
            </View>

            {/* Progress Bar */}
            <View style={styles.progressContainer}>
              <Text style={styles.progressTitle}>Debt Level</Text>
              <View style={styles.progressTrack}>
                <Animated.View 
                  style={[
                    styles.progressFill,
                    {
                      backgroundColor: getDebtColor(),                      width: progressAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: ['0%', `${Math.min(100, sleepDebt.current > 0 ? (sleepDebt.current / 480) * 100 : 0)}%`]
                      })
                    }
                  ]}
                />
              </View>              <Text style={styles.progressLabel}>
                {getDebtSeverity() === 'none' ? 'Perfect!' : `${Math.round(sleepDebt.current > 0 ? (sleepDebt.current / 480) * 100 : 0)}% of ideal`}
              </Text>
            </View>

            {/* Detailed Message */}
            <Text style={styles.detailedMessage}>
              {getSleepDebtMessage(sleepDebt)}
            </Text>

            {/* Weekly Average */}
            <View style={styles.weeklyContainer}>
              <Text style={styles.weeklyLabel}>Weekly avg deficit:</Text>
              <Text style={styles.weeklyValue}>
                {formatSleepDuration(sleepDebt.weeklyAverage)}
              </Text>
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
    height: 120,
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
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    color: Colors.light.subtext,
  },
  miniChart: {
    marginTop: 4,
  },  content: {
    gap: 12,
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
  debtRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryMessage: {
    fontSize: 14,
    color: Colors.light.subtext,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  expandIcon: {
    fontSize: 14,
    color: Colors.light.subtext,
  },
  chartContainer: {
    alignItems: 'center',
    gap: 8,
  },
  chartTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.light.text,
  },
  progressTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 6,
  },
  detailedMessage: {
    fontSize: 14,
    color: Colors.light.text,
    lineHeight: 20,
    fontStyle: 'italic',
    textAlign: 'center',
  },  debtContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  debtAmount: {
    fontSize: 24,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trendIcon: {
    fontSize: 16,
  },
  trendText: {
    fontSize: 14,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  progressContainer: {
    gap: 6,
  },  progressTrack: {
    height: 6,
    backgroundColor: Colors.light.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressLabel: {
    fontSize: 12,
    color: Colors.light.subtext,
    textAlign: 'right',
  },  message: {
    fontSize: 14,
    color: Colors.light.text,
    lineHeight: 20,
    fontStyle: 'italic',
  },
  weeklyContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  weeklyLabel: {
    fontSize: 12,
    color: Colors.light.subtext,
  },
  weeklyValue: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.light.text,
    fontVariant: ['tabular-nums'],
  },
});

export default SleepDebtCard;
