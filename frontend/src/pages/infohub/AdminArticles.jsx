import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Plus, Pencil, Trash2, BookOpen, AlertCircle, Loader2,
  ToggleLeft, ToggleRight, Newspaper,
} from 'lucide-react'
import {
  getArticles, updateArticle, deleteArticle,
} from '../../services/informationService'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'

// Admin content management. Admins see ALL articles (published + drafts)
// because the backend returns everything to admin role.
function AdminArticles() {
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
    getArticles()
      .then((res) => setItems(res.data || []))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load articles'))
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const togglePublish = async (article) => {
    setToggling(article._id)
    const next = !article.isPublished
    try {
      const res = await updateArticle(article._id, { isPublished: next })
      setItems((prev) => prev.map((a) => (a._id === article._id ? { ...a, ...res.data } : a)))
      toast(`Article ${next ? 'published' : 'unpublished'}`, 'success')
    } catch (err) {
      toast(err.response?.data?.message || 'Update failed', 'error')
    } finally {
      setToggling(null)
    }
  }

  const handleDelete = async () => {
    const article = confirmDelete
    setDeleting(article._id)
    try {
      await deleteArticle(article._id)
      setItems((prev) => prev.filter((a) => a._id !== article._id))
      toast(`"${article.title}" deleted`, 'success')
    } catch (err) {
      toast(err.response?.data?.message || 'Delete failed', 'error')
    } finally {
      setDeleting(null)
      setConfirmDelete(null)
    }
  }

  if (user?.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-red-400" />
        <h1 className="mt-4 text-2xl font-bold text-green-950">Admins only</h1>
        <p className="mt-2 text-stone-600">You don't have permission to manage articles.</p>
        <Link to={`${base}/information`} className="mt-6 inline-block rounded-full bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800">
          Browse Articles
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
          <h1 className="text-2xl font-bold text-green-950">Manage Articles</h1>
          <p className="mt-1 text-sm text-stone-500">
            Write, publish and manage Information Hub content.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to={`${base}/information`}
            className="rounded-full border border-stone-300 px-5 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-50"
          >
            Farmer View
          </Link>
          <Link
            to={`${base}/information/new`}
            className="inline-flex items-center gap-2 rounded-full bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-800"
          >
            <Plus className="h-4 w-4" /> New Article
          </Link>
        </div>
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
          <Newspaper className="h-12 w-12 text-stone-300" />
          <p className="mt-4 font-semibold text-stone-600">No articles yet</p>
          <p className="mt-1 text-sm text-stone-400">Write your first article for the Information Hub.</p>
          <Link
            to={`${base}/information/new`}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-green-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-green-800"
          >
            <Plus className="h-4 w-4" /> New Article
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((article) => (
            <motion.div
              key={article._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
            >
              {/* Thumbnail */}
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-green-800 to-green-950">
                {article.image ? (
                  <img src={article.image} alt={article.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <BookOpen className="h-8 w-8 text-green-400/60" />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-bold text-green-950">{article.title}</h3>
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${article.isPublished ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                    {article.isPublished ? 'Published' : 'Draft'}
                  </span>
                  {article.category && (
                    <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-stone-500">
                      {article.category}
                    </span>
                  )}
                </div>
                <p className="mt-1 line-clamp-1 text-sm text-stone-500">{article.description}</p>
                <p className="mt-0.5 text-xs text-stone-400">
                  {article.tags?.length || 0} tags · by {article.author?.fullName || 'Admin'} · {new Date(article.createdAt).toLocaleDateString()}
                </p>
              </div>

              {/* Actions */}
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <button
                  onClick={() => togglePublish(article)}
                  disabled={toggling === article._id}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors disabled:opacity-50 ${
                    article.isPublished ? 'bg-amber-100 text-amber-700 hover:bg-amber-200' : 'bg-green-100 text-green-700 hover:bg-green-200'
                  }`}
                >
                  {toggling === article._id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : article.isPublished ? (
                    <ToggleRight className="h-4 w-4" />
                  ) : (
                    <ToggleLeft className="h-4 w-4" />
                  )}
                  {article.isPublished ? 'Unpublish' : 'Publish'}
                </button>

                <Link
                  to={`${base}/information/${article._id}/edit`}
                  className="flex items-center gap-1.5 rounded-lg border border-stone-300 px-3.5 py-2 text-sm font-semibold text-stone-600 transition-colors hover:border-green-600 hover:text-green-700"
                >
                  <Pencil className="h-4 w-4" /> Edit
                </Link>
                <button
                  onClick={() => setConfirmDelete(article)}
                  disabled={deleting === article._id}
                  className="flex items-center gap-1.5 rounded-lg border border-red-200 px-3.5 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
                >
                  {deleting === article._id ? (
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
            <h3 className="mt-4 text-center text-lg font-bold text-green-950">Delete Article?</h3>
            <p className="mt-2 text-center text-sm text-stone-600">
              "{confirmDelete.title}" will be permanently removed.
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

export default AdminArticles
