import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { getUnreadCount } from '../services/notificationService'
import { useAuth } from './AuthContext'

const NotificationContext = createContext(null)

// Shares the unread notification count across the app (bell badge, page actions).
// The count is fetched on login/user change and can be refreshed after any
// notification action via refreshUnreadCount().
export function NotificationProvider({ children }) {
  const { isLoggedIn, user } = useAuth()
  const [unreadCount, setUnreadCount] = useState(0)

  const refreshUnreadCount = useCallback(async () => {
    if (!isLoggedIn) {
      setUnreadCount(0)
      return
    }
    try {
      const res = await getUnreadCount()
      setUnreadCount(res.data?.unreadCount ?? 0)
    } catch {
      // Keep the last known count on transient failures
    }
  }, [isLoggedIn])

  useEffect(() => {
    refreshUnreadCount()
  }, [refreshUnreadCount, user?._id]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <NotificationContext.Provider value={{ unreadCount, refreshUnreadCount }}>
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const ctx = useContext(NotificationContext)
  if (!ctx) throw new Error('useNotifications must be used inside NotificationProvider')
  return ctx
}
