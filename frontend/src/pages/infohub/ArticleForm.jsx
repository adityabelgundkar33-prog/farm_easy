import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Save, Loader2, AlertCircle, BookOpen } from 'lucide-react'
import {
  getArticleById, createArticle, updateArticle,
} from '../../services/informationService'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { inputClass, labelClass, errorClass } from '../../components/auth/formStyles'

const EMPTY = {
  title: '',
  description: '',
  content: '',
  category: '',
  image: '',
  tags: '', // comma-separated → array in API
  isPublished: false,
}

// Admin-only article create/edit form. Fields match the backend model.
function ArticleForm() {
  const { role, id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { toast } = useToast()
  const base = `/dashboard/${role}`
  const isEdit = Boolean(id)

  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!isEdit) return
    let cancelled = false
    getArticleById(id)
      .then((res) => {
        if (cancelled) return
        const a = res.data
        setForm({
          title: a.title || '',
          description: a.description || '',
          content: a.content || '',
          category: a.category || '',
          image: a.image || '',
          tags: Array.isArray(a.tags) ? a.tags.join(', ') : '',
          isPublished: a.isPublished ?? false,
        })
      })
      .catch(() => !cancelled && setNotFound(true))
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [id, isEdit])

  // Only admins may manage articles (backend also enforces authorize("admin"))
  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate(`${base}/information`, { replace: true })
    }
  }, [user, navigate, base])

  const update = (e) => {
    const { name, value, type, checked } = e.target
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }))
    setErrors((er) => ({ ...er, [name]: '' }))
  }

  const validate = () => {
    const er = {}
    if (!form.title.trim()) er.title = 'Title is required'
    if (!form.description.trim()) er.description = 'Description is required'
    if (!form.content.trim()) er.content = 'Content is required'
    if (!form.category.trim()) er.category = 'Category is required'
    if (form.image && !/^https?:\/\//.test(form.image.trim()) && !form.image.startsWith('data:image/'))
      er.image = 'Enter a valid image URL (http/https)'
    return er
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    const er = validate()
    setErrors(er)
    if (Object.keys(er).length > 0) return

    setSaving(true)
    setApiError('')
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      content: form.content.trim(),
      category: form.category.trim(),
      image: form.image.trim(),
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      isPublished: form.isPublished,
    }
    try {
      if (isEdit) {
        await updateArticle(id, payload)
        toast('Article updated', 'success')
      } else {
        await createArticle(payload)
        toast(form.isPublished ? 'Article published' : 'Article saved as draft', 'success')
      }
      navigate(`${base}/information`)
    } catch (err) {
      setApiError(err.response?.data?.message || 'Something went wrong. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl animate-pulse space-y-4">
        <div className="h-8 w-64 rounded bg-stone-200" />
        <div className="h-[600px] rounded-2xl bg-stone-200" />
      </div>
    )
  }

  if (notFound) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-red-400" />
        <h1 className="mt-4 text-2xl font-bold text-green-950">Article not found</h1>
        <Link to={`${base}/information`} className="mt-6 inline-block rounded-full bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800">
          Back to Articles
        </Link>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-3xl"
    >
      <Link
        to={`${base}/information`}
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-stone-500 hover:text-green-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Articles
      </Link>

      <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-100 text-green-700">
            <BookOpen className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-green-950">
              {isEdit ? 'Edit Article' : 'Write New Article'}
            </h1>
            <p className="text-sm text-stone-500">
              {isEdit ? 'Update the article content.' : 'Create a guide for the Information Hub.'}
            </p>
          </div>
        </div>

        <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
          {/* Title */}
          <div>
            <label htmlFor="title" className={labelClass}>
              Title <span className="text-red-500">*</span>
            </label>
            <input
              id="title"
              name="title"
              type="text"
              placeholder="e.g. How to Prepare Soil for Rabi Crops"
              value={form.title}
              onChange={update}
              className={inputClass}
            />
            {errors.title && <p className={errorClass}>{errors.title}</p>}
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className={labelClass}>
              Short description <span className="text-red-500">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              rows="2"
              placeholder="One-two sentence summary shown on the article card..."
              value={form.description}
              onChange={update}
              className={`${inputClass} resize-none`}
            />
            {errors.description && <p className={errorClass}>{errors.description}</p>}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {/* Category */}
            <div>
              <label htmlFor="category" className={labelClass}>
                Category <span className="text-red-500">*</span>
              </label>
              <input
                id="category"
                name="category"
                type="text"
                placeholder="e.g. Crop Care, Soil Health, Equipment"
                value={form.category}
                onChange={update}
                className={inputClass}
              />
              {errors.category && <p className={errorClass}>{errors.category}</p>}
            </div>

            {/* Image URL */}
            <div>
              <label htmlFor="image" className={labelClass}>
                Cover image URL <span className="font-normal text-stone-400">(optional)</span>
              </label>
              <input
                id="image"
                name="image"
                type="url"
                placeholder="https://example.com/image.jpg"
                value={form.image}
                onChange={update}
                className={inputClass}
              />
              {errors.image && <p className={errorClass}>{errors.image}</p>}
            </div>
          </div>

          {/* Tags */}
          <div>
            <label htmlFor="tags" className={labelClass}>
              Tags <span className="font-normal text-stone-400">(comma separated, optional)</span>
            </label>
            <input
              id="tags"
              name="tags"
              type="text"
              placeholder="e.g. rabi, wheat, soil preparation"
              value={form.tags}
              onChange={update}
              className={inputClass}
            />
          </div>

          {/* Content */}
          <div>
            <label htmlFor="content" className={labelClass}>
              Full content <span className="text-red-500">*</span>
            </label>
            <textarea
              id="content"
              name="content"
              rows="10"
              placeholder="Write the full article here..."
              value={form.content}
              onChange={update}
              className={`${inputClass} resize-y font-mono text-sm leading-relaxed`}
            />
            {errors.content && <p className={errorClass}>{errors.content}</p>}
          </div>

          {/* Published toggle */}
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-stone-200 bg-stone-50 p-4">
            <div>
              <p className="text-sm font-semibold text-stone-700">Publish article</p>
              <p className="text-xs text-stone-400">
                Published articles are visible to all farmers. Uncheck to save as draft.
              </p>
            </div>
            <input
              type="checkbox"
              name="isPublished"
              checked={form.isPublished}
              onChange={update}
              className="h-5 w-5 accent-green-700"
            />
          </label>

          {apiError && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {apiError}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-3.5 text-sm font-bold text-white transition-colors hover:bg-green-800 disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : form.isPublished ? 'Publish Article' : 'Save Draft'}
            </button>
            <Link
              to={`${base}/information`}
              className="rounded-xl border border-stone-300 px-6 py-3.5 text-sm font-semibold text-stone-600 transition-colors hover:bg-stone-50"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </motion.div>
  )
}

export default ArticleForm
