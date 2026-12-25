import axios from 'axios'

// Axios instance pre-configured for the FarmEasy backend.
// All API calls should go through this instance instead of raw axios/fetch.
const api = axios.create({
  // In dev, '/api' is proxied to http://localhost:5000 by vite.config.js
  // (avoids CORS). Set VITE_API_URL to a full URL for other environments.
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Automatically attach the JWT token (if the user is logged in)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// On 401 (missing/expired token) clear the session and send user to login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem('token')) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export default api
