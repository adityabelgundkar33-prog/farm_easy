import { useRef, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  UploadCloud, ImagePlus, X, Leaf, Loader2, AlertCircle,
  Camera, FileImage, History, Sparkles,
} from 'lucide-react'
import { submitDetection } from '../../services/diseaseService'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { inputClass, labelClass, errorClass } from '../../components/auth/formStyles'

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const ACCEPT_ATTR = '.jpg,.jpeg,.png,.webp,.gif'
const MAX_BYTES = 5 * 1024 * 1024 // backend limit is ~5 MB binary

const PLANT_PARTS = [
  { value: '', label: 'Not sure / whole plant' },
  { value: 'leaf', label: 'Leaf' },
  { value: 'stem', label: 'Stem' },
  { value: 'fruit', label: 'Fruit' },
  { value: 'root', label: 'Root' },
]

// Convert a File to a base64 data URL (the format the backend expects)
const fileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Could not read the image file'))
    reader.readAsDataURL(file)
  })

// Disease detection submission page - the "homepage" of the module.
// The backend has no Multer endpoint: images are sent as base64 data URLs
// inside the JSON body (validated server-side: jpeg/png/webp/gif, ~5 MB).
function DiseaseDetect() {
  const { role } = useParams()
  const navigate = useNavigate()
  const { isLoggedIn } = useAuth()
  const { toast } = useToast()
  const base = `/dashboard/${role}`

  const [preview, setPreview] = useState('')   // data URL for <img> preview
  const [imageData, setImageData] = useState('') // full data URL sent to API
  const [fileName, setFileName] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const [cropName, setCropName] = useState('')
  const [plantPart, setPlantPart] = useState('')
  const [description, setDescription] = useState('')
  const [errors, setErrors] = useState({})
  const [fileError, setFileError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const inputRef = useRef(null)

  const acceptFile = async (file) => {
    setFileError('')
    setErrors((e) => ({ ...e, image: '' }))
    if (!file) return
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setFileError('Unsupported file type. Please upload JPEG, PNG, WebP or GIF.')
      return
    }
    if (file.size > MAX_BYTES) {
      setFileError('Image is too large. Maximum size is 5 MB.')
      return
    }
    try {
      const dataUrl = await fileToDataUrl(file)
      setImageData(dataUrl)
      setPreview(dataUrl)
      setFileName(file.name)
    } catch {
      setFileError('Could not read that image. Please try another file.')
    }
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    acceptFile(e.dataTransfer.files?.[0])
  }

  const clearImage = () => {
    setPreview('')
    setImageData('')
    setFileName('')
    if (inputRef.current) inputRef.current.value = ''
  }

  const validate = () => {
    const er = {}
    if (!cropName.trim()) er.cropName = 'Crop name is required'
    if (!imageData) er.image = 'Please upload a plant image'
    return er
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    const er = validate()
    setErrors(er)
    if (Object.keys(er).length > 0) return

    setSubmitting(true)
    try {
      const res = await submitDetection({
        cropName: cropName.trim(),
        plantPart,
        image: imageData,
        farmerDescription: description.trim(),
      })
      toast(res.message || 'Detection submitted', res.data?.status === 'Completed' ? 'success' : 'info')
      navigate(`${base}/disease/${res.data._id}`)
    } catch (err) {
      toast(err.response?.data?.message || 'Submission failed. Please try again.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  if (!isLoggedIn) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <Leaf className="mx-auto h-12 w-12 text-stone-300" />
        <h1 className="mt-4 text-2xl font-bold text-green-950">Login Required</h1>
        <p className="mt-2 text-stone-600">Please log in to use disease detection.</p>
        <Link to="/login" className="mt-6 inline-block rounded-full bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800">
          Go to Login
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Hero */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-green-700">
          <Sparkles className="h-3.5 w-3.5" /> AI Plant Doctor
        </span>
        <h1 className="mt-4 text-3xl font-bold text-green-950 sm:text-4xl">
          Protect Your Crops with Intelligent Disease Detection
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-stone-600">
          Snap a photo of your plant and our AI will analyze it for diseases, share
          symptoms, and suggest treatment and prevention tips. If the AI is unsure,
          your report goes to an expert for review.
        </p>
        <Link
          to={`${base}/disease/history`}
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-green-700 hover:underline"
        >
          <History className="h-4 w-4" /> View my detection history
        </Link>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Upload + form */}
        <motion.form
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          onSubmit={onSubmit}
          noValidate
          className="space-y-5 lg:col-span-3"
        >
          {/* Drop zone */}
          <div>
            <label className={labelClass}>
              Plant image <span className="text-red-500">*</span>
            </label>
            {preview ? (
              <div className="relative overflow-hidden rounded-2xl border border-stone-200 bg-stone-50">
                <img src={preview} alt="Plant preview" className="max-h-72 w-full object-contain" />
                <button
                  type="button"
                  onClick={clearImage}
                  className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur transition-colors hover:bg-black/80"
                >
                  <X className="h-3.5 w-3.5" /> Remove
                </button>
                <p className="truncate px-4 py-2 text-xs text-stone-500">{fileName}</p>
              </div>
            ) : (
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
                onDragLeave={() => setDragOver(false)}
                onDrop={onDrop}
                onClick={() => inputRef.current?.click()}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
                  dragOver ? 'border-green-600 bg-green-50' : 'border-stone-300 bg-white hover:border-green-500 hover:bg-green-50/50'
                }`}
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-green-700">
                  <UploadCloud className="h-7 w-7" />
                </span>
                <p className="mt-4 text-sm font-semibold text-stone-700">
                  Drag & drop your plant photo here
                </p>
                <p className="mt-1 text-xs text-stone-400">or click to browse files</p>
                <p className="mt-3 text-[11px] font-medium text-stone-400">
                  JPEG, PNG, WebP or GIF · max 5 MB
                </p>
                <input
                  ref={inputRef}
                  type="file"
                  accept={ACCEPT_ATTR}
                  className="hidden"
                  onChange={(e) => acceptFile(e.target.files?.[0])}
                />
              </div>
            )}
            {(fileError || errors.image) && (
              <p className={errorClass}>{fileError || errors.image}</p>
            )}
          </div>

          {/* Crop name */}
          <div>
            <label htmlFor="cropName" className={labelClass}>
              Crop name <span className="text-red-500">*</span>
            </label>
            <input
              id="cropName"
              type="text"
              placeholder="e.g. Tomato, Wheat, Cotton, Mango"
              value={cropName}
              onChange={(e) => { setCropName(e.target.value); setErrors((er) => ({ ...er, cropName: '' })) }}
              className={inputClass}
            />
            {errors.cropName && <p className={errorClass}>{errors.cropName}</p>}
          </div>

          {/* Plant part */}
          <div>
            <label htmlFor="plantPart" className={labelClass}>
              Plant part <span className="font-normal text-stone-400">(optional)</span>
            </label>
            <select
              id="plantPart"
              value={plantPart}
              onChange={(e) => setPlantPart(e.target.value)}
              className={inputClass}
            >
              {PLANT_PARTS.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="farmerDescription" className={labelClass}>
              Describe the symptoms <span className="font-normal text-stone-400">(optional)</span>
            </label>
            <textarea
              id="farmerDescription"
              rows="3"
              placeholder="e.g. Yellow spots on leaves, wilting since last week, spreading quickly..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={`${inputClass} resize-none`}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-3.5 text-sm font-bold text-white transition-colors hover:bg-green-800 disabled:opacity-60"
          >
            {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Leaf className="h-5 w-5" />}
            {submitting ? 'Analyzing with AI...' : 'Submit for Detection'}
          </button>
          <p className="text-center text-xs text-stone-400">
            Analysis may take a few seconds. The AI result is advisory - always verify
            with an expert for serious outbreaks.
          </p>
        </motion.form>

        {/* Tips sidebar */}
        <motion.aside
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-4 lg:col-span-2"
        >
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-sm font-bold text-green-950">
              <Camera className="h-4 w-4 text-green-700" /> Take a better photo
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-stone-600">
              {[
                'Focus sharply on the affected leaf, stem or fruit',
                'Shoot in daylight - avoid harsh shadows or blur',
                'Include both healthy and affected parts for context',
                'Keep the whole affected area visible in frame',
                'Avoid photos of wet leaves right after watering or rain',
              ].map((tip) => (
                <li key={tip} className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-green-600" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold text-amber-800">
              <AlertCircle className="h-4 w-4" /> Good to know
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-amber-800/90">
              <li className="flex gap-2">
                <FileImage className="mt-0.5 h-4 w-4 shrink-0" />
                Supported formats: JPEG, PNG, WebP, GIF (max 5 MB)
              </li>
              <li className="flex gap-2">
                <ImagePlus className="mt-0.5 h-4 w-4 shrink-0" />
                Your photo is sent securely for AI analysis only
              </li>
              <li className="flex gap-2">
                <Leaf className="mt-0.5 h-4 w-4 shrink-0" />
                Unsure results can be sent to an expert for review
              </li>
            </ul>
          </div>
        </motion.aside>
      </div>
    </div>
  )
}

export default DiseaseDetect
