import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CloudSun, Search, Loader2, AlertCircle, MapPin, LogIn } from 'lucide-react'
import { getCurrentWeather, getForecast } from '../../services/weatherService'
import { useAuth } from '../../context/AuthContext'
import {
  CurrentWeatherCard, ForecastStrip, AgriInsights,
} from '../../components/weather/WeatherWidgets'

// Weather dashboard - city search → current weather + 3-hourly forecast
// (via backend proxy to OpenWeather) + farming tips derived from real data.
function WeatherDashboard() {
  const { isLoggedIn } = useAuth()
  const navigate = useNavigate()

  const [cityInput, setCityInput] = useState('')
  const [city, setCity] = useState('')           // last searched city
  const [current, setCurrent] = useState(null)
  const [forecast, setForecast] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const search = async (e) => {
    e?.preventDefault()
    const q = cityInput.trim()
    if (!q) {
      setError('Please enter a city name')
      return
    }
    setLoading(true)
    setError('')
    setCurrent(null)
    setForecast([])
    try {
      const [cur, fc] = await Promise.all([
        getCurrentWeather(q),
        getForecast(q),
      ])
      setCurrent(cur.data)
      setForecast(fc.data?.forecast || [])
      setCity(q)
    } catch (err) {
      const status = err.response?.status
      if (status === 404) {
        setError(`City "${q}" not found. Check the spelling and try again.`)
      } else if (status === 400) {
        setError(err.response?.data?.message || 'Invalid request')
      } else {
        setError(err.response?.data?.message || 'Weather service unavailable. Please try again later.')
      }
    } finally {
      setLoading(false)
    }
  }

  if (!isLoggedIn) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
          <LogIn className="h-8 w-8" />
        </span>
        <h1 className="mt-6 text-3xl font-bold text-green-950">Login Required</h1>
        <p className="mt-3 text-stone-600">Please log in to check weather for your area.</p>
        <button
          onClick={() => navigate('/login')}
          className="mt-6 rounded-full bg-green-700 px-8 py-3 text-sm font-semibold text-white hover:bg-green-800"
        >
          Go to Login
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Heading */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-green-950">Weather Dashboard</h1>
        <p className="mt-2 text-stone-600">
          Live weather and farming insights for your area.
        </p>
      </motion.div>

      {/* Search */}
      <motion.form
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        onSubmit={search}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <div className="relative flex-1">
          <MapPin className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={cityInput}
            onChange={(e) => setCityInput(e.target.value)}
            placeholder="Enter city name (e.g. Pune, Nashik, Nagpur)"
            className="w-full rounded-2xl border border-stone-300 bg-white py-3.5 pl-12 pr-4 text-sm shadow-sm outline-none transition-colors focus:border-green-600 focus:ring-2 focus:ring-green-600/20"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-2xl bg-green-700 px-8 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-green-800 disabled:opacity-60"
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Search className="h-5 w-5" />}
          {loading ? 'Fetching...' : 'Get Weather'}
        </button>
      </motion.form>

      {/* Error */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          {error}
        </motion.div>
      )}

      {/* Results */}
      {loading && (
        <div className="space-y-4">
          <div className="h-56 animate-pulse rounded-3xl bg-stone-200" />
          <div className="flex gap-3 overflow-hidden">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-36 w-36 shrink-0 animate-pulse rounded-2xl bg-stone-200" />
            ))}
          </div>
        </div>
      )}

      {!loading && current && (
        <>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <CurrentWeatherCard weather={current} />
          </motion.div>

          {forecast.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <ForecastStrip forecast={forecast} />
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <AgriInsights weather={current} />
          </motion.div>
        </>
      )}

      {/* Empty state before first search */}
      {!loading && !current && !error && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center rounded-3xl border border-dashed border-stone-300 bg-white py-16 text-center"
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-100 text-sky-600">
            <CloudSun className="h-8 w-8" />
          </span>
          <p className="mt-4 text-lg font-bold text-green-950">Check weather for your area</p>
          <p className="mt-1 max-w-sm text-sm text-stone-500">
            Enter your city or village name above to see current conditions,
            the forecast, and farming tips based on real weather data.
          </p>
        </motion.div>
      )}

      <p className="text-xs text-stone-400">
        Weather data: OpenWeather via FarmEasy backend · searched city: {city || '—'}
      </p>
    </div>
  )
}

export default WeatherDashboard
