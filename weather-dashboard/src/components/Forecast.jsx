export default function Forecast({ forecast }) {
  if (!forecast || forecast.length === 0) return null;

  return (
    <section className="forecast">
      <div className="forecast-title">Forecast</div>
      <div className="forecast-list">
        {forecast.map((day) => (
          <div key={day.date} className="forecast-item">
            <span className="forecast-day">{day.day}</span>
            <span className="forecast-condition">{day.condition}</span>
            <span className="forecast-temp">{day.temp}°C</span>
          </div>
        ))}
      </div>
    </section>
  );
}
