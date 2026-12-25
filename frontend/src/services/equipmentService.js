import api from './api'

// Thin wrappers around the backend equipment endpoints.
// Base path: /api/equipment (all routes require a JWT - see backend routes).

// params: { mine: true } returns the caller's own equipment (all statuses);
// default returns only available items across all owners.
export const getEquipment = async (params = {}) => {
  const res = await api.get('/equipment', { params })
  return res.data // { status, count, data: [...] }
}

export const getEquipmentById = async (id) => {
  const res = await api.get(`/equipment/${id}`)
  return res.data // { status, data: {...} }
}

export const createEquipment = async (payload) => {
  const res = await api.post('/equipment', payload)
  return res.data
}

export const updateEquipment = async (id, payload) => {
  const res = await api.put(`/equipment/${id}`, payload)
  return res.data
}

export const deleteEquipment = async (id) => {
  const res = await api.delete(`/equipment/${id}`)
  return res.data
}
