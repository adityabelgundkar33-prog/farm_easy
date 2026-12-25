import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Bell, CalendarCheck, Landmark, Info, ChevronRight,
} from 'lucide-react'
import {
  getNotifications, markNotificationRead,
} from '../services/notificationService'
import { useNotifications } from '../context/NotificationContext'
import { useAuth } from '../context/AuthContext'

// Type → icon/label mapping (backend enum: booking | scheme | system)
const TYPE_META = {
  booking: { icon: CalendarCheck, label: 'Booking', color: 'bg-green-100 text-green-700' },
  scheme: { icon: Landmark, label: 'Scheme', color: 'bg-blue-100 text-blue-700' },
  system: { icon: Info, label: 'System', color: 'bg-stone-200 text-stone-600' },
}

const timeAgo = (d) => {
  const diff = Date.now() - new Date(d).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days}d ago`
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

// Where a notification should take the user when clicked
const linkFor = (n, base) => {
  if (n.type === 'booking' && n.relatedId) return `${base}/bookings/${n.relatedId}`
  if (n.type === 'scheme' && n.relatedId) return `${base}/schemes/${n.relatedId}`
  return `${base}/notifications`
}

// Top-navbar bell: unread badge + dropdown with the latest notifications.
function NotificationBell() {
  const { role } = useParams()
  const base = `/dashboard/${role}`
  const navigate = useNavigate()
  const { isLoggedIn } = useAuth()
  const { unreadCount, refreshUnreadCount } = useNotifications()

  const [open, setOpen] = useState(false)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const ref = useRef(null)

  // Close dropdown on outside click
  useEffect(() => {
    if (!open) return
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  // Fetch latest notifications when the dropdown opens
  useEffect(() => {
    if (!open || !isLoggedIn) return
    let cancelled = false
    setLoading(true)
    getNotifications()
      .then((res) => { if (!cancelled) setItems((res.data || []).slice(0, 6)) })
      .catch(() => { if (!cancelled) setItems([]) })
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [open, isLoggedIn])

  const handleClick = async (n) => {
    setOpen(false)
    if (!n.isRead) {
      try {
        await markNotificationRead(n._id)
        setItems((prev) => prev.map((x) => (x._id === n._id ? { ...x, isRead: true } : x)))
        refreshUnreadCount()
      } catch { /* still navigate - read state is cosmetic */ }
    }
    navigate(linkFor(n, base))
  }

  if (!isLoggedIn) return null

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative rounded-full p-2 text-stone-500 transition-colors hover:bg-stone-100 hover:text-green-700"
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
        aria-expanded={open}
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 z-50 mt-2 w-[22rem] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-stone-100 px-4 py-3">
              <p className="text-sm font-bold text-green-950">Notifications</p>
              {unreadCount > 0 && (
                <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-bold text-red-600">
                  {unreadCount} unread
                </span>
              )}
            </div>

            <div className="max-h-96 overflow-y-auto">
              {loading ? (
                <div className="space-y-2 p-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-14 animate-pulse rounded-xl bg-stone-100" />
                  ))}
                </div>
              ) : items.length === 0 ? (
                <div className="flex flex-col items-center px-4 py-10 text-center">
                  <Bell className="h-9 w-9 text-stone-300" />
                  <p className="mt-2 text-sm font-semibold text-stone-500">No notifications yet</p>
                  <p className="text-xs text-stone-400">Booking updates and alerts will appear here.</p>
                </div>
              ) : (
                <ul className="divide-y divide-stone-100">
                  {items.map((n) => {
                    const meta = TYPE_META[n.type] || TYPE_META.system
                    const Icon = meta.icon
                    return (
                      <li key={n._id}>
                        <button
                          onClick={() => handleClick(n)}
                          className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-stone-50 ${
                            n.isRead ? 'opacity-70' : 'bg-green-50/50'
                          }`}
                        >
                          <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${meta.color}`}>
                            <Icon className="h-4 w-4" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-2">
                              <span className={`truncate text-sm ${n.isRead ? 'font-medium text-stone-600' : 'font-bold text-green-950'}`}>
                                {n.title}
                              </span>
                              {!n.isRead && <span className="h-2 w-2 shrink-0 rounded-full bg-green-600" />}
                            </span>
                            <span className="mt-0.5 line-clamp-2 block text-xs text-stone-500">{n.message}</span>
                            <span className="mt-1 block text-[11px] text-stone-400">
                              {meta.label} · {timeAgo(n.createdAt)}
                            </span>
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>

            <Link
              to={`${base}/notifications`}
              onClick={() => setOpen(false)}
              className="flex items-center justify-center gap-1 border-t border-stone-100 px-4 py-3 text-sm font-semibold text-green-700 transition-colors hover:bg-green-50"
            >
              View all notifications <ChevronRight className="h-4 w-4" />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default NotificationBell
