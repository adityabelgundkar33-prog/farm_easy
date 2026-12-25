import api from './api'

// Weather endpoints (/api/weather) - both require a JWT.
// Backend proxies OpenWeather so the API key never reaches the frontend.
//
// GET /current?city=X → data: { city, country, temperature, feelsLike,
//   humidity, weather, description, windSpeed }  (°C, m/s - metric)
// GET /forecast?city=X → data: { city, country, forecast: [ { dateTime,
//   temperature, feelsLike, humidity, weather, description, windSpeed } ] }
//   NOTE: forecast entries are 3-hour intervals, NOT daily.

export const getCurrentWeather = async (city) => {
  const res = await api.get('/weather/current', { params: { city } })
  return res.data
}

export const getForecast = async (city) => {
  const res = await api.get('/weather/forecast', { params: { city } })
  return res.data
}
