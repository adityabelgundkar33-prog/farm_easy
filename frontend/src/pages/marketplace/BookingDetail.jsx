import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft, CalendarCheck, AlertCircle, Loader2, Check, X,
  Tractor, Users, Ban, User as UserIcon, Phone, Mail,
} from 'lucide-react'
import {
  getBookingById, updateBookingStatus, cancelBooking,
} from '../../services/bookingService'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'

const STATUS_STYLES = {
  Pending: 'bg-amber-100 text-amber-700',
  Accepted: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-red-700',
  Completed: 'bg-blue-100 text-blue-700',
  Cancelled: 'bg-stone-200 text-stone-500',
}

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'
const fmtDateTime = (d) =>
  d ? new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '—'

function BookingDetail() {
  const { role, id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { toast } = useToast()
  const base = `/dashboard/${role}`

  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionLoading, setActionLoading] = useState(false)
  const [showCancel, setShowCancel] = useState(false)
  const [cancelReason, setCancelReason] = useState('')

  const load = () => {
    setLoading(true)
    getBookingById(id)
      .then((res) => setBooking(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load booking'))
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  const act = async (fn, successMsg, redirect) => {
    setActionLoading(true)
    try {
      await fn(id)
      toast(successMsg, 'success')
      if (redirect) navigate(redirect)
      else load()
    } catch (err) {
      toast(err.response?.data?.message || 'Action failed', 'error')
    } finally {
      setActionLoading(false)
      setShowCancel(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl animate-pulse space-y-4">
        <div className="h-6 w-40 rounded bg-stone-200" />
        <div className="h-64 rounded-2xl bg-stone-200" />
      </div>
    )
  }

  if (error || !booking) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-red-400" />
        <h1 className="mt-4 text-2xl font-bold text-green-950">Booking not found</h1>
        <p className="mt-2 text-stone-600">{error || 'This booking may have been removed or you are not authorized to view it.'}</p>
        <Link
          to={`${base}/bookings`}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Bookings
        </Link>
      </div>
    )
  }

  const isEquipment = booking.bookingType === 'equipment'
  const item = isEquipment ? booking.equipment : booking.labour
  // owner is now populated by the backend ({_id, fullName, phone}) or a raw id
  const ownerRef = item?.owner
  const itemOwnerId = ownerRef?._id || ownerRef
  const isOwner = itemOwnerId && itemOwnerId.toString() === user?._id
  const isBooker = booking.farmer?._id === user?._id || booking.farmer === user?._id
  const itemName = isEquipment ? item?.equipmentName : item?.fullName

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        to={`${base}/bookings`}
        className="inline-flex items-center gap-2 text-sm font-medium text-stone-500 hover:text-green-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Bookings
      </Link>

      {/* Header card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className={`flex h-14 w-14 items-center justify-center rounded-2xl ${isEquipment ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
              {isEquipment ? <Tractor className="h-7 w-7" /> : <Users className="h-7 w-7" />}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-green-950">{itemName || 'Booking'}</h1>
                <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-stone-500">
                  {booking.bookingType}
                </span>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS_STYLES[booking.status]}`}>
                  {booking.status}
                </span>
              </div>
              <p className="mt-1 text-sm text-stone-500">
                Booking #{booking._id.slice(-8)} · created {fmtDateTime(booking.createdAt)}
              </p>
            </div>
          </div>
        </div>

        {/* Dates + price */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-stone-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-400">Start date</p>
            <p className="mt-1 font-bold text-green-950">{fmtDate(booking.startDate)}</p>
          </div>
          <div className="rounded-xl bg-stone-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-400">End date</p>
            <p className="mt-1 font-bold text-green-950">{fmtDate(booking.endDate)}</p>
          </div>
          <div className="rounded-xl bg-green-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-green-600">Total price</p>
            <p className="mt-1 text-xl font-bold text-green-800">₹{booking.totalPrice}</p>
          </div>
        </div>

        {/* Item details */}
        {item && (
          <div className="mt-6 rounded-xl border border-stone-200 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-stone-400">
              {isEquipment ? 'Equipment details' : 'Labour details'}
            </p>
            <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
              <p><span className="text-stone-400">Name:</span> <strong>{itemName}</strong></p>
              <p>
                <span className="text-stone-400">Rate:</span>{' '}
                <strong>₹{isEquipment ? item.pricePerDay : item.dailyWage}/day</strong>
              </p>
              {item.location && <p><span className="text-stone-400">Location:</span> {item.location}</p>}
              {item.category && <p><span className="text-stone-400">Category:</span> {item.category}</p>}
              {!isEquipment && item.skills && (
                <p className="sm:col-span-2"><span className="text-stone-400">Skills:</span> {item.skills}</p>
              )}
              {!isEquipment && item.experienceYears !== undefined && (
                <p><span className="text-stone-400">Experience:</span> {item.experienceYears} yrs</p>
              )}
              {!isEquipment && item.phone && (
                <p><span className="text-stone-400">Phone:</span> {item.phone}</p>
              )}
            </div>
          </div>
        )}

        {/* Item owner info (populated by backend: fullName, phone) */}
        {item?.owner && typeof item.owner === 'object' && item.owner.fullName && (
          <div className="mt-4 rounded-xl border border-stone-200 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-stone-400">
              {isEquipment ? 'Equipment owner' : 'Labour owner'}
            </p>
            <div className="mt-3 flex items-center gap-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-700 text-white">
                <UserIcon className="h-5 w-5" />
              </span>
              <div className="grid gap-1 text-sm sm:grid-cols-2">
                <p><strong>{item.owner.fullName}</strong></p>
                {item.owner.phone && (
                  <p className="flex items-center gap-1 text-stone-500"><Phone className="h-3.5 w-3.5" />{item.owner.phone}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Cancellation reason (if the booker provided one) */}
        {booking.status === 'Cancelled' && booking.cancellationReason && (
          <div className="mt-4 rounded-xl border border-stone-200 bg-stone-50 p-4 text-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-stone-400">Cancellation reason</p>
            <p className="mt-1 text-stone-600">{booking.cancellationReason}</p>
          </div>
        )}

        {/* Booker info (populated by backend: fullName, email, phone) */}
        {booking.farmer && (
          <div className="mt-4 rounded-xl border border-stone-200 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-stone-400">Booked by</p>
            <div className="mt-3 flex items-center gap-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-green-700 text-white">
                <UserIcon className="h-5 w-5" />
              </span>
              <div className="grid gap-1 text-sm sm:grid-cols-3">
                <p><strong>{booking.farmer.fullName || 'User'}</strong></p>
                {booking.farmer.email && (
                  <p className="flex items-center gap-1 text-stone-500"><Mail className="h-3.5 w-3.5" />{booking.farmer.email}</p>
                )}
                {booking.farmer.phone && (
                  <p className="flex items-center gap-1 text-stone-500"><Phone className="h-3.5 w-3.5" />{booking.farmer.phone}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="mt-6 flex flex-wrap gap-3">
          {isOwner && booking.status === 'Pending' && (
            <>
              <button
                onClick={() => act(() => updateBookingStatus(id, 'Accepted'), 'Booking accepted')}
                disabled={actionLoading}
                className="flex items-center gap-2 rounded-xl bg-green-700 px-6 py-3 text-sm font-bold text-white hover:bg-green-800 disabled:opacity-60"
              >
                {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                Accept Booking
              </button>
              <button
                onClick={() => act(() => updateBookingStatus(id, 'Rejected'), 'Booking rejected')}
                disabled={actionLoading}
                className="flex items-center gap-2 rounded-xl border border-red-300 px-6 py-3 text-sm font-bold text-red-600 hover:bg-red-50 disabled:opacity-60"
              >
                <X className="h-4 w-4" /> Reject Booking
              </button>
            </>
          )}
          {isOwner && booking.status === 'Accepted' && (
            <button
              onClick={() => act(() => updateBookingStatus(id, 'Completed'), 'Booking completed')}
              disabled={actionLoading}
              className="flex items-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-60"
            >
              {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              Mark as Completed
            </button>
          )}
          {isBooker && ['Pending', 'Accepted'].includes(booking.status) && (
            <button
              onClick={() => { setCancelReason(''); setShowCancel(true) }}
              disabled={actionLoading}
              className="flex items-center gap-2 rounded-xl border border-stone-300 px-6 py-3 text-sm font-bold text-stone-600 hover:bg-stone-50 disabled:opacity-60"
            >
              <Ban className="h-4 w-4" /> Cancel Booking
            </button>
          )}
        </div>

        {/* Status timeline note */}
        <div className="mt-6 flex items-start gap-3 rounded-xl bg-stone-50 p-4 text-sm text-stone-500">
          <CalendarCheck className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
          <p>
            Status flow: <strong>Pending</strong> → owner accepts or rejects →{' '}
            <strong>Accepted</strong> → marked <strong>Completed</strong> when the work is done.
            The booker can cancel while Pending or Accepted.
          </p>
        </div>
      </motion.div>

      {/* Cancel confirmation modal */}
      {showCancel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowCancel(false)}>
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
              Cancel your booking for <strong>{itemName}</strong>? This cannot be undone.
            </p>
            <div className="mt-4 text-left">
              <label htmlFor="detail-cancel-reason" className="mb-1 block text-xs font-semibold text-stone-500">
                Reason <span className="font-normal text-stone-400">(optional)</span>
              </label>
              <textarea
                id="detail-cancel-reason"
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
                onClick={() => setShowCancel(false)}
                className="flex-1 rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-50"
              >
                Keep Booking
              </button>
              <button
                onClick={() => {
                  const reason = cancelReason.trim()
                  act((bid) => cancelBooking(bid, reason || undefined), 'Booking cancelled', `${base}/bookings`)
                }}
                disabled={actionLoading}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {actionLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                Yes, Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default BookingDetail
