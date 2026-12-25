import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ClipboardCheck, AlertCircle, Loader2, Send, ArrowLeft,
  Leaf, User as UserIcon, CalendarDays,
} from 'lucide-react'
import {
  getMyReports, addExpertReview,
} from '../../services/diseaseService'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'

// Admin expert-review queue.
//
// BACKEND LIMITATION: GET /api/disease-detection always filters by
// farmer: req.user.id - there is NO admin endpoint to list ALL users'
// reports. This page can therefore only show reports submitted by the
// admin account itself. The review endpoint (PUT /:id/review) works on
// any report ID, but other users' report IDs cannot be discovered via
// the API. Reported as a backend gap.
function AdminReviews() {
  const { role } = useParams()
  const base = `/dashboard/${role}`
  const { user } = useAuth()
  const { toast } = useToast()

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  const load = () => {
    setLoading(true)
    getMyReports({ status: 'NeedsExpertReview' })
      .then((res) => setItems(res.data || []))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load review queue'))
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const openReview = (r) => {
    setSelected(r)
    setNotes(r.expertNotes || '')
  }

  const submitReview = async () => {
    if (!notes.trim()) {
      toast('Please write expert notes before submitting', 'error')
      return
    }
    setSaving(true)
    try {
      const res = await addExpertReview(selected._id, notes.trim())
      setItems((prev) => prev.filter((x) => x._id !== selected._id))
      setSelected(null)
      setNotes('')
      toast('Expert review saved - report marked Completed', 'success')
      void res
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to save review', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (user?.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-red-400" />
        <h1 className="mt-4 text-2xl font-bold text-green-950">Admins only</h1>
        <p className="mt-2 text-stone-600">You don't have permission to review disease reports.</p>
        <Link to={`${base}/overview`} className="mt-6 inline-block rounded-full bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800">
          Back to Dashboard
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-green-950">Disease Review Queue</h1>
        <p className="mt-1 text-sm text-stone-500">
          Reports awaiting expert review. Add your expert notes to complete them.
        </p>
      </motion.div>

      {/* Backend limitation notice */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
        <strong>Note:</strong> the backend only lets each user fetch their own reports
        (<code>GET /api/disease-detection</code> filters by farmer). Until an admin
        "all reports" endpoint exists, this queue shows reports submitted by the
        admin account itself.
      </div>

      {/* Queue */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-stone-200" />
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
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-stone-300 bg-white py-16 text-center">
          <ClipboardCheck className="h-12 w-12 text-stone-300" />
          <p className="mt-4 font-semibold text-stone-600">No reports awaiting review</p>
          <p className="mt-1 text-sm text-stone-400">
            When a report is marked "NeedsExpertReview" it will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((r, i) => (
            <motion.div
              key={r._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:flex-row"
            >
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-green-800 to-green-950">
                {r.image ? (
                  <img src={r.image} alt={r.cropName} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Leaf className="h-8 w-8 text-green-400/60" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-bold text-green-950">{r.cropName}</h3>
                  {r.plantPart && (
                    <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-stone-500">
                      {r.plantPart}
                    </span>
                  )}
                  <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
                    NeedsExpertReview
                  </span>
                </div>
                {r.farmerDescription && (
                  <p className="mt-1 line-clamp-2 text-sm text-stone-500">{r.farmerDescription}</p>
                )}
                <p className="mt-1 flex items-center gap-3 text-xs text-stone-400">
                  <span className="flex items-center gap-1"><UserIcon className="h-3.5 w-3.5" />{r.farmer?.fullName || 'User'}</span>
                  <span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />{new Date(r.createdAt).toLocaleDateString()}</span>
                </p>
              </div>
              <button
                onClick={() => openReview(r)}
                className="flex shrink-0 items-center gap-2 self-center rounded-full bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-800"
              >
                <ClipboardCheck className="h-4 w-4" /> Review
              </button>
            </motion.div>
          ))}
        </div>
      )}

      {/* Review modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => !saving && setSelected(null)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-green-950">Review: {selected.cropName}</h3>
                <p className="mt-0.5 text-sm text-stone-500">
                  {selected.plantPart && <span className="capitalize">{selected.plantPart} · </span>}
                  Submitted {new Date(selected.createdAt).toLocaleDateString()}
                </p>
              </div>
              <Link
                to={`${base}/disease/${selected._id}`}
                className="flex shrink-0 items-center gap-1 text-xs font-semibold text-green-700 hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Full report
              </Link>
            </div>

            {/* Report image */}
            {selected.image && (
              <img
                src={selected.image}
                alt={selected.cropName}
                className="mt-4 max-h-64 w-full rounded-xl border border-stone-200 object-contain bg-stone-50"
              />
            )}

            {/* Farmer description + AI status */}
            {selected.farmerDescription && (
              <div className="mt-4 rounded-xl bg-stone-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-stone-400">Farmer's description</p>
                <p className="mt-1 text-sm text-stone-600">{selected.farmerDescription}</p>
              </div>
            )}
            {selected.predictedDisease ? (
              <p className="mt-3 text-sm text-stone-600">
                AI prediction: <strong>{selected.predictedDisease}</strong>
                {selected.confidenceScore != null && ` (${Math.round(selected.confidenceScore * 100)}% confidence)`}
              </p>
            ) : (
              <p className="mt-3 text-sm text-stone-500">No AI prediction available for this report.</p>
            )}

            {/* Expert notes */}
            <div className="mt-5">
              <label htmlFor="expert-notes" className="mb-1 block text-sm font-semibold text-stone-700">
                Expert notes <span className="text-red-500">*</span>
              </label>
              <textarea
                id="expert-notes"
                rows="5"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Diagnosis, recommended treatment, precautions for the farmer..."
                className="w-full resize-y rounded-xl border border-stone-300 px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
              />
              <p className="mt-1 text-xs text-stone-400">
                Submitting marks the report as Completed and stores these notes on it.
              </p>
            </div>

            <div className="mt-5 flex gap-3">
              <button
                onClick={() => setSelected(null)}
                disabled={saving}
                className="flex-1 rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={submitReview}
                disabled={saving || !notes.trim()}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                Submit Review
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default AdminReviews
