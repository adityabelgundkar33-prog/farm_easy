import api from './api'

// Information Hub endpoints (/api/information) - all require JWT.
// Farmers automatically receive only isPublished:true articles;
// admins see everything and can use ?published=, ?search=, ?category=.
// Write routes (POST/PUT/DELETE) are admin-only.

export const getArticles = async ({ search, category, published } = {}) => {
  const params = {}
  if (search) params.search = search
  if (category) params.category = category
  if (published !== undefined) params.published = published
  const res = await api.get('/information', { params })
  return res.data // { status, count, data: [...] } - author populated with fullName
}

export const getArticleById = async (id) => {
  const res = await api.get(`/information/${id}`)
  return res.data
}

// admin only - author is set automatically to the logged-in admin
export const createArticle = async (payload) => {
  const res = await api.post('/information', payload)
  return res.data
}

// admin only
export const updateArticle = async (id, payload) => {
  const res = await api.put(`/information/${id}`, payload)
  return res.data
}

// admin only
export const deleteArticle = async (id) => {
  const res = await api.delete(`/information/${id}`)
  return res.data
}
