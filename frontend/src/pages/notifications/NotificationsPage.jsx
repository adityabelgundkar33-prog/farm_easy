import { useEffect, useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Bell, CalendarCheck, Landmark, Info, CheckCheck, Trash2,
  AlertCircle, Loader2, MailOpen,
} from 'lucide-react'
import {
  getNotifications, markNotificationRead, markAllNotificationsRead,
  deleteNotification,
} from '../../services/notificationService'
import { useNotifications } from '../../context/NotificationContext'
import { useToast } from '../../context/ToastContext'
import { useAuth } from '../../context/AuthContext'

// Backend notification types: booking | scheme | system
const TYPE_META = {
  booking: { icon: CalendarCheck, label: 'Booking', color: 'bg-green-100 text-green-700', dot: 'bg-green-600' },
  scheme: { icon: Landmark, label: 'Scheme', color: 'bg-blue-100 text-blue-700', dot: 'bg-blue-600' },
  system: { icon: Info, label: 'System', color: 'bg-stone-200 text-stone-600', dot: 'bg-stone-500' },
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
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

const fmtDateTime = (d) =>
  d ? new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '—'

const linkFor = (n, base) => {
  if (n.type === 'booking' && n.relatedId) return `${base}/bookings/${n.relatedId}`
  if (n.type === 'scheme' && n.relatedId) return `${base}/schemes/${n.relatedId}`
  return null
}

// Full notification centre - all of the logged-in user's notifications.
function NotificationsPage() {
  const { role } = useParams()
  const base = `/dashboard/${role}`
  const { isLoggedIn } = useAuth()
  const { toast } = useToast()
  const { refreshUnreadCount } = useNotifications()

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all') // 'all' | 'unread'
  const [busyId, setBusyId] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [markingAll, setMarkingAll] = useState(false)

  const load = () => {
    setLoading(true)
    setError('')
    getNotifications()
      .then((res) => setItems(res.data || []))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load notifications'))
      .finally(() => setLoading(false))
  }
  useEffect(() => { if (isLoggedIn) load() }, [isLoggedIn]) // eslint-disable-line react-hooks/exhaustive-deps

  const unread = useMemo(() => items.filter((n) => !n.isRead), [items])
  const visible = filter === 'unread' ? unread : items

  const handleMarkRead = async (n) => {
    if (n.isRead) return
    setBusyId(n._id)
    try {
      await markNotificationRead(n._id)
      setItems((prev) => prev.map((x) => (x._id === n._id ? { ...x, isRead: true } : x)))
      refreshUnreadCount()
    } catch (err) {
      toast(err.response?.data?.message || 'Could not mark as read', 'error')
    } finally {
      setBusyId(null)
    }
  }

  const handleMarkAll = async () => {
    setMarkingAll(true)
    try {
      const res = await markAllNotificationsRead()
      const updated = res.data?.updatedCount ?? unread.length
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })))
      refreshUnreadCount()
      toast(updated > 0 ? `${updated} notification${updated > 1 ? 's' : ''} marked as read` : 'All notifications already read', 'success')
    } catch (err) {
      toast(err.response?.data?.message || 'Could not mark all as read', 'error')
    } finally {
      setMarkingAll(false)
    }
  }

  const handleDelete = async () => {
    const n = confirmDelete
    setBusyId(n._id)
    try {
      await deleteNotification(n._id)
      setItems((prev) => prev.filter((x) => x._id !== n._id))
      refreshUnreadCount()
      toast('Notification deleted', 'success')
    } catch (err) {
      toast(err.response?.data?.message || 'Could not delete notification', 'error')
    } finally {
      setBusyId(null)
      setConfirmDelete(null)
    }
  }

  if (!isLoggedIn) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <Bell className="mx-auto h-12 w-12 text-stone-300" />
        <h1 className="mt-4 text-2xl font-bold text-green-950">Login Required</h1>
        <p className="mt-2 text-stone-600">Please log in to view your notifications.</p>
        <Link to="/login" className="mt-6 inline-block rounded-full bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800">
          Go to Login
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"
      >
        <div>
          <h1 className="text-2xl font-bold text-green-950">Notifications</h1>
          <p className="mt-1 text-sm text-stone-500">
            Booking updates, scheme alerts and system messages.
            {unread.length > 0 && (
              <span className="ml-2 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-600">
                {unread.length} unread
              </span>
            )}
          </p>
        </div>
        <button
          onClick={handleMarkAll}
          disabled={markingAll || unread.length === 0}
          className="inline-flex items-center gap-2 rounded-full border border-green-700 px-5 py-2.5 text-sm font-semibold text-green-700 transition-colors hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {markingAll ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCheck className="h-4 w-4" />}
          Mark all as read
        </button>
      </motion.div>

      {/* Filter tabs */}
      <div className="flex gap-1 rounded-xl bg-stone-200/60 p-1 w-fit">
        {[
          { key: 'all', label: `All (${items.length})` },
          { key: 'unread', label: `Unread (${unread.length})` },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setFilter(t.key)}
            className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors ${
              filter === t.key ? 'bg-white text-green-800 shadow-sm' : 'text-stone-500 hover:text-stone-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex gap-4 rounded-2xl border border-stone-200 bg-white p-4">
              <div className="h-11 w-11 animate-pulse rounded-xl bg-stone-200" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-1/3 animate-pulse rounded bg-stone-200" />
                <div className="h-3 w-2/3 animate-pulse rounded bg-stone-200" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center rounded-2xl border border-red-200 bg-red-50 py-14 text-center">
          <AlertCircle className="h-10 w-10 text-red-400" />
          <p className="mt-3 font-semibold text-red-700">{error}</p>
          <button onClick={load} className="mt-4 rounded-full bg-red-600 px-6 py-2 text-sm font-semibold text-white hover:bg-red-700">
            Retry
          </button>
        </div>
      ) : visible.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-stone-300 bg-white py-16 text-center">
          <MailOpen className="h-12 w-12 text-stone-300" />
          <p className="mt-4 font-semibold text-stone-600">
            {filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
          </p>
          <p className="mt-1 text-sm text-stone-400">
            {filter === 'unread'
              ? "You're all caught up."
              : 'Booking updates, scheme alerts and system messages will appear here.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((n, i) => {
            const meta = TYPE_META[n.type] || TYPE_META.system
            const Icon = meta.icon
            const link = linkFor(n, base)
            return (
              <motion.div
                key={n._id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.03, 0.3) }}
                className={`flex gap-4 rounded-2xl border bg-white p-4 shadow-sm transition-colors ${
                  n.isRead ? 'border-stone-200' : 'border-green-300 bg-green-50/40'
                }`}
              >
                {/* Type icon */}
                <span className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${meta.color}`}>
                  <Icon className="h-5 w-5" />
                </span>

                {/* Body */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className={`text-sm ${n.isRead ? 'font-semibold text-stone-700' : 'font-bold text-green-950'}`}>
                      {n.title}
                    </h3>
                    <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-stone-500">
                      {meta.label}
                    </span>
                    {!n.isRead && (
                      <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-green-700">
                        <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} /> New
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-stone-600">{n.message}</p>
                  <p className="mt-1.5 text-xs text-stone-400" title={fmtDateTime(n.createdAt)}>
                    {timeAgo(n.createdAt)}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  {link && (
                    <Link
                      to={link}
                      onClick={() => !n.isRead && handleMarkRead(n)}
                      className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-green-700 hover:bg-green-100"
                    >
                      View
                    </Link>
                  )}
                  {!n.isRead && (
                    <button
                      onClick={() => handleMarkRead(n)}
                      disabled={busyId === n._id}
                      className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-stone-500 hover:bg-stone-100 disabled:opacity-50"
                    >
                      {busyId === n._id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCheck className="h-3.5 w-3.5" />}
                      Mark read
                    </button>
                  )}
                  <button
                    onClick={() => setConfirmDelete(n)}
                    disabled={busyId === n._id}
                    className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-50 disabled:opacity-50"
                    aria-label="Delete notification"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}

      {/* Delete confirmation */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setConfirmDelete(null)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
          >
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <Trash2 className="h-6 w-6" />
            </span>
            <h3 className="mt-4 text-center text-lg font-bold text-green-950">Delete Notification?</h3>
            <p className="mt-2 line-clamp-2 text-center text-sm text-stone-600">
              "{confirmDelete.title}" will be permanently removed.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={busyId === confirmDelete._id}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {busyId === confirmDelete._id && <Loader2 className="h-4 w-4 animate-spin" />}
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default NotificationsPage
