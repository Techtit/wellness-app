import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { 
  Cloud, CloudRain, CloudLightning, Sun, CloudSun, 
  Droplets, Wind, Eye, Gauge, Thermometer, 
  AlertTriangle
} from 'lucide-react-native';
import Colors, { getPhaseCardColor, getPhaseCardTextColor } from '@/constants/colors';
import { WeatherData, HourlyForecast } from '@/types';
import { useAppStore } from '@/store/appStore';
import * as Haptics from 'expo-haptics';

interface WeatherWidgetProps {
  weatherData: WeatherData | null;
  compact?: boolean;
  showDetails?: boolean;
}

export default function WeatherWidget({ weatherData, compact = false, showDetails = false }: WeatherWidgetProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { currentPhase } = useAppStore();
  
  // Get the appropriate card background color and text color based on current phase
  const cardBackgroundColor = getPhaseCardColor(currentPhase);
  const cardTextColor = getPhaseCardTextColor(currentPhase);

  if (!weatherData) {
    return (
      <View style={[styles.container, compact && styles.compactContainer, { backgroundColor: cardBackgroundColor }]}>
        <Text style={[styles.loadingText, { color: cardTextColor }]}>Loading weather...</Text>
      </View>
    );
  }

  const { 
    temperature, condition, icon, forecast, feelsLike, humidity, 
    windSpeed, windDirection, pressure, visibility, uvIndex, 
    chanceOfRain, chanceOfSnow, hourlyForecast, alerts, airQuality 
  } = weatherData;

  const renderIcon = (iconCode: string, size: number = 32) => {
    // Use white color for morning phase, otherwise use primary color
    const iconColor = currentPhase === 'morning' ? '#FFFFFF' : Colors.light.primary;
    
    // Map WeatherAPI icon codes to our icons
    if (iconCode.includes('sunny') || iconCode.includes('clear')) {
      return <Sun size={size} color={iconColor} />;
    } else if (iconCode.includes('partly') || iconCode.includes('cloudy')) {
      return <CloudSun size={size} color={iconColor} />;
    } else if (iconCode.includes('overcast') || iconCode.includes('cloud')) {
      return <Cloud size={size} color={iconColor} />;
    } else if (iconCode.includes('rain') || iconCode.includes('drizzle')) {
      return <CloudRain size={size} color={iconColor} />;
    } else if (iconCode.includes('thunder') || iconCode.includes('storm')) {
      return <CloudLightning size={size} color={iconColor} />;
    } else {
      return <Sun size={size} color={iconColor} />;
    }
  };

  const formatHour = (timeString: string) => {
    const date = new Date(timeString);
    return date.getHours().toString().padStart(2, '0') + ':00';
  };

  const renderHourlyForecast = () => {
    if (!hourlyForecast || hourlyForecast.length === 0) return null;

    return (
      <View style={styles.hourlyContainer}>
        <Text style={styles.sectionTitle}>Hourly Forecast</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hourlyScroll}>
          {hourlyForecast.map((hour: HourlyForecast, index: number) => (
            <View key={index} style={styles.hourlyItem}>
              <Text style={styles.hourlyTime}>{formatHour(hour.time)}</Text>
              {renderIcon(hour.icon, 20)}
              <Text style={styles.hourlyTemp}>{Math.round(hour.temperature)}°</Text>
              {(hour.chanceOfRain > 0 || hour.chanceOfSnow > 0) && (
                <View style={styles.precipitationContainer}>
                  <Droplets size={12} color={Colors.light.primary} />
                  <Text style={styles.precipitationText}>
                    {Math.max(hour.chanceOfRain, hour.chanceOfSnow)}%
                  </Text>
                </View>
              )}
            </View>
          ))}
        </ScrollView>
      </View>
    );
  };

  const renderWeatherAlerts = () => {
    if (!alerts || alerts.length === 0) return null;

    return (
      <View style={styles.alertsContainer}>
        <Text style={styles.sectionTitle}>Weather Alerts</Text>
        {alerts.map((alert, index) => (
          <View key={index} style={styles.alertItem}>
            <AlertTriangle size={16} color={Colors.light.warning} />
            <View style={styles.alertContent}>
              <Text style={styles.alertHeadline}>{alert.headline}</Text>
              <Text style={styles.alertDescription}>{alert.desc}</Text>
            </View>
          </View>
        ))}
      </View>
    );
  };

  const renderDetailedConditions = () => {
    return (
      <View style={styles.detailsContainer}>
        <Text style={styles.sectionTitle}>Details</Text>
        <View style={styles.detailsGrid}>
          <View style={styles.detailItem}>
            <Thermometer size={16} color={Colors.light.primary} />
            <Text style={styles.detailLabel}>Feels like</Text>
            <Text style={styles.detailValue}>{Math.round(feelsLike)}°</Text>
          </View>
          <View style={styles.detailItem}>
            <Droplets size={16} color={Colors.light.primary} />
            <Text style={styles.detailLabel}>Humidity</Text>
            <Text style={styles.detailValue}>{humidity}%</Text>
          </View>
          <View style={styles.detailItem}>
            <Wind size={16} color={Colors.light.primary} />
            <Text style={styles.detailLabel}>Wind</Text>
            <Text style={styles.detailValue}>{Math.round(windSpeed)} km/h {windDirection}</Text>
          </View>
          <View style={styles.detailItem}>
            <Gauge size={16} color={Colors.light.primary} />
            <Text style={styles.detailLabel}>Pressure</Text>
            <Text style={styles.detailValue}>{Math.round(pressure)} mb</Text>
          </View>
          <View style={styles.detailItem}>
            <Eye size={16} color={Colors.light.primary} />
            <Text style={styles.detailLabel}>Visibility</Text>
            <Text style={styles.detailValue}>{visibility} km</Text>
          </View>
          <View style={styles.detailItem}>
            <Sun size={16} color={Colors.light.primary} />
            <Text style={styles.detailLabel}>UV Index</Text>
            <Text style={styles.detailValue}>{uvIndex}</Text>
          </View>
        </View>
      </View>
    );
  };

  if (compact) {
    return (
      <View style={styles.compactContainer}>
        {renderIcon(icon, 24)}
        <Text style={[styles.compactTemperature, { color: cardTextColor }]}>{Math.round(temperature)}°</Text>
        {(chanceOfRain > 0 || chanceOfSnow > 0) && (
          <View style={styles.compactPrecipitation}>
            <Droplets size={12} color={Colors.light.primary} />
            <Text style={[styles.compactPrecipitationText, { color: cardTextColor }]}>
              {Math.max(chanceOfRain, chanceOfSnow)}%
            </Text>
          </View>
        )}
      </View>
    );
  }

  const handlePress = () => {
    setIsExpanded(!isExpanded);
    
    // Provide haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  return (
    <TouchableOpacity 
      style={[styles.container, { backgroundColor: cardBackgroundColor }]}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      {/* Weather Alerts - Only show when expanded */}
      {isExpanded && renderWeatherAlerts()}
      
      {/* Current Weather */}
      <View style={styles.currentWeather}>
        {renderIcon(icon, 32)}
        <View style={styles.temperatureContainer}>
          <Text style={[styles.temperature, { color: cardTextColor }]}>{Math.round(temperature)}°</Text>
          <Text style={[styles.condition, { color: cardTextColor }]}>{condition}</Text>
        </View>
        <View style={styles.precipitationInfo}>
          {(chanceOfRain > 0 || chanceOfSnow > 0) && (
            <View style={styles.precipitationContainer}>
              <Droplets size={16} color={Colors.light.primary} />
              <Text style={[styles.precipitationText, { color: cardTextColor }]}>
                {Math.max(chanceOfRain, chanceOfSnow)}% chance
              </Text>
            </View>
          )}
        </View>
      </View>
      
      {/* Today's Forecast */}
      <View style={styles.forecastContainer}>
        <Text style={[styles.forecastText, { color: cardTextColor }]}>
          H: {Math.round(forecast.high)}° L: {Math.round(forecast.low)}°
        </Text>
      </View>

      {/* Hourly Forecast - Only show when expanded */}
      {isExpanded && renderHourlyForecast()}

      {/* Detailed Conditions - Only show when expanded */}
      {isExpanded && renderDetailedConditions()}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 12, // Reduced from 16 to 12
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
  compactPrecipitation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  compactPrecipitationText: {
    fontSize: 12,
    color: Colors.light.primary,
  },
  currentWeather: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8, // Reduced from 12 to 8
  },
  temperatureContainer: {
    marginLeft: 16,
    flex: 1,
  },
  precipitationInfo: {
    alignItems: 'flex-end',
  },
  temperature: {
    fontSize: 32, // Reduced from 36 to 32
    fontWeight: '600',
  },
  compactTemperature: {
    fontSize: 18,
    fontWeight: '600',
  },
  condition: {
    fontSize: 14, // Reduced from 16 to 14
    marginTop: 2,
  },
  feelsLike: {
    fontSize: 14,
    marginTop: 2,
  },
  precipitationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  precipitationText: {
    fontSize: 12,
  },
  forecastContainer: {
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    paddingTop: 8, // Reduced from 12 to 8
    marginBottom: 0, // Reduced from 12 to 0
  },
  forecastText: {
    fontSize: 14,
  },
  hourlyContainer: {
    marginBottom: 12, // Reduced from 16 to 12
  },
  sectionTitle: {
    fontSize: 14, // Reduced from 16 to 14
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 6, // Reduced from 8 to 6
  },
  hourlyScroll: {
    marginTop: 8,
  },
  hourlyItem: {
    alignItems: 'center',
    marginRight: 16,
    minWidth: 50,
  },
  hourlyTime: {
    fontSize: 12,
    color: Colors.light.subtext,
    marginBottom: 4,
  },
  hourlyTemp: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.light.text,
    marginTop: 4,
  },
  alertsContainer: {
    marginBottom: 12, // Reduced from 16 to 12
  },
  alertItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.light.warning + '10',
    padding: 10, // Reduced from 12 to 10
    borderRadius: 8,
    marginBottom: 6, // Reduced from 8 to 6
  },
  alertContent: {
    marginLeft: 8,
    flex: 1,
  },
  alertHeadline: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.warning,
    marginBottom: 4,
  },
  alertDescription: {
    fontSize: 12,
    color: Colors.light.text,
  },
  detailsContainer: {
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    paddingTop: 8, // Reduced from 12 to 8
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  detailItem: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8, // Reduced from 12 to 8
  },
  detailLabel: {
    fontSize: 12,
    color: Colors.light.subtext,
    marginLeft: 8,
    flex: 1,
  },
  detailValue: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.light.text,
  },
  loadingText: {
    fontSize: 14,
  },
});
