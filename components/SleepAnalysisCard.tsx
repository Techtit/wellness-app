import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Platform, Pressable } from 'react-native';
import { Moon, ChevronRight } from 'lucide-react-native';
import Colors, { getPhaseCardColor, getPhaseCardTextColor } from '@/constants/colors';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '@/store/appStore';
import { 
  SleepData, 
  loadSleepData, 
  getSleepTrends,
} from '@/utils/sleepUtils';

export default function SleepAnalysisCard() {
  const { currentPhase } = useAppStore();
  const [sleepData, setSleepData] = useState<SleepData[]>([]);
  const [lastNightData, setLastNightData] = useState<SleepData | null>(null);
  const [loading, setLoading] = useState(true);

  // Get the appropriate card background color and text color based on current phase
  const cardBackgroundColor = getPhaseCardColor(currentPhase);
  const cardTextColor = getPhaseCardTextColor(currentPhase);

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
  };  const handleNavigate = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    // Navigate to Record Sleep Page first
    router.push('/record-sleep');
  };  return (
    <Pressable
      style={[styles.container, { backgroundColor: cardBackgroundColor }]}
      onPress={handleNavigate}
    >      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Moon size={20} color={currentPhase === 'morning' ? '#FFFFFF' : Colors.light.primary} />
          <Text style={[styles.title, { color: cardTextColor }]}>Sleep Analysis</Text>
        </View>
        <ChevronRight size={18} color={cardTextColor} />
      </View>
        <View style={styles.content}>
        {loading ? (
          <Text style={[styles.loadingText, { color: cardTextColor }]}>Loading...</Text>
        ) : lastNightData ? (          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: currentPhase === 'morning' ? '#FFFFFF' : Colors.light.primary }]}>{Math.round(lastNightData.sleepEfficiency)}%</Text>
              <Text style={[styles.statLabel, { color: cardTextColor }]}>Efficiency</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: currentPhase === 'morning' ? '#FFFFFF' : Colors.light.primary }]}>
                {lastNightData.totalSleep > 0 ? 
                  Math.round((lastNightData.deepSleep / lastNightData.totalSleep) * 100) : 0}%
              </Text>
              <Text style={[styles.statLabel, { color: cardTextColor }]}>Deep Sleep</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: currentPhase === 'morning' ? '#FFFFFF' : Colors.light.primary }]}>
                {lastNightData.totalSleep > 0 ? 
                  Math.round((lastNightData.remSleep / lastNightData.totalSleep) * 100) : 0}%
              </Text>              <Text style={[styles.statLabel, { color: cardTextColor }]}>REM Sleep</Text>
            </View>
          </View>
        ) : (
          <Text style={[styles.noDataText, { color: cardTextColor }]}>No sleep data</Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({  container: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.light.border,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    minHeight: 40,
  },  loadingText: {
    textAlign: 'center',
    fontSize: 14,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },  statValue: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 2,
  },statLabel: {
    fontSize: 11,
    textAlign: 'center',
  },
  noDataText: {
    textAlign: 'center',
    color: Colors.light.subtext,
    fontSize: 14,
  },
});