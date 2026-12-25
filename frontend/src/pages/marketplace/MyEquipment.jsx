import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Plus, Pencil, Trash2, Tractor, AlertCircle, Loader2, PackageX,
} from 'lucide-react'
import { getEquipment, deleteEquipment } from '../../services/equipmentService'
import { useToast } from '../../context/ToastContext'

// Equipment owner's management page.
// Uses GET /api/equipment?mine=true which returns the caller's own items
// in ALL availability states (unavailable items stay visible here but are
// hidden from the public marketplace).
function MyEquipment() {
  const { role } = useParams()
  const { toast } = useToast()
  const base = `/dashboard/${role}`

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(null) // id being deleted
  const [confirmDelete, setConfirmDelete] = useState(null) // item awaiting confirm

  const load = () => {
    setLoading(true)
    setError('')
    getEquipment({ mine: true })
      .then((res) => setItems(res.data || []))
      .catch((err) => {
        setError(err.response?.data?.message || 'Failed to load your equipment')
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const handleDelete = async () => {
    const item = confirmDelete
    setDeleting(item._id)
    try {
      await deleteEquipment(item._id)
      setItems((prev) => prev.filter((e) => e._id !== item._id))
      toast(`"${item.equipmentName}" deleted`, 'success')
    } catch (err) {
      toast(err.response?.data?.message || 'Delete failed', 'error')
    } finally {
      setDeleting(null)
      setConfirmDelete(null)
    }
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
          <h1 className="text-2xl font-bold text-green-950">My Equipment</h1>
          <p className="mt-1 text-sm text-stone-500">
            Manage the equipment you've listed for rent.
          </p>
        </div>
        <Link
          to={`${base}/equipment/new`}
          className="inline-flex items-center gap-2 rounded-full bg-green-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-800"
        >
          <Plus className="h-4 w-4" /> Add Equipment
        </Link>
      </motion.div>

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
          <PackageX className="h-12 w-12 text-stone-300" />
          <p className="mt-4 font-semibold text-stone-600">No equipment listed yet</p>
          <p className="mt-1 text-sm text-stone-400">Add your first equipment to start receiving bookings.</p>
          <Link
            to={`${base}/equipment/new`}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-green-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-green-800"
          >
            <Plus className="h-4 w-4" /> Add Equipment
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <motion.div
              key={item._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
            >
              {/* Thumbnail */}
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-green-800 to-green-950">
                {item.image ? (
                  <img src={item.image} alt={item.equipmentName} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Tractor className="h-8 w-8 text-green-400/60" />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-bold text-green-950">{item.equipmentName}</h3>
                  {item.category && (
                    <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-stone-500">
                      {item.category}
                    </span>
                  )}
                  {!item.availability && (
                    <span className="rounded-full bg-stone-200 px-2.5 py-0.5 text-[11px] font-bold text-stone-500">
                      Unavailable
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-stone-500">
                  ₹{item.pricePerDay}/day · {item.location}
                </p>
                <p className="mt-0.5 text-xs text-stone-400">
                  Listed {new Date(item.createdAt).toLocaleDateString()}
                </p>
              </div>

              {/* Actions */}
              <div className="flex shrink-0 gap-2">
                <Link
                  to={`${base}/equipment/${item._id}/edit`}
                  className="flex items-center gap-1.5 rounded-lg border border-stone-300 px-3.5 py-2 text-sm font-semibold text-stone-600 transition-colors hover:border-green-600 hover:text-green-700"
                >
                  <Pencil className="h-4 w-4" /> Edit
                </Link>
                <button
                  onClick={() => setConfirmDelete(item)}
                  disabled={deleting === item._id}
                  className="flex items-center gap-1.5 rounded-lg border border-red-200 px-3.5 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
                >
                  {deleting === item._id ? (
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

      {/* Delete confirmation modal */}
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
            <h3 className="mt-4 text-center text-lg font-bold text-green-950">Delete Equipment?</h3>
            <p className="mt-2 text-center text-sm text-stone-600">
              "{confirmDelete.equipmentName}" will be permanently removed. This cannot be undone.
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

export default MyEquipment
