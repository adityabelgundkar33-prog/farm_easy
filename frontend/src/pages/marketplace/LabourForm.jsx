import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Save, Loader2, AlertCircle, UserRound } from 'lucide-react'
import {
  getLabourById, createLabour, updateLabour,
} from '../../services/labourService'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { inputClass, labelClass, errorClass } from '../../components/auth/formStyles'

const EMPTY = {
  fullName: '',
  skills: '',
  experienceYears: '',
  dailyWage: '',
  location: '',
  phone: '',
  image: '',
  availability: true,
}

// Shared create/edit form for a labourer's single profile.
// Backend: POST /api/labour (labourer role, one profile per user - 409 if exists)
//          PUT /api/labour/:id (owner only)
function LabourForm() {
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
    getLabourById(id)
      .then((res) => {
        if (cancelled) return
        const l = res.data
        setForm({
          fullName: l.fullName || '',
          skills: l.skills || '',
          experienceYears: l.experienceYears ?? '',
          dailyWage: l.dailyWage ?? '',
          location: l.location || '',
          phone: l.phone || '',
          image: l.image || '',
          availability: l.availability ?? true,
        })
      })
      .catch(() => !cancelled && setNotFound(true))
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [id, isEdit])

  useEffect(() => {
    if (user?.role !== 'labourer') {
      navigate(`${base}/labour`, { replace: true })
    }
  }, [user, navigate, base])

  const update = (e) => {
    const { name, value, type, checked } = e.target
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }))
    setErrors((er) => ({ ...er, [name]: '' }))
  }

  const validate = () => {
    const er = {}
    if (!form.fullName.trim()) er.fullName = 'Full name is required'
    const wage = Number(form.dailyWage)
    if (form.dailyWage === '' || isNaN(wage)) er.dailyWage = 'Enter a valid daily wage'
    else if (wage < 0) er.dailyWage = 'Wage cannot be negative'
    if (!form.location.trim()) er.location = 'Location is required'
    const exp = form.experienceYears
    if (exp !== '' && (isNaN(Number(exp)) || Number(exp) < 0))
      er.experienceYears = 'Enter a valid number of years'
    if (form.phone && !/^[0-9+\-\s]{7,15}$/.test(form.phone.trim()))
      er.phone = 'Enter a valid phone number'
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
      fullName: form.fullName.trim(),
      skills: form.skills.trim(),
      experienceYears: form.experienceYears === '' ? 0 : Number(form.experienceYears),
      dailyWage: Number(form.dailyWage),
      location: form.location.trim(),
      phone: form.phone.trim(),
      image: form.image.trim(),
      ...(isEdit ? { availability: form.availability } : {}),
    }
    try {
      if (isEdit) {
        await updateLabour(id, payload)
        toast('Labour profile updated', 'success')
      } else {
        const res = await createLabour(payload)
        localStorage.setItem('labourProfileId', res.data._id)
        toast('Labour profile created successfully', 'success')
      }
      navigate(`${base}/labour-profile`)
    } catch (err) {
      const msg = err.response?.data?.message || 'Something went wrong. Please try again.'
      // 409 = profile already exists - point user to edit instead
      if (err.response?.status === 409 && !isEdit) {
        setApiError(`${msg}. You can edit it from your labour profile page.`)
      } else {
        setApiError(msg)
      }
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl animate-pulse space-y-4">
        <div className="h-8 w-64 rounded bg-stone-200" />
        <div className="h-96 rounded-2xl bg-stone-200" />
      </div>
    )
  }

  if (notFound) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-red-400" />
        <h1 className="mt-4 text-2xl font-bold text-green-950">Profile not found</h1>
        <Link to={`${base}/labour-profile`} className="mt-6 inline-block rounded-full bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800">
          Back to My Profile
        </Link>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-2xl"
    >
      <Link
        to={isEdit ? `${base}/labour-profile` : `${base}/labour`}
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-stone-500 hover:text-green-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </Link>

      <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
            <UserRound className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-green-950">
              {isEdit ? 'Edit Labour Profile' : 'Create Labour Profile'}
            </h1>
            <p className="text-sm text-stone-500">
              {isEdit
                ? 'Update your skills, wage and availability.'
                : 'Register as a labourer so farmers can find and book you.'}
            </p>
          </div>
        </div>

        <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
          {/* Full name */}
          <div>
            <label htmlFor="fullName" className={labelClass}>
              Full name <span className="text-red-500">*</span>
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              placeholder="e.g. Ramesh Jadhav"
              value={form.fullName}
              onChange={update}
              className={inputClass}
            />
            {errors.fullName && <p className={errorClass}>{errors.fullName}</p>}
          </div>

          {/* Skills */}
          <div>
            <label htmlFor="skills" className={labelClass}>
              Skills <span className="font-normal text-stone-400">(comma separated)</span>
            </label>
            <input
              id="skills"
              name="skills"
              type="text"
              placeholder="e.g. sowing, harvesting, irrigation"
              value={form.skills}
              onChange={update}
              className={inputClass}
            />
            <p className="mt-1 text-xs text-stone-400">Separate multiple skills with commas.</p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {/* Experience */}
            <div>
              <label htmlFor="experienceYears" className={labelClass}>
                Experience (years)
              </label>
              <input
                id="experienceYears"
                name="experienceYears"
                type="number"
                min="0"
                step="0.5"
                placeholder="e.g. 5"
                value={form.experienceYears}
                onChange={update}
                className={inputClass}
              />
              {errors.experienceYears && <p className={errorClass}>{errors.experienceYears}</p>}
            </div>

            {/* Daily wage */}
            <div>
              <label htmlFor="dailyWage" className={labelClass}>
                Daily wage (₹) <span className="text-red-500">*</span>
              </label>
              <input
                id="dailyWage"
                name="dailyWage"
                type="number"
                min="0"
                step="0.01"
                placeholder="e.g. 500"
                value={form.dailyWage}
                onChange={update}
                className={inputClass}
              />
              {errors.dailyWage && <p className={errorClass}>{errors.dailyWage}</p>}
            </div>
          </div>

          {/* Location */}
          <div>
            <label htmlFor="location" className={labelClass}>
              Location <span className="text-red-500">*</span>
            </label>
            <input
              id="location"
              name="location"
              type="text"
              placeholder="e.g. Nashik, Maharashtra"
              value={form.location}
              onChange={update}
              className={inputClass}
            />
            {errors.location && <p className={errorClass}>{errors.location}</p>}
          </div>

          {/* Phone */}
          <div>
            <label htmlFor="phone" className={labelClass}>
              Phone <span className="font-normal text-stone-400">(optional)</span>
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              placeholder="98765 43210"
              value={form.phone}
              onChange={update}
              className={inputClass}
            />
            {errors.phone && <p className={errorClass}>{errors.phone}</p>}
          </div>

          {/* Image URL */}
          <div>
            <label htmlFor="image" className={labelClass}>
              Photo URL <span className="font-normal text-stone-400">(optional)</span>
            </label>
            <input
              id="image"
              name="image"
              type="url"
              placeholder="https://example.com/photo.jpg"
              value={form.image}
              onChange={update}
              className={inputClass}
            />
            {errors.image && <p className={errorClass}>{errors.image}</p>}
            <p className="mt-1 text-xs text-stone-400">
              Paste a direct image link. File upload will be added when the backend supports it.
            </p>
            {form.image && !errors.image && (
              <img
                src={form.image}
                alt="Preview"
                className="mt-3 h-32 w-full rounded-xl border border-stone-200 object-cover"
                onError={(e) => { e.target.style.display = 'none' }}
              />
            )}
          </div>

          {/* Availability toggle (edit only) */}
          {isEdit && (
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-stone-200 bg-stone-50 p-4">
              <div>
                <p className="text-sm font-semibold text-stone-700">Available for work</p>
                <p className="text-xs text-stone-400">Uncheck to hide your profile from farmers</p>
              </div>
              <input
                type="checkbox"
                name="availability"
                checked={form.availability}
                onChange={update}
                className="h-5 w-5 accent-green-700"
              />
            </label>
          )}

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
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Profile'}
            </button>
            <Link
              to={isEdit ? `${base}/labour-profile` : `${base}/labour`}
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

export default LabourForm
