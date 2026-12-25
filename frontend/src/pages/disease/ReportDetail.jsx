import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft, Leaf, AlertCircle, Loader2, Trash2, ClipboardCheck,
  Stethoscope, ShieldCheck, ListChecks, AlertTriangle, CheckCircle2,
} from 'lucide-react'
import {
  getReportById, deleteReport, requestExpertReview,
} from '../../services/diseaseService'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'

const STATUS_STYLES = {
  Pending: 'bg-amber-100 text-amber-700',
  Completed: 'bg-green-100 text-green-700',
  Failed: 'bg-red-100 text-red-700',
  NeedsExpertReview: 'bg-blue-100 text-blue-700',
}
const STATUS_LABELS = {
  Pending: 'Analysis pending',
  Completed: 'Analysis complete',
  Failed: 'AI unavailable - expert review needed',
  NeedsExpertReview: 'Awaiting expert review',
}

const Section = ({ icon: Icon, title, items, empty }) => (
  <div className="rounded-2xl border border-stone-200 bg-white p-5">
    <h3 className="flex items-center gap-2 text-sm font-bold text-green-950">
      <Icon className="h-4 w-4 text-green-700" /> {title}
    </h3>
    {items?.length > 0 ? (
      <ul className="mt-3 space-y-2">
        {items.map((t, i) => (
          <li key={i} className="flex gap-2 text-sm text-stone-600">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
            {t}
          </li>
        ))}
      </ul>
    ) : (
      <p className="mt-3 text-sm text-stone-400">{empty}</p>
    )}
  </div>
)

