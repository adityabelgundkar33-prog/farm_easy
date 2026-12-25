import { createContext, useContext, useState, useCallback } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

// Auth state is persisted in localStorage so a refresh keeps the session.
// The 'token' key is read automatically by the axios interceptor in api.js.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user'))
    } catch {
      return null
    }
  })
  const [token, setToken] = useState(() => localStorage.getItem('token'))

  const login = useCallback(async (email, password) => {
    const res = await api.post('/auth/login', { email, password })
    const { token: jwt, data } = res.data
    localStorage.setItem('token', jwt)
    localStorage.setItem('user', JSON.stringify(data))
    setToken(jwt)
    setUser(data)
    return data
  }, [])

  const register = useCallback(async (payload) => {
    // Backend register does NOT return a token - user must log in after.
    const res = await api.post('/auth/register', payload)
    return res.data
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, isLoggedIn: !!token }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
