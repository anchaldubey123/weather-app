import { useState } from 'react';
import './App.css';

function App() {
  const [city, setCity] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!city.trim()) return;

    setLoading(true);
    setError('');
    setWeatherData(null);

    try {
      // 1. Geocode the city name to get latitude and longitude
      const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
      if (!geoRes.ok) throw new Error('Failed to fetch location data');

      const geoData = await geoRes.json();
      if (!geoData.results || geoData.results.length === 0) {
        throw new Error('City not found. Please try another search.');
      }

      const { latitude, longitude, name, country } = geoData.results[0];

      // 2. Fetch the weather data using coordinates
      const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`);
      if (!weatherRes.ok) throw new Error('Failed to fetch weather data');

      const weatherJson = await weatherRes.json();

      setWeatherData({
        name,
        country,
        temperature: weatherJson.current_weather.temperature,
        windspeed: weatherJson.current_weather.windspeed,
        weathercode: weatherJson.current_weather.weathercode
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Helper to map Open-Meteo WMO weather codes to readable text
  const getWeatherDescription = (code) => {
    if (code === 0) return 'Clear sky';
    if (code === 1 || code === 2 || code === 3) return 'Mainly clear / Partly cloudy / Overcast';
    if (code >= 45 && code <= 48) return 'Fog';
    if (code >= 51 && code <= 57) return 'Drizzle';
    if (code >= 61 && code <= 67) return 'Rain';
    if (code >= 71 && code <= 77) return 'Snow';
    if (code >= 80 && code <= 82) return 'Rain showers';
    if (code >= 85 && code <= 86) return 'Snow showers';
    if (code >= 95) return 'Thunderstorm';
    return 'Unknown conditions';
  };

  return (
    <div className="app-container">
      <div className="weather-card">
        <h1>Weather App</h1>

        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="Enter city name..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="search-input"
          />
          <button type="submit" className="search-button" disabled={loading}>
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>

        {error && <div className="error-message">{error}</div>}

        {weatherData && (
          <div className="weather-info">
            <h2>{weatherData.name}, {weatherData.country}</h2>

            <div className="temperature">
              {weatherData.temperature}°C
            </div>

            <div className="details">
              <p className="condition">{getWeatherDescription(weatherData.weathercode)}</p>
              <p>Wind Speed: {weatherData.windspeed} km/h</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
