import api from './api'

// Thin wrappers around the backend schemes endpoints (/api/schemes).
// GET list returns only isActive:true schemes and supports server-side
// ?search=, ?category= and ?state= filters. Write routes are admin-only.

export const getSchemes = async ({ search, category, state, all } = {}) => {
  const params = {}
  if (search) params.search = search
  if (category) params.category = category
  if (state) params.state = state
  if (all) params.all = 'true' // admin only - includes inactive schemes
  const res = await api.get('/schemes', { params })
  return res.data // { status, count, data: [...] }
}

export const getSchemeById = async (id) => {
  const res = await api.get(`/schemes/${id}`)
  return res.data
}

// admin only
export const createScheme = async (payload) => {
  const res = await api.post('/schemes', payload)
  return res.data
}

// admin only
export const updateScheme = async (id, payload) => {
  const res = await api.put(`/schemes/${id}`, payload)
  return res.data
}

// admin only
export const deleteScheme = async (id) => {
  const res = await api.delete(`/schemes/${id}`)
  return res.data
}
