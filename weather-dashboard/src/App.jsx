import { useState, useEffect } from 'react';
import SearchBar from './components/SearchBar';
import WeatherCard from './components/WeatherCard';
import Forecast from './components/Forecast';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

export default function App() {
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Default city on load
    fetchWeather('London');
  }, []);

  const fetchWeather = async (city) => {
    setLoading(true);
    setError(null);

    try {
      // 1. Geocode city to lat/lon
      const geoRes = await fetch(
        `${GEOCODING_URL}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
      );

      if (!geoRes.ok) throw new Error('Geocoding request failed');

      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error(`City "${city}" not found`);
      }

      const { latitude, longitude, name, country } = geoData.results[0];

      // 2. Fetch current + forecast weather
      const weatherRes = await fetch(
        `${WEATHER_URL}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`
      );

      if (!weatherRes.ok) throw new Error('Weather request failed');

      const weatherData = await weatherRes.json();

      const current = weatherData.current;
      const daily = weatherData.daily;

      // Map weather code to condition text
      const condition = mapWeatherCode(current.weather_code);

      setWeather({
        city: name,
        country: country || '',
        temperature: Math.round(current.temperature_2m),
        condition,
        humidity: current.relative_humidity_2m,
        windSpeed: Math.round(current.wind_speed_10m),
      });

      // Build 5-day forecast
      const forecastList = daily.time.map((date, i) => {
        const dayName = new Date(date).toLocaleDateString('en-US', { weekday: 'short' });
        return {
          date,
          day: dayName,
          condition: mapWeatherCode(daily.weather_code[i]),
          temp: Math.round((daily.temperature_2m_max[i] + daily.temperature_2m_min[i]) / 2),
        };
      });

      setForecast(forecastList.slice(0, 5));
    } catch (err) {
      setError(err.message || 'Failed to load weather data');
    } finally {
      setLoading(false);
    }
  };

  const mapWeatherCode = (code) => {
    const codes = {
      0: 'Clear sky',
      1: 'Mainly clear',
      2: 'Partly cloudy',
      3: 'Overcast',
      45: 'Fog',
      48: 'Depositing rime fog',
      51: 'Light drizzle',
      53: 'Moderate drizzle',
      55: 'Dense drizzle',
      56: 'Light freezing drizzle',
      57: 'Dense freezing drizzle',
      61: 'Slight rain',
      63: 'Moderate rain',
      65: 'Heavy rain',
      66: 'Light freezing rain',
      67: 'Heavy freezing rain',
      71: 'Slight snow fall',
      73: 'Moderate snow fall',
      75: 'Heavy snow fall',
      77: 'Snow grains',
      80: 'Slight rain showers',
      81: 'Moderate rain showers',
      82: 'Violent rain showers',
      85: 'Slight snow showers',
      86: 'Heavy snow showers',
      95: 'Thunderstorm',
      96: 'Thunderstorm with slight hail',
      99: 'Thunderstorm with heavy hail',
    };
    return codes[code] || 'Unknown';
  };

  return (
    <div className="app">
      <SearchBar onSearch={fetchWeather} />
      {error && <div className="error">{error}</div>}
      {loading && !weather ? (
        <div className="loading">Loading weather...</div>
      ) : (
        <>
          <WeatherCard weather={weather} />
          <Forecast forecast={forecast} />
        </>
      )}
    </div>
  );
}
