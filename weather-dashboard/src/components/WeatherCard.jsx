export default function WeatherCard({ weather }) {
  if (!weather) return null;

  const { city, country, temperature, condition, humidity, windSpeed } = weather;

  return (
    <div className="card weather-card">
      <div className="city">{city}</div>
      <div className="country">{country}</div>
      <div className="temperature">{temperature}°C</div>
      <div className="condition">{condition}</div>
      <div className="details">
        <div className="detail-item">
          <span className="detail-label">Humidity</span>
          <span className="detail-value">{humidity}%</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Wind</span>
          <span className="detail-value">{windSpeed} km/h</span>
        </div>
      </div>
    </div>
  );
}
