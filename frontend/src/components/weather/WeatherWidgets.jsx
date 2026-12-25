import { useMemo } from 'react'
import {
  Sun, CloudSun, Cloud, CloudRain, CloudDrizzle, CloudSnow,
  CloudLightning, CloudFog, Wind, Droplets, Thermometer,
  Sprout, AlertTriangle, Info,
} from 'lucide-react'

// Map OpenWeather condition text → lucide icon (our own UI iconography,
// not data from the API).
export function weatherIcon(condition = '', className = 'h-6 w-6') {
  const c = condition.toLowerCase()
  if (c.includes('thunder')) return <CloudLightning className={className} />
  if (c.includes('snow')) return <CloudSnow className={className} />
  if (c.includes('drizzle')) return <CloudDrizzle className={className} />
  if (c.includes('rain')) return <CloudRain className={className} />
  if (c.includes('fog') || c.includes('mist') || c.includes('haze')) return <CloudFog className={className} />
  if (c.includes('cloud')) return <CloudSun className={className} />
  if (c.includes('clear') || c.includes('sun')) return <Sun className={className} />
  return <Cloud className={className} />
}

// Derive farming tips ONLY from actual returned weather data.
// These are clearly-labelled general informational tips - NOT predictions.
export function agriTips(weather) {
  if (!weather) return []
  const tips = []
  const cond = (weather.weather || '').toLowerCase()
  const desc = (weather.description || '').toLowerCase()

  if (cond.includes('rain') || cond.includes('drizzle') || cond.includes('thunder') || desc.includes('rain')) {
    tips.push({
      icon: Droplets,
      tone: 'blue',
      title: 'Rainy conditions',
      text: 'Avoid spraying pesticides or fertilizers during rain — they wash off. Ensure field drainage to prevent waterlogging.',
    })
  }
  if ((weather.humidity ?? 0) >= 80) {
    tips.push({
      icon: Droplets,
      tone: 'blue',
      title: 'High humidity',
      text: 'Humidity is high, which can encourage fungal diseases in crops. Inspect leaves regularly and consider the Plant Disease Detection tool.',
    })
  }
  if ((weather.temperature ?? 0) >= 35) {
    tips.push({
      icon: Thermometer,
      tone: 'amber',
      title: 'High temperature',
      text: 'Temperatures are high — ensure livestock has shade and water, and consider irrigation scheduling to reduce heat stress on crops.',
    })
  }
  if ((weather.windSpeed ?? 0) >= 6) {
    tips.push({
      icon: Wind,
      tone: 'stone',
      title: 'Strong winds',
      text: 'Wind speeds are high. Avoid spraying chemicals (drift risk) and secure loose equipment and covers.',
    })
  }
  if ((weather.temperature ?? 0) <= 10) {
    tips.push({
      icon: Thermometer,
      tone: 'blue',
      title: 'Cold conditions',
      text: 'Temperatures are low — protect frost-sensitive seedlings and ensure animals have shelter.',
    })
  }
  return tips
}

const TIP_TONES = {
  blue: 'border-blue-200 bg-blue-50 text-blue-800',
  amber: 'border-amber-200 bg-amber-50 text-amber-800',
  stone: 'border-stone-200 bg-stone-50 text-stone-700',
}
const TIP_ICON_TONES = {
  blue: 'bg-blue-100 text-blue-600',
  amber: 'bg-amber-100 text-amber-600',
  stone: 'bg-stone-200 text-stone-500',
}

