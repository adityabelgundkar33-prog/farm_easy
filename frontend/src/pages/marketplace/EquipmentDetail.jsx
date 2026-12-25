import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft, MapPin, Tag, User as UserIcon, Phone, CalendarDays,
  CheckCircle2, AlertCircle, Loader2, Tractor, X,
} from 'lucide-react'
import { getEquipmentById } from '../../services/equipmentService'
import { createBooking } from '../../services/bookingService'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'

const todayStr = () => new Date().toISOString().slice(0, 10)

function EquipmentDetail() {
  const { role, id } = useParams()
  const navigate = useNavigate()
  const { isLoggedIn, user } = useAuth()
  const { toast } = useToast()
  const base = `/dashboard/${role}`

  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Booking modal state
  const [showBooking, setShowBooking] = useState(false)
  const [dates, setDates] = useState({ startDate: '', endDate: '' })
  const [bookingErrors, setBookingErrors] = useState({})
  const [bookingLoading, setBookingLoading] = useState(false)
  const [bookingResult, setBookingResult] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    getEquipmentById(id)
      .then((res) => { if (!cancelled) setItem(res.data) })
      .catch((err) => {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Failed to load equipment')
        }
      })
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [id])

  // Client-side price estimate only - the server computes the real totalPrice
  const estimate = useMemo(() => {
    if (!item || !dates.startDate || !dates.endDate) return null
    const start = new Date(dates.startDate)
    const end = new Date(dates.endDate)
    if (isNaN(start) || isNaN(end) || end < start) return null
    const days = Math.round((end - start) / 86400000) + 1
    return { days, total: days * item.pricePerDay }
  }, [item, dates])

  const isOwnEquipment = item?.owner?._id === user?._id

  const openBooking = () => {
    setBookingResult(null)
    setBookingErrors({})
    setDates({ startDate: todayStr(), endDate: todayStr() })
    setShowBooking(true)
  }

  const validateBooking = () => {
    const er = {}
    if (!dates.startDate) er.startDate = 'Start date is required'
    if (!dates.endDate) er.endDate = 'End date is required'
    if (dates.startDate && dates.endDate && dates.endDate < dates.startDate)
      er.endDate = 'End date cannot be before start date'
    if (dates.startDate && dates.startDate < todayStr())
      er.startDate = 'Start date cannot be in the past'
    return er
  }

  const submitBooking = async (e) => {
    e.preventDefault()
    const er = validateBooking()
    setBookingErrors(er)
    if (Object.keys(er).length > 0) return

    setBookingLoading(true)
    try {
      const res = await createBooking({
        bookingType: 'equipment',
        equipment: id,
        startDate: dates.startDate,
        endDate: dates.endDate,
      })
      setBookingResult(res.data)
      toast('Booking request sent! Status: Pending', 'success')
    } catch (err) {
      setBookingErrors({
        form: err.response?.data?.message || 'Booking failed. Please try again.',
      })
    } finally {
      setBookingLoading(false)
    }
  }

  /* ---------- States ---------- */
  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-6 w-32 rounded bg-stone-200" />
        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <div className="h-96 rounded-2xl bg-stone-200" />
          <div className="space-y-4">
            <div className="h-8 w-3/4 rounded bg-stone-200" />
            <div className="h-4 w-1/2 rounded bg-stone-200" />
            <div className="h-24 rounded bg-stone-200" />
          </div>
        </div>
      </div>
    )
  }

  if (error || !item) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-red-400" />
        <h1 className="mt-4 text-2xl font-bold text-green-950">Equipment not found</h1>
        <p className="mt-2 text-stone-600">{error || 'This equipment may have been removed.'}</p>
        <Link
          to={`${base}/equipment`}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Equipment
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Back link */}
      <Link
        to={`${base}/equipment`}
        className="inline-flex items-center gap-2 text-sm font-medium text-stone-500 transition-colors hover:text-green-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Equipment
      </Link>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Image */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative h-80 overflow-hidden rounded-3xl bg-gradient-to-br from-green-800 to-green-950 shadow-lg lg:h-full lg:min-h-[420px]"
        >
          {item.image ? (
            <img
              src={item.image}
              alt={item.equipmentName}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Tractor className="h-24 w-24 text-green-400/50" />
            </div>
          )}
          {item.category && (
            <span className="absolute left-4 top-4 rounded-full bg-white/90 px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-green-800 backdrop-blur">
              {item.category}
            </span>
          )}
          {!item.availability && (
            <span className="absolute right-4 top-4 rounded-full bg-red-600 px-4 py-1.5 text-xs font-bold text-white">
              Currently Unavailable
            </span>
          )}
        </motion.div>

        {/* Info */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col"
        >
          <h1 className="text-3xl font-bold text-green-950">{item.equipmentName}</h1>

          <div className="mt-4 flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1.5 text-lg font-bold text-green-800">
              <Tag className="h-5 w-5" /> ₹{item.pricePerDay} <span className="text-sm font-medium text-stone-500">/ day</span>
            </span>
            {item.location && (
              <span className="flex items-center gap-1.5 text-sm text-stone-600">
                <MapPin className="h-4 w-4 text-stone-400" /> {item.location}
              </span>
            )}
            {item.availability && (
              <span className="flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                <CheckCircle2 className="h-3.5 w-3.5" /> Available
              </span>
            )}
          </div>

          {item.description && (
            <p className="mt-6 leading-relaxed text-stone-600">{item.description}</p>
          )}

          {/* Owner info (populated by backend: fullName + phone) */}
          {item.owner && (
            <div className="mt-6 rounded-2xl border border-stone-200 bg-stone-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-stone-400">Owner</p>
              <div className="mt-2 flex items-center gap-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-green-700 text-white">
                  <UserIcon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold text-green-950">{item.owner.fullName || 'Equipment Owner'}</p>
                  {item.owner.phone && (
                    <p className="flex items-center gap-1 text-sm text-stone-500">
                      <Phone className="h-3.5 w-3.5" /> {item.owner.phone}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Listed date */}
          {item.createdAt && (
            <p className="mt-4 flex items-center gap-1.5 text-xs text-stone-400">
              <CalendarDays className="h-3.5 w-3.5" /> Listed {new Date(item.createdAt).toLocaleDateString()}
            </p>
          )}

          {/* Actions */}
          <div className="mt-8 flex flex-wrap gap-3">
            {isLoggedIn && item.availability && !isOwnEquipment && (
              <button
                onClick={openBooking}
                className="rounded-full bg-green-700 px-8 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-green-800"
              >
                Book Equipment
              </button>
            )}
            {isLoggedIn && isOwnEquipment && (
              <Link
                to={`${base}/equipment/${item._id}/edit`}
                className="rounded-full border-2 border-amber-600 px-8 py-3 text-sm font-bold text-amber-700 transition-colors hover:bg-amber-50"
              >
                Edit This Equipment
              </Link>
            )}
            {!isLoggedIn && (
              <Link
                to="/login"
                className="rounded-full bg-green-700 px-8 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-green-800"
              >
                Login to Book
              </Link>
            )}
            {item.availability === false && (
              <span className="rounded-full bg-stone-200 px-6 py-3 text-sm font-semibold text-stone-500">
                Not available for booking
              </span>
            )}
          </div>
        </motion.div>
      </div>

      {/* ---------- Booking modal ---------- */}
      {showBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowBooking(false)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            {bookingResult ? (
              /* Success state */
              <div className="text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-600">
                  <CheckCircle2 className="h-7 w-7" />
                </span>
                <h3 className="mt-4 text-xl font-bold text-green-950">Booking Requested!</h3>
                <p className="mt-2 text-sm text-stone-600">
                  Your booking for <strong>{item.equipmentName}</strong> is now{' '}
                  <strong>Pending</strong>. The owner will review it and you'll get a notification.
                </p>
                <div className="mt-4 rounded-xl bg-stone-50 p-4 text-left text-sm">
                  <p><span className="text-stone-400">Dates:</span> {new Date(bookingResult.startDate).toLocaleDateString()} → {new Date(bookingResult.endDate).toLocaleDateString()}</p>
                  <p className="mt-1"><span className="text-stone-400">Total:</span> ₹{bookingResult.totalPrice}</p>
                  <p className="mt-1"><span className="text-stone-400">Status:</span> {bookingResult.status}</p>
                </div>
                <div className="mt-6 flex gap-3">
                  <button
                    onClick={() => navigate(`${base}/bookings`)}
                    className="flex-1 rounded-xl bg-green-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-800"
                  >
                    View My Bookings
                  </button>
                  <button
                    onClick={() => setShowBooking(false)}
                    className="rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-50"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              /* Booking form */
              <>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-green-950">Book {item.equipmentName}</h3>
                  <button onClick={() => setShowBooking(false)} className="text-stone-400 hover:text-stone-600">
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <form onSubmit={submitBooking} className="mt-5 space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-stone-500">Start date</label>
                      <input
                        type="date"
                        min={todayStr()}
                        value={dates.startDate}
                        onChange={(e) => setDates((d) => ({ ...d, startDate: e.target.value }))}
                        className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-600/20"
                      />
                      {bookingErrors.startDate && <p className="mt-1 text-xs text-red-600">{bookingErrors.startDate}</p>}
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-stone-500">End date</label>
                      <input
                        type="date"
                        min={dates.startDate || todayStr()}
                        value={dates.endDate}
                        onChange={(e) => setDates((d) => ({ ...d, endDate: e.target.value }))}
                        className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-600/20"
                      />
                      {bookingErrors.endDate && <p className="mt-1 text-xs text-red-600">{bookingErrors.endDate}</p>}
                    </div>
                  </div>

                  {/* Price estimate - server computes the real total */}
                  {estimate && (
                    <div className="rounded-xl bg-green-50 p-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-stone-600">{estimate.days} day{estimate.days > 1 ? 's' : ''} × ₹{item.pricePerDay}</span>
                        <span className="font-bold text-green-800">≈ ₹{estimate.total}</span>
                      </div>
                      <p className="mt-1 text-[11px] text-stone-400">Final price is calculated by the server.</p>
                    </div>
                  )}

                  {bookingErrors.form && (
                    <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      {bookingErrors.form}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={bookingLoading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-green-800 disabled:opacity-60"
                  >
                    {bookingLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    {bookingLoading ? 'Sending request...' : 'Confirm Booking'}
                  </button>
                  <p className="text-center text-[11px] text-stone-400">
                    Booking status starts as Pending until the owner accepts it.
                  </p>
                </form>
              </>
            )}
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default EquipmentDetail
