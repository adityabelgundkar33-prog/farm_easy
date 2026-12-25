import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Save, Loader2, AlertCircle, Landmark } from 'lucide-react'
import {
  getSchemeById, createScheme, updateScheme,
} from '../../services/schemeService'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { inputClass, labelClass, errorClass } from '../../components/auth/formStyles'

const EMPTY = {
  schemeName: '',
  description: '',
  category: '',
  eligibility: '',
  benefits: '',
  requiredDocuments: '', // comma-separated in UI → array in API
  applicationProcess: '',
  officialWebsite: '',
  state: '',
  isActive: true,
}

// Admin-only scheme create/edit form. Fields match the backend model exactly.
function SchemeForm() {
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
    getSchemeById(id)
      .then((res) => {
        if (cancelled) return
        const s = res.data
        setForm({
          schemeName: s.schemeName || '',
          description: s.description || '',
          category: s.category || '',
          eligibility: s.eligibility || '',
          benefits: s.benefits || '',
          requiredDocuments: Array.isArray(s.requiredDocuments) ? s.requiredDocuments.join(', ') : '',
          applicationProcess: s.applicationProcess || '',
          officialWebsite: s.officialWebsite || '',
          state: s.state || '',
          isActive: s.isActive ?? true,
        })
      })
      .catch(() => !cancelled && setNotFound(true))
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [id, isEdit])

  // Only admins may manage schemes (backend also enforces authorize("admin"))
  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate(`${base}/schemes`, { replace: true })
    }
  }, [user, navigate, base])

  const update = (e) => {
    const { name, value, type, checked } = e.target
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }))
    setErrors((er) => ({ ...er, [name]: '' }))
  }

  const validate = () => {
    const er = {}
    if (!form.schemeName.trim()) er.schemeName = 'Scheme name is required'
    if (form.officialWebsite.trim()) {
      try {
        new URL(form.officialWebsite.trim())
      } catch {
        er.officialWebsite = 'Enter a valid URL (e.g. https://...)'
      }
    }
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
      schemeName: form.schemeName.trim(),
      description: form.description.trim(),
      category: form.category.trim(),
      eligibility: form.eligibility.trim(),
      benefits: form.benefits.trim(),
      requiredDocuments: form.requiredDocuments
        .split(',')
        .map((d) => d.trim())
        .filter(Boolean),
      applicationProcess: form.applicationProcess.trim(),
      officialWebsite: form.officialWebsite.trim(),
      state: form.state.trim(),
      isActive: form.isActive,
    }
    try {
      if (isEdit) {
        await updateScheme(id, payload)
        toast('Scheme updated successfully', 'success')
      } else {
        await createScheme(payload)
        toast('Scheme created - farmers have been notified', 'success')
      }
      navigate(`${base}/schemes`)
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
        <div className="h-[500px] rounded-2xl bg-stone-200" />
      </div>
    )
  }

  if (notFound) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-red-400" />
        <h1 className="mt-4 text-2xl font-bold text-green-950">Scheme not found</h1>
        <Link to={`${base}/schemes`} className="mt-6 inline-block rounded-full bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800">
          Back to Schemes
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
        to={`${base}/schemes`}
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-stone-500 hover:text-green-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Schemes
      </Link>

      <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-100 text-purple-700">
            <Landmark className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-green-950">
              {isEdit ? 'Edit Scheme' : 'Add Government Scheme'}
            </h1>
            <p className="text-sm text-stone-500">
              {isEdit ? 'Update the scheme details.' : 'Publish a new scheme - farmers will be notified automatically.'}
            </p>
          </div>
        </div>

        <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
          {/* Scheme name */}
          <div>
            <label htmlFor="schemeName" className={labelClass}>
              Scheme name <span className="text-red-500">*</span>
            </label>
            <input
              id="schemeName"
              name="schemeName"
              type="text"
              placeholder="e.g. PM-KISAN Samman Nidhi"
              value={form.schemeName}
              onChange={update}
              className={inputClass}
            />
            {errors.schemeName && <p className={errorClass}>{errors.schemeName}</p>}
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className={labelClass}>
              Description <span className="font-normal text-stone-400">(optional)</span>
            </label>
            <textarea
              id="description"
              name="description"
              rows="3"
              placeholder="Brief overview of the scheme..."
              value={form.description}
              onChange={update}
              className={`${inputClass} resize-none`}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {/* Category */}
            <div>
              <label htmlFor="category" className={labelClass}>
                Category <span className="font-normal text-stone-400">(optional)</span>
              </label>
              <input
                id="category"
                name="category"
                type="text"
                placeholder="e.g. Subsidy, Insurance, Credit"
                value={form.category}
                onChange={update}
                className={inputClass}
              />
            </div>

            {/* State */}
            <div>
              <label htmlFor="state" className={labelClass}>
                State <span className="font-normal text-stone-400">(optional)</span>
              </label>
              <input
                id="state"
                name="state"
                type="text"
                placeholder="e.g. Maharashtra, All India"
                value={form.state}
                onChange={update}
                className={inputClass}
              />
            </div>
          </div>

          {/* Eligibility */}
          <div>
            <label htmlFor="eligibility" className={labelClass}>
              Eligibility criteria <span className="font-normal text-stone-400">(optional)</span>
            </label>
            <textarea
              id="eligibility"
              name="eligibility"
              rows="2"
              placeholder="Who can apply for this scheme..."
              value={form.eligibility}
              onChange={update}
              className={`${inputClass} resize-none`}
            />
          </div>

          {/* Benefits */}
          <div>
            <label htmlFor="benefits" className={labelClass}>
              Benefits <span className="font-normal text-stone-400">(optional)</span>
            </label>
            <textarea
              id="benefits"
              name="benefits"
              rows="2"
              placeholder="What farmers get from this scheme..."
              value={form.benefits}
              onChange={update}
              className={`${inputClass} resize-none`}
            />
          </div>

          {/* Required documents */}
          <div>
            <label htmlFor="requiredDocuments" className={labelClass}>
              Required documents <span className="font-normal text-stone-400">(comma separated)</span>
            </label>
            <input
              id="requiredDocuments"
              name="requiredDocuments"
              type="text"
              placeholder="e.g. Aadhaar Card, Land Records, Bank Passbook"
              value={form.requiredDocuments}
              onChange={update}
              className={inputClass}
            />
          </div>

          {/* Application process */}
          <div>
            <label htmlFor="applicationProcess" className={labelClass}>
              Application process <span className="font-normal text-stone-400">(optional)</span>
            </label>
            <textarea
              id="applicationProcess"
              name="applicationProcess"
              rows="3"
              placeholder="Step-by-step how to apply..."
              value={form.applicationProcess}
              onChange={update}
              className={`${inputClass} resize-none`}
            />
          </div>

          {/* Official website */}
          <div>
            <label htmlFor="officialWebsite" className={labelClass}>
              Official website <span className="font-normal text-stone-400">(optional)</span>
            </label>
            <input
              id="officialWebsite"
              name="officialWebsite"
              type="url"
              placeholder="https://..."
              value={form.officialWebsite}
              onChange={update}
              className={inputClass}
            />
            {errors.officialWebsite && <p className={errorClass}>{errors.officialWebsite}</p>}
          </div>

          {/* Active toggle */}
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-stone-200 bg-stone-50 p-4">
            <div>
              <p className="text-sm font-semibold text-stone-700">Active</p>
              <p className="text-xs text-stone-400">
                Inactive schemes are hidden from farmers. Note: the backend list only returns active schemes.
              </p>
            </div>
            <input
              type="checkbox"
              name="isActive"
              checked={form.isActive}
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
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Publish Scheme'}
            </button>
            <Link
              to={`${base}/schemes`}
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

export default SchemeForm
