import api from './api'

// Thin wrappers around the backend labour endpoints (/api/labour).
// All routes require a JWT. GET list returns only availability:true items.
// params: { location } server-side filter; { mine: true } returns the
// caller's own profile even when availability is false.

export const getLabour = async ({ location, mine } = {}) => {
  const params = {}
  if (location) params.location = location
  if (mine) params.mine = true
  const res = await api.get('/labour', { params })
  return res.data // { status, count, data: [...] }
}

export const getLabourById = async (id) => {
  const res = await api.get(`/labour/${id}`)
  return res.data // { status, data: {...} }
}

// labourer role only - creates the user's single labour profile (409 if exists)
export const createLabour = async (payload) => {
  const res = await api.post('/labour', payload)
  return res.data
}

// owner only
export const updateLabour = async (id, payload) => {
  const res = await api.put(`/labour/${id}`, payload)
  return res.data
}

// owner only
export const deleteLabour = async (id) => {
  const res = await api.delete(`/labour/${id}`)
  return res.data
}
