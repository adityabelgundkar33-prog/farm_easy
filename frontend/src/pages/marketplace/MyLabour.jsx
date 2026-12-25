import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Pencil, Trash2, UserRound, AlertCircle, Loader2, Plus,
  ToggleLeft, ToggleRight,
} from 'lucide-react'
import {
  getLabour, updateLabour, deleteLabour,
} from '../../services/labourService'
import { useToast } from '../../context/ToastContext'

// Labourer's own profile management page.
// Uses GET /api/labour?mine=true which returns the caller's own profile
// in ANY availability state (unavailable profiles stay manageable here
// but are hidden from the public marketplace).
function MyLabour() {
  const { role } = useParams()
  const { toast } = useToast()
  const base = `/dashboard/${role}`

  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [toggling, setToggling] = useState(false)

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      // ?mine=true returns the caller's own profile regardless of availability
      const res = await getLabour({ mine: true })
      const mine = (res.data || [])[0] || null
      if (mine) {
        localStorage.setItem('labourProfileId', mine._id)
        setProfile(mine)
      } else {
        setProfile(null)
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your profile')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const toggleAvailability = async () => {
    if (!profile) return
    setToggling(true)
    const next = !profile.availability
    try {
      const res = await updateLabour(profile._id, { availability: next })
      setProfile(res.data)
      toast(next ? 'You are now available for work' : 'You are now marked unavailable', 'success')
    } catch (err) {
      toast(err.response?.data?.message || 'Update failed', 'error')
    } finally {
      setToggling(false)
    }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await deleteLabour(profile._id)
      localStorage.removeItem('labourProfileId')
      setProfile(null)
      toast('Labour profile deleted', 'success')
    } catch (err) {
      toast(err.response?.data?.message || 'Delete failed', 'error')
    } finally {
      setDeleting(false)
      setConfirmDelete(false)
    }
  }

  const skills = (profile?.skills || '').split(',').map((s) => s.trim()).filter(Boolean)

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"
      >
        <div>
          <h1 className="text-2xl font-bold text-green-950">My Labour Profile</h1>
          <p className="mt-1 text-sm text-stone-500">
            Manage your labourer profile and work availability.
          </p>
        </div>
        {profile && (
          <div className="flex gap-2">
            <Link
              to={`${base}/labour/${profile._id}/edit`}
              className="inline-flex items-center gap-2 rounded-full border-2 border-blue-600 px-5 py-2.5 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-50"
            >
              <Pencil className="h-4 w-4" /> Edit Profile
            </Link>
            <button
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-2 rounded-full border-2 border-red-300 px-5 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" /> Delete
            </button>
          </div>
        )}
      </motion.div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-stone-200" />
      ) : error ? (
        <div className="flex flex-col items-center rounded-2xl border border-red-200 bg-red-50 py-14 text-center">
          <AlertCircle className="h-10 w-10 text-red-400" />
          <p className="mt-3 font-semibold text-red-700">{error}</p>
          <button onClick={load} className="mt-4 rounded-full bg-red-600 px-6 py-2 text-sm font-semibold text-white hover:bg-red-700">
            Retry
          </button>
        </div>
      ) : !profile ? (
        /* No profile yet → create */
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-stone-300 bg-white py-16 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
            <UserRound className="h-7 w-7" />
          </span>
          <p className="mt-4 text-lg font-bold text-green-950">No labour profile yet</p>
          <p className="mt-1 max-w-sm text-sm text-stone-500">
            Create your labour profile so farmers can find your skills and book you for work.
          </p>
          <Link
            to={`${base}/labour/new`}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-green-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-green-800"
          >
            <Plus className="h-4 w-4" /> Create Profile
          </Link>
        </div>
      ) : (
        /* Profile card */
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm"
        >
          <div className="flex flex-col gap-6 p-6 sm:flex-row">
            {/* Photo */}
            <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-blue-800 to-blue-950">
              {profile.image ? (
                <img src={profile.image} alt={profile.fullName} className="h-full w-full object-cover" />
              ) : (
                <UserRound className="h-12 w-12 text-blue-300/60" />
              )}
            </div>

            {/* Info */}
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl font-bold text-green-950">{profile.fullName}</h2>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${profile.availability ? 'bg-green-100 text-green-700' : 'bg-stone-200 text-stone-500'}`}>
                  {profile.availability ? 'Available' : 'Unavailable'}
                </span>
              </div>

              {skills.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {skills.map((s) => (
                    <span key={s} className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                      {s}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                <div>
                  <p className="text-xs text-stone-400">Daily wage</p>
                  <p className="font-bold text-green-800">₹{profile.dailyWage}</p>
                </div>
                <div>
                  <p className="text-xs text-stone-400">Experience</p>
                  <p className="font-bold text-green-950">{profile.experienceYears || 0} yrs</p>
                </div>
                <div>
                  <p className="text-xs text-stone-400">Location</p>
                  <p className="font-bold text-green-950">{profile.location}</p>
                </div>
                <div>
                  <p className="text-xs text-stone-400">Phone</p>
                  <p className="font-bold text-green-950">{profile.phone || '—'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Availability toggle */}
          <div className="flex items-center justify-between border-t border-stone-100 bg-stone-50 px-6 py-4">
            <div className="flex items-center gap-3">
              {profile.availability ? (
                <ToggleRight className="h-8 w-8 text-green-600" />
              ) : (
                <ToggleLeft className="h-8 w-8 text-stone-400" />
              )}
              <div>
                <p className="text-sm font-semibold text-stone-700">
                  {profile.availability ? 'Visible to farmers' : 'Hidden from farmers'}
                </p>
                <p className="text-xs text-stone-400">
                  {profile.availability
                    ? 'Farmers can see and book your profile.'
                    : 'Your profile is hidden from the marketplace.'}
                </p>
              </div>
            </div>
            <button
              onClick={toggleAvailability}
              disabled={toggling}
              className={`relative h-7 w-12 rounded-full transition-colors disabled:opacity-50 ${profile.availability ? 'bg-green-600' : 'bg-stone-300'}`}
              role="switch"
              aria-checked={profile.availability}
            >
              <span
                className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${profile.availability ? 'left-[22px]' : 'left-0.5'}`}
              />
            </button>
          </div>
        </motion.div>
      )}

      {/* Delete confirmation */}
      {confirmDelete && profile && (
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
            <h3 className="mt-4 text-center text-lg font-bold text-green-950">Delete Profile?</h3>
            <p className="mt-2 text-center text-sm text-stone-600">
              Your labour profile will be permanently removed and farmers won't be able to book you.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setConfirmDelete(false)}
                className="flex-1 rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default MyLabour
