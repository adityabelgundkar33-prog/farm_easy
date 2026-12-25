import api from './api'

// Thin wrappers around the backend plant disease detection endpoints
// (/api/disease-detection). All routes require a JWT.
//
// IMPORTANT: there is NO Multer/upload endpoint - the backend accepts the
// image as a base64 data URL (data:image/jpeg;base64,...) or an https URL
// inside a normal JSON body. Allowed types: jpeg/png/webp/gif (~5 MB max).
// Note: gif passes validation but the Gemini AI backend rejects it, so the
// report will be saved with status "Failed".

// payload: { cropName*, plantPart?, image* (dataURL or URL), farmerDescription? }
export const submitDetection = async (payload) => {
  const res = await api.post('/disease-detection', payload)
  return res.data // { status, message, data: report }
}

// params: { status: 'Pending'|'Completed'|'Failed'|'NeedsExpertReview' }
export const getMyReports = async ({ status } = {}) => {
  const res = await api.get('/disease-detection', {
    params: status ? { status } : {},
  })
  return res.data // { status, count, data: [...] } - own reports only
}

export const getReportById = async (id) => {
  const res = await api.get(`/disease-detection/${id}`)
  return res.data
}

export const deleteReport = async (id) => {
  const res = await api.delete(`/disease-detection/${id}`)
  return res.data
}

// Farmer: request expert review → status becomes NeedsExpertReview (once only)
export const requestExpertReview = async (id) => {
  const res = await api.put(`/disease-detection/${id}/request-review`)
  return res.data
}

// Admin only: submit expert notes → status becomes Completed
// body: { expertNotes } (required, non-empty)
export const addExpertReview = async (id, expertNotes) => {
  const res = await api.put(`/disease-detection/${id}/review`, { expertNotes })
  return res.data
}
