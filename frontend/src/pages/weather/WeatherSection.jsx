import { useParams } from 'react-router-dom'
import WeatherDashboard from './WeatherDashboard'

// The "weather" sidebar slug → weather dashboard for every role.
function WeatherSection() {
  useParams() // role param consumed by WeatherDashboard
  return <WeatherDashboard />
}

export default WeatherSection