// ---------- Current weather hero card ----------
export function CurrentWeatherCard({ weather }) {
  return (
    <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-sky-500 via-blue-600 to-blue-800 p-8 text-white shadow-lg">
      <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-200">
            Current Weather
          </p>
          <h2 className="mt-1 text-2xl font-bold">
            {weather.city}{weather.country ? `, ${weather.country}` : ''}
          </h2>
          <div className="mt-4 flex items-end gap-3">
            <span className="text-6xl font-bold">{Math.round(weather.temperature)}°</span>
            <div className="pb-2">
              <p className="text-lg font-semibold capitalize">{weather.description || weather.weather}</p>
              <p className="text-sm text-blue-200">Feels like {Math.round(weather.feelsLike)}°C</p>
            </div>
          </div>
        </div>
        <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-white/15 backdrop-blur">
          {weatherIcon(weather.weather, 'h-14 w-14')}
        </div>
      </div>

      {/* Stats row */}
      <div className="mt-8 grid grid-cols-3 gap-3">
        {[
          { icon: Droplets, label: 'Humidity', value: `${weather.humidity}%` },
          { icon: Wind, label: 'Wind', value: `${weather.windSpeed} m/s` },
          { icon: Thermometer, label: 'Condition', value: weather.weather || '—' },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="rounded-2xl bg-white/10 p-4 backdrop-blur">
            <Icon className="h-5 w-5 text-blue-200" />
            <p className="mt-2 text-lg font-bold">{value}</p>
            <p className="text-xs text-blue-200">{label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

// ---------- Forecast horizontal strip ----------
export function ForecastStrip({ forecast }) {
  // Group 3-hourly entries into day sections for readability
  const days = useMemo(() => {
    const map = new Map()
    forecast.forEach((f) => {
      const day = (f.dateTime || '').slice(0, 10)
      if (!map.has(day)) map.set(day, [])
      map.get(day).push(f)
    })
    return [...map.entries()].slice(0, 5) // next ~5 days
  }, [forecast])

  if (days.length === 0) return null

  return (
    <div>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-green-950">5-Day Forecast</h3>
        <p className="text-xs text-stone-400">3-hour intervals · data from OpenWeather</p>
      </div>
      <div className="mt-4 flex gap-3 overflow-x-auto pb-3">
        {days.map(([day, entries]) => (
          <div
            key={day}
            className="w-36 shrink-0 rounded-2xl border border-stone-200 bg-white p-4 text-center shadow-sm"
          >
            <p className="text-xs font-bold uppercase tracking-wide text-stone-400">
              {new Date(day + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
            </p>
            <div className="mt-3 space-y-2">
              {entries.slice(0, 4).map((f, i) => (
                <div key={i} className="flex items-center justify-between rounded-lg bg-stone-50 px-2.5 py-1.5 text-xs">
                  <span className="font-medium text-stone-500">
                    {(f.dateTime || '').slice(11, 16)}
                  </span>
                  <span className="flex items-center gap-1 font-semibold text-green-800">
                    {weatherIcon(f.weather, 'h-4 w-4')}
                    {Math.round(f.temperature)}°
                  </span>
                </div>
              ))}
              {entries.length > 4 && (
                <p className="text-[10px] text-stone-400">+{entries.length - 4} more intervals</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ---------- Agricultural insights ----------
export function AgriInsights({ weather }) {
  const tips = agriTips(weather)
  return (
    <div className="rounded-2xl border border-green-200 bg-green-50 p-6">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-700 text-white">
          <Sprout className="h-6 w-6" />
        </span>
        <div>
          <h3 className="font-bold text-green-950">Farming Weather Tips</h3>
          <p className="text-xs text-stone-500">
            General guidance based on current conditions — not a forecast or expert advice.
          </p>
        </div>
      </div>

      {tips.length === 0 ? (
        <div className="mt-4 flex items-start gap-3 rounded-xl bg-white/70 p-4 text-sm text-stone-600">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
          <p>
            Current conditions look moderate for farming. Check back when weather changes —
            we'll highlight relevant tips for rain, heat, humidity or wind.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {tips.map((tip, i) => {
            const Icon = tip.icon
            return (
              <div key={i} className={`flex items-start gap-3 rounded-xl border p-4 ${TIP_TONES[tip.tone]}`}>
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${TIP_ICON_TONES[tip.tone]}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-bold">{tip.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed opacity-90">{tip.text}</p>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <p className="mt-4 flex items-start gap-2 text-[11px] text-stone-400">
        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        These tips are generated from current weather readings only. They are general
        informational guidance — always verify conditions before making farming decisions.
      </p>
    </div>
  )
}
