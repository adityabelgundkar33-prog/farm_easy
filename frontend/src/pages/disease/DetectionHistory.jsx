import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft, Leaf, Trash2, Eye, AlertCircle, Loader2,
  ClipboardCheck, ImageOff, Plus,
} from 'lucide-react'
import {
  getMyReports, deleteReport, requestExpertReview,
} from '../../services/diseaseService'
import { useToast } from '../../context/ToastContext'
import { useAuth } from '../../context/AuthContext'

const STATUS_STYLES = {
  Pending: 'bg-amber-100 text-amber-700',
  Completed: 'bg-green-100 text-green-700',
  Failed: 'bg-red-100 text-red-700',
  NeedsExpertReview: 'bg-blue-100 text-blue-700',
}
const STATUS_LABELS = {
  Pending: 'Pending',
  Completed: 'Completed',
  Failed: 'AI unavailable',
  NeedsExpertReview: 'Expert review',
}
const FILTERS = ['all', 'Completed', 'Failed', 'NeedsExpertReview', 'Pending']

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'

// Farmer's detection history - own reports only (backend enforced).
function DetectionHistory() {
  const { role } = useParams()
  const base = `/dashboard/${role}`
  const { isLoggedIn } = useAuth()
  const { toast } = useToast()

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [busyId, setBusyId] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)

  const load = () => {
    setLoading(true)
    setError('')
    getMyReports()
      .then((res) => setItems(res.data || []))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load reports'))
      .finally(() => setLoading(false))
  }
  useEffect(() => { if (isLoggedIn) load() }, [isLoggedIn]) // eslint-disable-line react-hooks/exhaustive-deps

  const counts = useMemo(() => {
    const c = { all: items.length }
    items.forEach((r) => { c[r.status] = (c[r.status] || 0) + 1 })
    return c
  }, [items])

  const visible = filter === 'all' ? items : items.filter((r) => r.status === filter)

  const handleDelete = async () => {
    const r = confirmDelete
    setBusyId(r._id)
    try {
      await deleteReport(r._id)
      setItems((prev) => prev.filter((x) => x._id !== r._id))
      toast('Report deleted', 'success')
    } catch (err) {
      toast(err.response?.data?.message || 'Delete failed', 'error')
    } finally {
      setBusyId(null)
      setConfirmDelete(null)
    }
  }

  const handleRequestReview = async (r) => {
    setBusyId(r._id)
    try {
      const res = await requestExpertReview(r._id)
      setItems((prev) => prev.map((x) => (x._id === r._id ? { ...x, ...res.data } : x)))
      toast('Expert review requested', 'success')
    } catch (err) {
      toast(err.response?.data?.message || 'Request failed', 'error')
    } finally {
      setBusyId(null)
    }
  }

  if (!isLoggedIn) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <Leaf className="mx-auto h-12 w-12 text-stone-300" />
        <h1 className="mt-4 text-2xl font-bold text-green-950">Login Required</h1>
        <p className="mt-2 text-stone-600">Please log in to view your detection history.</p>
        <Link to="/login" className="mt-6 inline-block rounded-full bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800">
          Go to Login
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"
      >
        <div>
          <Link to={base} className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-stone-500 hover:text-green-700">
            <ArrowLeft className="h-4 w-4" /> New detection
          </Link>
          <h1 className="text-2xl font-bold text-green-950">Detection History</h1>
          <p className="mt-1 text-sm text-stone-500">Your previous plant disease reports.</p>
        </div>
        <Link
          to={base}
          className="inline-flex items-center gap-2 rounded-full bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-800"
        >
          <Plus className="h-4 w-4" /> New Detection
        </Link>
      </motion.div>

      {/* Status filters */}
      <div className="flex flex-wrap gap-1 rounded-xl bg-stone-200/60 p-1 w-fit">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-colors ${
              filter === f ? 'bg-white text-green-800 shadow-sm' : 'text-stone-500 hover:text-stone-700'
            }`}
          >
            {f === 'all' ? `All (${counts.all || 0})` : `${STATUS_LABELS[f]} (${counts[f] || 0})`}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex gap-4 rounded-2xl border border-stone-200 bg-white p-4">
              <div className="h-16 w-16 animate-pulse rounded-xl bg-stone-200" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-1/3 animate-pulse rounded bg-stone-200" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-stone-200" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center rounded-2xl border border-red-200 bg-red-50 py-14 text-center">
          <AlertCircle className="h-10 w-10 text-red-400" />
          <p className="mt-3 font-semibold text-red-700">{error}</p>
          <button onClick={load} className="mt-4 rounded-full bg-red-600 px-6 py-2 text-sm font-semibold text-white hover:bg-red-700">
            Retry
          </button>
        </div>
      ) : visible.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-stone-300 bg-white py-16 text-center">
          <ImageOff className="h-12 w-12 text-stone-300" />
          <p className="mt-4 font-semibold text-stone-600">
            {filter === 'all' ? 'No detections yet' : `No ${STATUS_LABELS[filter]?.toLowerCase()} reports`}
          </p>
          <p className="mt-1 text-sm text-stone-400">Submit your first plant photo for AI analysis.</p>
          <Link
            to={base}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-green-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-green-800"
          >
            <Plus className="h-4 w-4" /> New Detection
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((r, i) => (
            <motion.div
              key={r._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.04, 0.3) }}
              className="flex gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
            >
              {/* Thumbnail - data URLs render directly; remote URLs also work */}
              <Link
                to={`${base}/disease/${r._id}`}
                className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-green-800 to-green-950"
              >
                {r.image ? (
                  <img src={r.image} alt={r.cropName} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Leaf className="h-7 w-7 text-green-400/60" />
                  </div>
                )}
              </Link>

              {/* Info */}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link to={`${base}/disease/${r._id}`} className="font-bold text-green-950 hover:underline">
                    {r.cropName}
                  </Link>
                  {r.plantPart && (
                    <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-stone-500">
                      {r.plantPart}
                    </span>
                  )}
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${STATUS_STYLES[r.status] || 'bg-stone-100 text-stone-500'}`}>
                    {STATUS_LABELS[r.status] || r.status}
                  </span>
                </div>
                <p className="mt-1 line-clamp-1 text-sm text-stone-500">
                  {r.predictedDisease
                    ? <>Detected: <strong className="text-stone-700">{r.predictedDisease}</strong>{r.confidenceScore != null && ` · ${Math.round(r.confidenceScore * 100)}% confidence`}</>
                    : r.expertNotes || 'Awaiting analysis'}
                </p>
                <p className="mt-0.5 text-xs text-stone-400">Submitted {fmtDate(r.createdAt)}</p>
              </div>

              {/* Actions */}
              <div className="flex shrink-0 flex-col items-end gap-1.5">
                <Link
                  to={`${base}/disease/${r._id}`}
                  className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-green-700 hover:bg-green-50"
                >
                  <Eye className="h-3.5 w-3.5" /> View
                </Link>
                {r.status !== 'NeedsExpertReview' && r.status !== 'Completed' && (
                  <button
                    onClick={() => handleRequestReview(r)}
                    disabled={busyId === r._id}
                    className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-50"
                  >
                    {busyId === r._id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ClipboardCheck className="h-3.5 w-3.5" />}
                    Expert review
                  </button>
                )}
                <button
                  onClick={() => setConfirmDelete(r)}
                  disabled={busyId === r._id}
                  className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-50 disabled:opacity-50"
                  aria-label="Delete report"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Delete confirmation */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setConfirmDelete(null)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
          >
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <Trash2 className="h-6 w-6" />
            </span>
            <h3 className="mt-4 text-center text-lg font-bold text-green-950">Delete Report?</h3>
            <p className="mt-2 text-center text-sm text-stone-600">
              The detection report for <strong>{confirmDelete.cropName}</strong> will be permanently removed.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={busyId === confirmDelete._id}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {busyId === confirmDelete._id && <Loader2 className="h-4 w-4 animate-spin" />}
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default DetectionHistory
