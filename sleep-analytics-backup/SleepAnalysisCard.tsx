import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { Moon } from 'lucide-react-native';
import Colors from '@/constants/colors';
import ExpandableCard from './ExpandableCard';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { 
  SleepData, 
  loadSleepData, 
  getSleepTrends,
} from '@/utils/sleepUtils';

export default function SleepAnalysisCard() {
  const [sleepData, setSleepData] = useState<SleepData[]>([]);
  const [lastNightData, setLastNightData] = useState<SleepData | null>(null);
  const [loading, setLoading] = useState(true);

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
      
    } catch (error) {
      console.error('Error loading sleep quality data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNavigate = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    // Navigate to Sleep Analytics Page
    router.push('/sleep-analytics');
  };

  const getPersonalizedMessage = () => {
    if (!lastNightData) return "No sleep data available";
    
    const efficiency = lastNightData.sleepEfficiency;
    const deepSleepPercent = lastNightData.totalSleep > 0 ? 
      (lastNightData.deepSleep / lastNightData.totalSleep) * 100 : 0;
    const remSleepPercent = lastNightData.totalSleep > 0 ? 
      (lastNightData.remSleep / lastNightData.totalSleep) * 100 : 0;

    if (efficiency >= 85 && deepSleepPercent >= 20) {
      return "🌟 Excellent sleep! Your cycles are optimized.";
    } else if (efficiency < 70) {
      return "💡 1 extra hour will help fix your cycles";
    } else if (deepSleepPercent < 15) {
      return "💤 Try reducing screen time before bed";
    } else if (remSleepPercent < 20) {
      return "🧠 More consistent bedtimes can improve REM";
    }
    
    return "📈 Good progress! Keep your routine consistent.";
  };

  return (
    <ExpandableCard
      title="Sleep Analysis"
      icon={<Moon size={24} color={Colors.light.primary} />}
      expandable={false}
      onPress={handleNavigate}
      style={styles.container}
    >
      <View style={styles.content}>
        {loading ? (
          <Text style={styles.loadingText}>Loading sleep data...</Text>
        ) : lastNightData ? (
          <View>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{lastNightData.sleepEfficiency}%</Text>
                <Text style={styles.statLabel}>Efficiency</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {lastNightData.totalSleep > 0 ? 
                    Math.round((lastNightData.deepSleep / lastNightData.totalSleep) * 100) : 0}%
                </Text>
                <Text style={styles.statLabel}>Deep Sleep</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {lastNightData.totalSleep > 0 ? 
                    Math.round((lastNightData.remSleep / lastNightData.totalSleep) * 100) : 0}%
                </Text>
                <Text style={styles.statLabel}>REM Sleep</Text>
              </View>
            </View>
            
            <Text style={styles.personalizedMessage}>
              {getPersonalizedMessage()}
            </Text>
          </View>
        ) : (
          <Text style={styles.noDataText}>No sleep data available</Text>
        )}
      </View>
    </ExpandableCard>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  content: {
    padding: 20,
  },
  loadingText: {
    textAlign: 'center',
    color: Colors.light.subtext,
    fontSize: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  statItem: {
    alignItems: 'center',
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
  personalizedMessage: {
    fontSize: 16,
    color: Colors.light.text,
    textAlign: 'center',
    fontStyle: 'italic',
    backgroundColor: Colors.light.background,
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: Colors.light.primary,
  },
  noDataText: {
    textAlign: 'center',
    color: Colors.light.subtext,
    fontSize: 16,
  },
});
