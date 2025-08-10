import { WeatherData } from '@/types';

export const fetchWeatherData = async (latitude: number, longitude: number): Promise<WeatherData> => {
  try {
    const apiKey = 'd722e53edf9a460db2f113221252105';
    const response = await fetch(
      `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${latitude},${longitude}&days=3&aqi=yes&alerts=yes`
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    // Get hourly forecast for next 6 hours
    const currentHour = new Date().getHours();
    const todayHours = data.forecast.forecastday[0].hour.slice(currentHour + 1, currentHour + 7);
    const tomorrowHours = data.forecast.forecastday[1] ? data.forecast.forecastday[1].hour.slice(0, Math.max(0, 6 - todayHours.length)) : [];
    const hourlyForecast = [...todayHours, ...tomorrowHours].slice(0, 6);

    return {
      temperature: data.current.temp_c,
      condition: data.current.condition.text,
      icon: data.current.condition.icon,
      forecast: {
        high: data.forecast.forecastday[0].day.maxtemp_c,
        low: data.forecast.forecastday[0].day.mintemp_c
      },
      // Enhanced data
      feelsLike: data.current.feelslike_c,
      humidity: data.current.humidity,
      windSpeed: data.current.wind_kph,
      windDirection: data.current.wind_dir,
      pressure: data.current.pressure_mb,
      visibility: data.current.vis_km,
      uvIndex: data.current.uv,
      chanceOfRain: data.forecast.forecastday[0].day.daily_chance_of_rain,
      chanceOfSnow: data.forecast.forecastday[0].day.daily_chance_of_snow,
      hourlyForecast: hourlyForecast.map((hour: any) => ({
        time: hour.time,
        temperature: hour.temp_c,
        condition: hour.condition.text,
        icon: hour.condition.icon,
        chanceOfRain: hour.chance_of_rain,
        chanceOfSnow: hour.chance_of_snow
      })),
      alerts: data.alerts?.alert || [],
      airQuality: data.current.air_quality ? {
        pm2_5: data.current.air_quality.pm2_5,
        pm10: data.current.air_quality.pm10,
        usEpaIndex: data.current.air_quality['us-epa-index'],
        gbDefraIndex: data.current.air_quality['gb-defra-index']
      } : undefined,
      threeDayForecast: data.forecast.forecastday.slice(1, 3).map((day: any) => ({
        date: day.date,
        high: day.day.maxtemp_c,
        low: day.day.mintemp_c,
        condition: day.day.condition.text,
        icon: day.day.condition.icon,
        chanceOfRain: day.day.daily_chance_of_rain,
        chanceOfSnow: day.day.daily_chance_of_snow
      }))
    };
  } catch (error) {
    console.error('Failed to fetch weather data:', error);
    throw new Error('Unable to fetch weather data');
  }
};

export const getWeatherRecommendation = (weatherData: WeatherData): string => {
  const { condition, temperature } = weatherData;
  
  if (condition.includes('Rain') || condition.includes('Storm')) {
    return "Don't forget your umbrella today!";
  }
  
  if (temperature > 25) {
    return "It's going to be hot today. Stay hydrated!";
  }
  
  if (temperature < 15) {
    return "It's a bit chilly today. Consider wearing layers.";
  }
  
  if (condition.includes('Sunny')) {
    return "Perfect day for outdoor activities!";
  }
  
  return "Have a wonderful day ahead!";
};