// Full detection report - shows ONLY what the backend actually returned.
// No predictions are generated on the frontend.
function ReportDetail() {
  const { role, id } = useParams()
  const navigate = useNavigate()
  const base = `/dashboard/${role}`
  const { isLoggedIn, user } = useAuth()
  const { toast } = useToast()

  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    if (!isLoggedIn) { setLoading(false); return }
    let cancelled = false
    getReportById(id)
      .then((res) => { if (!cancelled) setReport(res.data) })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || 'Failed to load report')
      })
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [id, isLoggedIn])

  const handleDelete = async () => {
    setBusy(true)
    try {
      await deleteReport(id)
      toast('Report deleted', 'success')
      navigate(`${base}/disease/history`)
    } catch (err) {
      toast(err.response?.data?.message || 'Delete failed', 'error')
      setConfirmDelete(false)
    } finally {
      setBusy(false)
    }
  }

  const handleRequestReview = async () => {
    setBusy(true)
    try {
      const res = await requestExpertReview(id)
      setReport(res.data)
      toast('Expert review requested', 'success')
    } catch (err) {
      toast(err.response?.data?.message || 'Request failed', 'error')
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl animate-pulse space-y-4">
        <div className="h-6 w-40 rounded bg-stone-200" />
        <div className="h-72 rounded-2xl bg-stone-200" />
        <div className="grid gap-4 sm:grid-cols-3">
          {[...Array(3)].map((_, i) => <div key={i} className="h-40 rounded-2xl bg-stone-200" />)}
        </div>
      </div>
    )
  }

  if (error || !report) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-red-400" />
        <h1 className="mt-4 text-2xl font-bold text-green-950">Report not found</h1>
        <p className="mt-2 text-stone-600">{error || 'This report may have been deleted or belongs to another user.'}</p>
        <Link to={`${base}/disease/history`} className="mt-6 inline-flex items-center gap-2 rounded-full bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800">
          <ArrowLeft className="h-4 w-4" /> Back to History
        </Link>
      </div>
    )
  }

  const hasPrediction = report.predictedDisease && report.status === 'Completed'
  const canRequestReview = !['NeedsExpertReview', 'Completed'].includes(report.status)
  const isOwner = report.farmer?._id === user?._id || report.farmer === user?._id

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link to={`${base}/disease/history`} className="inline-flex items-center gap-2 text-sm font-medium text-stone-500 hover:text-green-700">
        <ArrowLeft className="h-4 w-4" /> Back to Detection History
      </Link>

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-green-950">{report.cropName}</h1>
            {report.plantPart && (
              <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold capitalize text-stone-500">
                {report.plantPart}
              </span>
            )}
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS_STYLES[report.status]}`}>
              {STATUS_LABELS[report.status] || report.status}
            </span>
          </div>
          <p className="mt-1 text-sm text-stone-500">
            Submitted {new Date(report.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })}
          </p>
        </div>
        {isOwner && (
          <div className="flex gap-2">
            {canRequestReview && (
              <button
                onClick={handleRequestReview}
                disabled={busy}
                className="flex items-center gap-2 rounded-full border border-blue-300 px-5 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-50"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ClipboardCheck className="h-4 w-4" />}
                Request Expert Review
              </button>
            )}
            <button
              onClick={() => setConfirmDelete(true)}
              disabled={busy}
              className="flex items-center gap-2 rounded-full border border-red-300 px-5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" /> Delete
            </button>
          </div>
        )}
      </motion.div>

      {/* Image + prediction summary */}
      <div className="grid gap-6 lg:grid-cols-5">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm lg:col-span-2"
        >
          {report.image ? (
            <img src={report.image} alt={`${report.cropName} plant`} className="max-h-[420px] w-full object-contain bg-stone-50" />
          ) : (
            <div className="flex h-48 items-center justify-center">
              <Leaf className="h-12 w-12 text-stone-300" />
            </div>
          )}
          {report.farmerDescription && (
            <div className="border-t border-stone-100 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-stone-400">Your description</p>
              <p className="mt-1 text-sm text-stone-600">{report.farmerDescription}</p>
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-4 lg:col-span-3"
        >
          {/* Prediction card */}
          <div className={`rounded-2xl border p-6 ${hasPrediction ? 'border-green-200 bg-green-50' : 'border-stone-200 bg-white'}`}>
            <div className="flex items-center gap-3">
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${hasPrediction ? 'bg-green-700 text-white' : 'bg-stone-200 text-stone-500'}`}>
                <Stethoscope className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-stone-400">AI Analysis</p>
                {hasPrediction ? (
                  <>
                    <p className="text-xl font-bold text-green-950">{report.predictedDisease}</p>
                    {report.confidenceScore != null && (
                      <p className="text-sm text-stone-500">
                        Confidence: <strong className="text-green-700">{Math.round(report.confidenceScore * 100)}%</strong>
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-lg font-bold text-stone-600">
                    {report.status === 'Failed' ? 'Detection unavailable' : report.status === 'NeedsExpertReview' ? 'Awaiting expert review' : 'Processing...'}
                  </p>
                )}
              </div>
            </div>
            {report.status === 'Failed' && (
              <p className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                The AI service could not analyze this image. Request an expert review
                and an agricultural expert will examine your report manually.
              </p>
            )}
            {report.status === 'NeedsExpertReview' && (
              <p className="mt-4 flex items-start gap-2 rounded-xl bg-blue-50 p-3 text-sm text-blue-800">
                <ClipboardCheck className="mt-0.5 h-4 w-4 shrink-0" />
                Your report is in the expert review queue. You'll be able to see the
                expert's notes once the review is complete.
              </p>
            )}
            {report.expertNotes && (
              <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-700">
                  <ShieldCheck className="h-4 w-4" /> Expert notes
                </p>
                <p className="mt-1.5 whitespace-pre-line text-sm text-blue-900">{report.expertNotes}</p>
              </div>
            )}
          </div>

          {/* AI sections - only rendered when the backend returned real data */}
          {hasPrediction && (
            <>
              <Section icon={ListChecks} title="Observed symptoms" items={report.symptoms} empty="No symptoms listed" />
              <Section icon={Stethoscope} title="Treatment suggestions" items={report.treatmentSuggestions} empty="No treatment suggestions" />
              <Section icon={ShieldCheck} title="Prevention tips" items={report.preventionTips} empty="No prevention tips" />
            </>
          )}
        </motion.div>
      </div>

      {/* Delete confirmation */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setConfirmDelete(false)}>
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
              The detection report for <strong>{report.cropName}</strong> will be permanently removed.
            </p>
            <div className="mt-6 flex gap-3">
              <button onClick={() => setConfirmDelete(false)} className="flex-1 rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-50">
                Cancel
              </button>
              <button onClick={handleDelete} disabled={busy} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60">
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default ReportDetail
