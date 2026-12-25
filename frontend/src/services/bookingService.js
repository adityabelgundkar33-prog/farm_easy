import api from './api'

// Thin wrappers around the backend booking endpoints (/api/bookings).
// totalPrice is computed on the server from the item's daily rate -
// the client only sends bookingType, item id and dates.

export const createBooking = async ({ bookingType, equipment, labour, startDate, endDate }) => {
  const res = await api.post('/bookings', { bookingType, equipment, labour, startDate, endDate })
  return res.data
}

// params: { role: 'booker'|'owner'|'all', type: 'equipment'|'labour', status }
// Server-side filters supported by GET /api/bookings.
export const getMyBookings = async (params = {}) => {
  const res = await api.get('/bookings', { params })
  return res.data // { status, count, data: [...] } - includes bookings made AND received
}

export const getBookingById = async (id) => {
  const res = await api.get(`/bookings/${id}`)
  return res.data
}

// Item owner only: Accepted | Rejected | Completed
export const updateBookingStatus = async (id, status) => {
  const res = await api.put(`/bookings/${id}/status`, { status })
  return res.data
}

// Booker only: cancels a Pending/Accepted booking.
// reason is optional (max 500 chars) - stored as cancellationReason.
export const cancelBooking = async (id, reason) => {
  const res = await api.put(`/bookings/${id}/cancel`, reason ? { reason } : {})
  return res.data
}
