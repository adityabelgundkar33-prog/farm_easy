import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Save, Loader2, AlertCircle, Tractor } from 'lucide-react'
import {
  getEquipmentById, createEquipment, updateEquipment,
} from '../../services/equipmentService'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { inputClass, labelClass, errorClass } from '../../components/auth/formStyles'

const EMPTY = {
  equipmentName: '',
  description: '',
  category: '',
  pricePerDay: '',
  location: '',
  image: '',
  availability: true,
}

// Shared add/edit form. Only equipment_owner can create (backend enforces).
// `image` is a URL string - the backend has no upload endpoint yet.
function EquipmentForm() {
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

  // Load existing equipment when editing
  useEffect(() => {
    if (!isEdit) return
    let cancelled = false
    getEquipmentById(id)
      .then((res) => {
        if (cancelled) return
        const e = res.data
        setForm({
          equipmentName: e.equipmentName || '',
          description: e.description || '',
          category: e.category || '',
          pricePerDay: e.pricePerDay ?? '',
          location: e.location || '',
          image: e.image || '',
          availability: e.availability ?? true,
        })
      })
      .catch(() => !cancelled && setNotFound(true))
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [id, isEdit])

  // Non-owners shouldn't reach the edit form (backend also enforces this)
  useEffect(() => {
    if (isEdit && user?.role !== 'equipment_owner') {
      navigate(`${base}/equipment`, { replace: true })
    }
  }, [isEdit, user, navigate, base])

  const update = (e) => {
    const { name, value, type, checked } = e.target
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }))
    setErrors((er) => ({ ...er, [name]: '' }))
  }

  const validate = () => {
    const er = {}
    if (!form.equipmentName.trim()) er.equipmentName = 'Equipment name is required'
    const price = Number(form.pricePerDay)
    if (form.pricePerDay === '' || isNaN(price)) er.pricePerDay = 'Enter a valid price'
    else if (price < 0) er.pricePerDay = 'Price cannot be negative'
    if (!form.location.trim()) er.location = 'Location is required'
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
      equipmentName: form.equipmentName.trim(),
      description: form.description.trim(),
      category: form.category.trim(),
      pricePerDay: Number(form.pricePerDay),
      location: form.location.trim(),
      image: form.image.trim(),
      ...(isEdit ? { availability: form.availability } : {}),
    }
    try {
      if (isEdit) {
        await updateEquipment(id, payload)
        toast('Equipment updated successfully', 'success')
      } else {
        await createEquipment(payload)
        toast('Equipment listed successfully', 'success')
      }
      navigate(`${base}/equipment`)
    } catch (err) {
      setApiError(err.response?.data?.message || 'Something went wrong. Please try again.')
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
        <h1 className="mt-4 text-2xl font-bold text-green-950">Equipment not found</h1>
        <Link to={`${base}/equipment`} className="mt-6 inline-block rounded-full bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800">
          Back to My Equipment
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
        to={`${base}/equipment`}
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-stone-500 hover:text-green-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Equipment
      </Link>

      <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
            <Tractor className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-green-950">
              {isEdit ? 'Edit Equipment' : 'Add New Equipment'}
            </h1>
            <p className="text-sm text-stone-500">
              {isEdit
                ? 'Update your equipment listing details.'
                : 'List your equipment so farmers can rent it on FarmEasy.'}
            </p>
          </div>
        </div>

        <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
          {/* Equipment name */}
          <div>
            <label htmlFor="equipmentName" className={labelClass}>
              Equipment name <span className="text-red-500">*</span>
            </label>
            <input
              id="equipmentName"
              name="equipmentName"
              type="text"
              placeholder="e.g. Mahindra 575 DI Tractor"
              value={form.equipmentName}
              onChange={update}
              className={inputClass}
            />
            {errors.equipmentName && <p className={errorClass}>{errors.equipmentName}</p>}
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
              placeholder="Condition, hours used, what's included..."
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
                placeholder="e.g. Tractors, Harvesters, Sprayers"
                value={form.category}
                onChange={update}
                className={inputClass}
              />
            </div>

            {/* Price */}
            <div>
              <label htmlFor="pricePerDay" className={labelClass}>
                Price per day (₹) <span className="text-red-500">*</span>
              </label>
              <input
                id="pricePerDay"
                name="pricePerDay"
                type="number"
                min="0"
                step="0.01"
                placeholder="e.g. 1500"
                value={form.pricePerDay}
                onChange={update}
                className={inputClass}
              />
              {errors.pricePerDay && <p className={errorClass}>{errors.pricePerDay}</p>}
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

          {/* Image URL */}
          <div>
            <label htmlFor="image" className={labelClass}>
              Image URL <span className="font-normal text-stone-400">(optional)</span>
            </label>
            <input
              id="image"
              name="image"
              type="url"
              placeholder="https://example.com/equipment.jpg"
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

          {/* Availability toggle (edit only - new items default to available) */}
          {isEdit && (
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-stone-200 bg-stone-50 p-4">
              <div>
                <p className="text-sm font-semibold text-stone-700">Available for rent</p>
                <p className="text-xs text-stone-400">Uncheck to hide this equipment from farmers</p>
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
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'List Equipment'}
            </button>
            <Link
              to={`${base}/equipment`}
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

export default EquipmentForm
