import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Plus, Pencil, Trash2, Landmark, AlertCircle, Loader2,
  ToggleLeft, ToggleRight, FileX, ExternalLink,
} from 'lucide-react'
import {
  getSchemes, updateScheme, deleteScheme,
} from '../../services/schemeService'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'

// Admin scheme management. Fetches ?all=true so inactive schemes remain
// visible for re-activation (admins only - farmers still see active only).
function AdminSchemes() {
  const { role } = useParams()
  const { user } = useAuth()
  const { toast } = useToast()
  const base = `/dashboard/${role}`

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [toggling, setToggling] = useState(null)

  const load = () => {
    setLoading(true)
    getSchemes({ all: true })
      .then((res) => setItems(res.data || []))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load schemes'))
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const toggleActive = async (scheme) => {
    setToggling(scheme._id)
    const next = !scheme.isActive
    try {
      const res = await updateScheme(scheme._id, { isActive: next })
      // Update locally - a refetch would drop inactive schemes from the list
      setItems((prev) => prev.map((s) => (s._id === scheme._id ? res.data : s)))
      toast(`Scheme ${next ? 'activated' : 'deactivated'}`, 'success')
    } catch (err) {
      toast(err.response?.data?.message || 'Update failed', 'error')
    } finally {
      setToggling(null)
    }
  }

  const handleDelete = async () => {
    const scheme = confirmDelete
    setDeleting(scheme._id)
    try {
      await deleteScheme(scheme._id)
      setItems((prev) => prev.filter((s) => s._id !== scheme._id))
      toast(`"${scheme.schemeName}" deleted`, 'success')
    } catch (err) {
      toast(err.response?.data?.message || 'Delete failed', 'error')
    } finally {
      setDeleting(null)
      setConfirmDelete(null)
    }
  }

  // Non-admins get redirected (backend also enforces authorize("admin"))
  if (user?.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-red-400" />
        <h1 className="mt-4 text-2xl font-bold text-green-950">Admins only</h1>
        <p className="mt-2 text-stone-600">You don't have permission to manage schemes.</p>
        <Link to={`${base}/schemes`} className="mt-6 inline-block rounded-full bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800">
          Browse Schemes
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
          <h1 className="text-2xl font-bold text-green-950">Manage Schemes</h1>
          <p className="mt-1 text-sm text-stone-500">
            Create, edit, activate or remove government schemes.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to={`${base}/schemes`}
            className="rounded-full border border-stone-300 px-5 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-50"
          >
            Farmer View
          </Link>
          <Link
            to={`${base}/schemes/new`}
            className="inline-flex items-center gap-2 rounded-full bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-800"
          >
            <Plus className="h-4 w-4" /> Add Scheme
          </Link>
        </div>
      </motion.div>

      {/* Info notice */}
      <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs text-blue-800">
        Admins see <strong>all</strong> schemes here (active + inactive) via <code>?all=true</code>.
        Farmers only ever see active schemes.
      </div>

      {/* Content */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-stone-200" />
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
          <FileX className="h-12 w-12 text-stone-300" />
          <p className="mt-4 font-semibold text-stone-600">No schemes yet</p>
          <p className="mt-1 text-sm text-stone-400">Add your first government scheme to notify farmers.</p>
          <Link
            to={`${base}/schemes/new`}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-green-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-green-800"
          >
            <Plus className="h-4 w-4" /> Add Scheme
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((scheme) => (
            <motion.div
              key={scheme._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
            >
              {/* Icon */}
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
                <Landmark className="h-6 w-6" />
              </span>

              {/* Info */}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-bold text-green-950">{scheme.schemeName}</h3>
                  {scheme.category && (
                    <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-stone-500">
                      {scheme.category}
                    </span>
                  )}
                  {scheme.state && (
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                      {scheme.state}
                    </span>
                  )}
                </div>
                {scheme.description && (
                  <p className="mt-1 line-clamp-1 text-sm text-stone-500">{scheme.description}</p>
                )}
                <p className="mt-1 text-xs text-stone-400">
                  {scheme.requiredDocuments?.length || 0} documents · created {new Date(scheme.createdAt).toLocaleDateString()}
                </p>
              </div>

              {/* Actions */}
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {/* Active toggle */}
                <button
                  onClick={() => toggleActive(scheme)}
                  disabled={toggling === scheme._id}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors disabled:opacity-50 ${
                    scheme.isActive ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-stone-200 text-stone-500 hover:bg-stone-300'
                  }`}
                >
                  {toggling === scheme._id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : scheme.isActive ? (
                    <ToggleRight className="h-4 w-4" />
                  ) : (
                    <ToggleLeft className="h-4 w-4" />
                  )}
                  {scheme.isActive ? 'Active' : 'Inactive'}
                </button>

                {scheme.officialWebsite && (
                  <a
                    href={scheme.officialWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg p-2 text-stone-400 hover:bg-stone-100 hover:text-green-700"
                    title="Official website"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}

                <Link
                  to={`${base}/schemes/${scheme._id}/edit`}
                  className="flex items-center gap-1.5 rounded-lg border border-stone-300 px-3.5 py-2 text-sm font-semibold text-stone-600 transition-colors hover:border-green-600 hover:text-green-700"
                >
                  <Pencil className="h-4 w-4" /> Edit
                </Link>
                <button
                  onClick={() => setConfirmDelete(scheme)}
                  disabled={deleting === scheme._id}
                  className="flex items-center gap-1.5 rounded-lg border border-red-200 px-3.5 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
                >
                  {deleting === scheme._id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                  Delete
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
            <h3 className="mt-4 text-center text-lg font-bold text-green-950">Delete Scheme?</h3>
            <p className="mt-2 text-center text-sm text-stone-600">
              "{confirmDelete.schemeName}" will be permanently removed. Farmers will no longer see it.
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
                disabled={deleting === confirmDelete._id}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting === confirmDelete._id && <Loader2 className="h-4 w-4 animate-spin" />}
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default AdminSchemes
