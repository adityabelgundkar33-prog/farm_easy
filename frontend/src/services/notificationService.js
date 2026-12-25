import api from './api'

// Thin wrappers around the backend notification endpoints (/api/notifications).
// All routes require a JWT and are scoped to the logged-in user - the backend
// enforces ownership on every read/update/delete.

// params: { unread: true } returns only unread notifications
export const getNotifications = async ({ unread } = {}) => {
  const res = await api.get('/notifications', {
    params: unread ? { unread: 'true' } : {},
  })
  return res.data // { status, count, data: [...] } sorted newest first
}

export const getUnreadCount = async () => {
  const res = await api.get('/notifications/unread-count')
  return res.data // { status, data: { unreadCount } }
}

// Mark a single notification as read (own notifications only)
export const markNotificationRead = async (id) => {
  const res = await api.put(`/notifications/${id}/read`)
  return res.data
}

// Mark ALL of the user's notifications as read → { updatedCount }
export const markAllNotificationsRead = async () => {
  const res = await api.put('/notifications/read-all')
  return res.data
}

// Delete a single notification (own notifications only)
export const deleteNotification = async (id) => {
  const res = await api.delete(`/notifications/${id}`)
  return res.data
}
