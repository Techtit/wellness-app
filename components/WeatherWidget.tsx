import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Cloud, CloudRain, CloudLightning, Sun, CloudSun } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { WeatherData } from '@/types';

interface WeatherWidgetProps {
  weatherData: WeatherData | null;
  compact?: boolean;
}

export default function WeatherWidget({ weatherData, compact = false }: WeatherWidgetProps) {
  if (!weatherData) {
    return (
      <View style={[styles.container, compact && styles.compactContainer]}>
        <Text style={styles.loadingText}>Loading weather...</Text>
      </View>
    );
  }

  const { temperature, condition, icon, forecast } = weatherData;

  const renderIcon = () => {
    switch (icon) {
      case 'sun':
        return <Sun size={compact ? 24 : 32} color={Colors.light.primary} />;
      case 'cloud-sun':
        return <CloudSun size={compact ? 24 : 32} color={Colors.light.primary} />;
      case 'cloud':
        return <Cloud size={compact ? 24 : 32} color={Colors.light.primary} />;
      case 'cloud-rain':
        return <CloudRain size={compact ? 24 : 32} color={Colors.light.primary} />;
      case 'cloud-lightning':
        return <CloudLightning size={compact ? 24 : 32} color={Colors.light.primary} />;
      default:
        return <Sun size={compact ? 24 : 32} color={Colors.light.primary} />;
    }
  };

  if (compact) {
    return (
      <View style={styles.compactContainer}>
        {renderIcon()}
        <Text style={styles.compactTemperature}>{Math.round(temperature)}°</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.currentWeather}>
        {renderIcon()}
        <View style={styles.temperatureContainer}>
          <Text style={styles.temperature}>{Math.round(temperature)}°</Text>
          <Text style={styles.condition}>{condition}</Text>
        </View>
      </View>
      
      <View style={styles.forecastContainer}>
        <Text style={styles.forecastText}>
          H: {Math.round(forecast.high)}° L: {Math.round(forecast.low)}°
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
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'transparent',
  },
  currentWeather: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  temperatureContainer: {
    marginLeft: 16,
  },
  temperature: {
    fontSize: 36,
    fontWeight: '600',
    color: Colors.light.text,
  },
  compactTemperature: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
  },
  condition: {
    fontSize: 16,
    color: Colors.light.subtext,
  },
  forecastContainer: {
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    paddingTop: 12,
  },
  forecastText: {
    fontSize: 14,
    color: Colors.light.subtext,
  },
  loadingText: {
    fontSize: 14,
    color: Colors.light.subtext,
  },
});
