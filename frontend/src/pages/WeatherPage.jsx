import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { WEATHER_BY_CITY } from '../data/sampleData';
import PageHeader from '../components/PageHeader';
import { CloudHillIcon, SunIcon } from '../components/Icons';

export default function WeatherPage() {
  const { activeUser } = useApp();
  const cities = Object.keys(WEATHER_BY_CITY);
  const defaultCity = WEATHER_BY_CITY[activeUser?.location] ? activeUser.location : cities[0];
  const [selectedCity, setSelectedCity] = useState(defaultCity);
  const weather = WEATHER_BY_CITY[selectedCity];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Weather"
        subtitle="Local conditions and forecasts to help plan farm work."
      >
        <div className="flex items-center gap-2">
          <label htmlFor="city-select" className="text-xs font-medium text-farm-muted sr-only">
            Select location
          </label>
          <select
            id="city-select"
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="fe-input py-2 text-xs font-semibold w-auto bg-white"
          >
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </PageHeader>

      {/* Top 2-column weather summary (matches PDF page 5) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="fe-card p-6 sm:p-7 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-farm-text">{selectedCity}</p>
            <p className="mt-4 text-[44px] sm:text-[52px] font-bold text-farm-green leading-none tracking-[-0.03em]">
              {weather.temp}°C
            </p>
            <p className="mt-2 text-sm text-farm-muted">{weather.condition}</p>
          </div>
          <div className="shrink-0 pr-2 sm:pr-6">
            <SunIcon className="w-12 h-12 sm:w-14 sm:h-14 text-[#9B9F77]" />
          </div>
        </section>

        <section className="fe-card p-6 sm:p-7 grid grid-cols-2 gap-y-6 gap-x-6 content-center">
          <div>
            <p className="text-xs text-farm-muted">Humidity</p>
            <p className="mt-1 text-xl font-bold text-farm-text">{weather.humidity}</p>
          </div>
          <div>
            <p className="text-xs text-farm-muted">Wind</p>
            <p className="mt-1 text-xl font-bold text-farm-text">{weather.wind}</p>
          </div>
          <div>
            <p className="text-xs text-farm-muted">Rainfall</p>
            <p className="mt-1 text-xl font-bold text-farm-text">{weather.rainfall}</p>
          </div>
          <div>
            <p className="text-xs text-farm-muted">Feels like</p>
            <p className="mt-1 text-xl font-bold text-farm-text">{weather.feelsLike}</p>
          </div>
        </section>
      </div>

      {/* 7-day forecast */}
      <section className="space-y-3">
        <h2 className="text-[18px] font-bold text-farm-text">7-day forecast</h2>
        <div className="fe-card p-4 sm:p-5 overflow-x-auto">
          <div className="grid grid-cols-7 min-w-[560px] divide-x divide-farm-cardBorder/80">
            {weather.forecast.map((day) => (
              <div
                key={day.day}
                className="flex flex-col items-center justify-between gap-4 px-2 py-2"
              >
                <span className="text-xs font-semibold text-farm-muted">{day.day}</span>
                {day.type === 'sun' ? (
                  <SunIcon className="w-5 h-5 text-[#9B9F77]" />
                ) : (
                  <CloudHillIcon className="w-6 h-5 text-[#8E9674]" />
                )}
                <span className="text-xs font-bold text-farm-text whitespace-nowrap">
                  {day.high}° / {day.low}°
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Weather alerts */}
      <section className="fe-card px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-8">
        <h2 className="text-sm font-bold text-farm-text shrink-0">Weather alerts</h2>
        <span className="inline-flex items-center px-5 py-1.5 rounded-full bg-farm-sageSoft text-farm-greenDark text-xs font-semibold w-fit">
          {weather.alert}
        </span>
      </section>

      <p className="text-[11px] text-farm-muted">
        Note: Displaying sample forecast data for frontend demonstration (no live weather API connection).
      </p>
    </div>
  );
}
