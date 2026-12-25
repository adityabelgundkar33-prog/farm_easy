import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  CalendarCheck, AlertCircle, Loader2, Check, X, PackageX,
  Tractor, Users, List, CalendarDays, ChevronRight, Ban,
} from 'lucide-react'
import {
  getMyBookings, updateBookingStatus, cancelBooking,
} from '../../services/bookingService'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import CalendarView from '../../components/CalendarView'

const STATUS_STYLES = {
  Pending: 'bg-amber-100 text-amber-700',
  Accepted: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-red-700',
  Completed: 'bg-blue-100 text-blue-700',
  Cancelled: 'bg-stone-200 text-stone-500',
}
const STATUSES = ['Pending', 'Accepted', 'Rejected', 'Completed', 'Cancelled']

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'

function BookingsPage() {
  const { role } = useParams()
  const { user } = useAuth()
  const { toast } = useToast()
  const base = `/dashboard/${role}`

  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionLoading, setActionLoading] = useState(null)

  // Tabs: "mine" (I booked it) vs "requests" (someone booked MY items)
  const [tab, setTab] = useState('mine')
  const [typeFilter, setTypeFilter] = useState('')   // '' | equipment | labour
  const [statusFilter, setStatusFilter] = useState('')
  const [view, setView] = useState('list')           // 'list' | 'calendar'
  const [cancelTarget, setCancelTarget] = useState(null) // booking awaiting cancel confirm
  const [cancelReason, setCancelReason] = useState('')   // optional reason sent to backend

  const load = () => {
    setLoading(true)
    getMyBookings()
      .then((res) => setBookings(res.data || []))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load bookings'))
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // owner may be a populated User object ({_id, fullName, ...}) or a raw id
  const itemOwnerId = (b) => {
    const owner = b.bookingType === 'equipment' ? b.equipment?.owner : b.labour?.owner
    return owner?._id || owner
  }
  const isOwner = (b) => itemOwnerId(b) && itemOwnerId(b).toString() === user?._id
  const isBooker = (b) => b.farmer?._id === user?._id || b.farmer === user?._id

  const itemName = (b) =>
    b.bookingType === 'equipment' ? b.equipment?.equipmentName : b.labour?.fullName
  const itemRate = (b) =>
    b.bookingType === 'equipment' ? `₹${b.equipment?.pricePerDay}/day` : `₹${b.labour?.dailyWage}/day`

  // Split bookings into the two tabs
  const mine = useMemo(() => bookings.filter(isBooker), [bookings, user]) // eslint-disable-line react-hooks/exhaustive-deps
  const requests = useMemo(
    () => bookings.filter((b) => isOwner(b) && !isBooker(b)),
    [bookings, user] // eslint-disable-line react-hooks/exhaustive-deps
  )

  const tabBookings = tab === 'mine' ? mine : requests

  const filtered = useMemo(
    () =>
      tabBookings.filter((b) => {
        if (typeFilter && b.bookingType !== typeFilter) return false
        if (statusFilter && b.status !== statusFilter) return false
        return true
      }),
    [tabBookings, typeFilter, statusFilter]
  )

  // Status counts for summary chips (on current tab)
  const counts = useMemo(() => {
    const c = { all: tabBookings.length }
    STATUSES.forEach((s) => { c[s] = tabBookings.filter((b) => b.status === s).length })
    return c
  }, [tabBookings])

  const act = async (booking, fn, successMsg) => {
    setActionLoading(booking._id)
    try {
      await fn(booking._id)
      toast(successMsg, 'success')
      load()
    } catch (err) {
      toast(err.response?.data?.message || 'Action failed', 'error')
    } finally {
      setActionLoading(null)
    }
  }

  const confirmCancel = async () => {
    const b = cancelTarget
    const reason = cancelReason.trim()
    setCancelTarget(null)
    setCancelReason('')
    await act(b, (bid) => cancelBooking(bid, reason || undefined), 'Booking cancelled')
  }

  const clearFilters = () => { setTypeFilter(''); setStatusFilter('') }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-green-950">Bookings & Scheduling</h1>
        <p className="mt-1 text-sm text-stone-500">
          Track your bookings and respond to requests on your equipment & labour.
        </p>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-1 rounded-xl bg-stone-200/60 p-1 w-fit">
        {[
          { key: 'mine', label: 'My Bookings', count: mine.length },
          { key: 'requests', label: 'Booking Requests', count: requests.length },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => { setTab(t.key); clearFilters(); setView('list') }}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              tab === t.key ? 'bg-white text-green-800 shadow-sm' : 'text-stone-500 hover:text-stone-700'
            }`}
          >
            {t.label}
            <span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${tab === t.key ? 'bg-green-100 text-green-700' : 'bg-stone-300/60 text-stone-500'}`}>
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {/* Status summary chips */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setStatusFilter('')}
          className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${!statusFilter ? 'bg-green-700 text-white' : 'bg-white text-stone-600 ring-1 ring-stone-200 hover:bg-stone-50'}`}
        >
          All ({counts.all})
        </button>
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(statusFilter === s ? '' : s)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${statusFilter === s ? STATUS_STYLES[s] + ' ring-2 ring-offset-1' : 'bg-white text-stone-600 ring-1 ring-stone-200 hover:bg-stone-50'}`}
          >
            {s} ({counts[s]})
          </button>
        ))}
      </div>

      {/* Toolbar: type filter + view toggle */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 rounded-xl bg-stone-200/60 p-1 w-fit">
          {[['', 'All types'], ['equipment', 'Equipment'], ['labour', 'Labour']].map(([val, label]) => (
            <button
              key={val}
              onClick={() => setTypeFilter(val)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                typeFilter === val ? 'bg-white text-green-800 shadow-sm' : 'text-stone-500 hover:text-stone-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex gap-1 rounded-xl bg-stone-200/60 p-1 w-fit">
          {[
            { key: 'list', label: 'List', icon: List },
            { key: 'calendar', label: 'Calendar', icon: CalendarDays },
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setView(key)}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                view === key ? 'bg-white text-green-800 shadow-sm' : 'text-stone-500 hover:text-stone-700'
              }`}
            >
              <Icon className="h-3.5 w-3.5" /> {label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-stone-200" />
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
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-stone-300 bg-white py-16 text-center">
          <PackageX className="h-12 w-12 text-stone-300" />
          <p className="mt-4 font-semibold text-stone-600">
            {tabBookings.length === 0
              ? tab === 'mine'
                ? 'No bookings yet'
                : 'No booking requests'
              : 'No bookings match your filters'}
          </p>
          <p className="mt-1 text-sm text-stone-400">
            {tab === 'mine'
              ? 'Book equipment or labour from the marketplace to see them here.'
              : 'When someone books your equipment or labour, requests appear here.'}
          </p>
          {(typeFilter || statusFilter) && (
            <button onClick={clearFilters} className="mt-4 rounded-full bg-green-700 px-6 py-2 text-sm font-semibold text-white hover:bg-green-800">
              Clear filters
            </button>
          )}
        </div>
      ) : view === 'calendar' ? (
        <CalendarView bookings={filtered} />
      ) : (
        <div className="space-y-3">
          {filtered.map((b) => (
            <motion.div
              key={b._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                {/* Info */}
                <Link to={`${base}/bookings/${b._id}`} className="flex min-w-0 flex-1 items-start gap-4">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${b.bookingType === 'equipment' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                    {b.bookingType === 'equipment' ? <Tractor className="h-5 w-5" /> : <Users className="h-5 w-5" />}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-green-950">{itemName(b) || 'Unknown item'}</h3>
                      <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-stone-500">
                        {b.bookingType}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${STATUS_STYLES[b.status]}`}>
                        {b.status}
                      </span>
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-stone-500">
                      <CalendarCheck className="h-4 w-4" />
                      {fmtDate(b.startDate)} → {fmtDate(b.endDate)}
                    </p>
                    <p className="mt-0.5 text-sm text-stone-500">
                      {itemRate(b)} · Total <strong className="text-green-800">₹{b.totalPrice}</strong>
                      {b.farmer?.fullName && <span className="text-stone-400"> · by {b.farmer.fullName}</span>}
                    </p>
                    <p className="mt-0.5 text-xs text-stone-400">
                      #{b._id.slice(-6)} · booked {fmtDate(b.createdAt)}
                    </p>
                  </div>
                </Link>

                {/* Actions */}
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {isOwner(b) && b.status === 'Pending' && (
                    <>
                      <button
                        onClick={() => act(b, (id) => updateBookingStatus(id, 'Accepted'), 'Booking accepted')}
                        disabled={actionLoading === b._id}
                        className="flex items-center gap-1.5 rounded-lg bg-green-700 px-3.5 py-2 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50"
                      >
                        {actionLoading === b._id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                        Accept
                      </button>
                      <button
                        onClick={() => act(b, (id) => updateBookingStatus(id, 'Rejected'), 'Booking rejected')}
                        disabled={actionLoading === b._id}
                        className="flex items-center gap-1.5 rounded-lg border border-red-300 px-3.5 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        <X className="h-4 w-4" /> Reject
                      </button>
                    </>
                  )}
                  {isOwner(b) && b.status === 'Accepted' && (
                    <button
                      onClick={() => act(b, (id) => updateBookingStatus(id, 'Completed'), 'Booking completed')}
                      disabled={actionLoading === b._id}
                      className="flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                    >
                      {actionLoading === b._id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                      Complete
                    </button>
                  )}
                  {isBooker(b) && ['Pending', 'Accepted'].includes(b.status) && (
                    <button
                      onClick={() => { setCancelReason(''); setCancelTarget(b) }}
                      disabled={actionLoading === b._id}
                      className="flex items-center gap-1.5 rounded-lg border border-stone-300 px-3.5 py-2 text-sm font-semibold text-stone-600 hover:bg-stone-50 disabled:opacity-50"
                    >
                      <Ban className="h-4 w-4" /> Cancel
                    </button>
                  )}
                  <Link
                    to={`${base}/bookings/${b._id}`}
                    className="flex items-center gap-1 rounded-lg px-2 py-2 text-sm font-semibold text-green-700 hover:underline"
                  >
                    Details <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Cancel confirmation modal (optional reason - stored as cancellationReason) */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setCancelTarget(null)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
          >
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-600">
              <Ban className="h-6 w-6" />
            </span>
            <h3 className="mt-4 text-center text-lg font-bold text-green-950">Cancel Booking?</h3>
            <p className="mt-2 text-center text-sm text-stone-600">
              Cancel your booking for <strong>{itemName(cancelTarget)}</strong> ({fmtDate(cancelTarget.startDate)} → {fmtDate(cancelTarget.endDate)})?
              This cannot be undone.
            </p>
            <div className="mt-4 text-left">
              <label htmlFor="cancel-reason" className="mb-1 block text-xs font-semibold text-stone-500">
                Reason <span className="font-normal text-stone-400">(optional)</span>
              </label>
              <textarea
                id="cancel-reason"
                rows="2"
                maxLength={500}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g. Plans changed, found another option..."
                className="w-full resize-none rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
              />
            </div>
            <div className="mt-4 flex gap-3">
              <button
                onClick={() => setCancelTarget(null)}
                className="flex-1 rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-50"
              >
                Keep Booking
              </button>
              <button
                onClick={confirmCancel}
                disabled={actionLoading === cancelTarget._id}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {actionLoading === cancelTarget._id && <Loader2 className="h-4 w-4 animate-spin" />}
                Yes, Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default BookingsPage
