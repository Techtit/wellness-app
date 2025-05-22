import { WeatherData } from '@/types';

export const fetchWeatherData = async (latitude: number, longitude: number): Promise<WeatherData> => {
  try {
    const apiKey = 'd722e53edf9a460db2f113221252105';
    const response = await fetch(
      `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${latitude},${longitude}&days=1`
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return {
      temperature: data.current.temp_c,
      condition: data.current.condition.text,
      icon: data.current.condition.icon,
      forecast: {
        high: data.forecast.forecastday[0].day.maxtemp_c,
        low: data.forecast.forecastday[0].day.mintemp_c
      }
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
