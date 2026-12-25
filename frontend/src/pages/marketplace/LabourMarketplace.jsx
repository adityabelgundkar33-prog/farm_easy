import { useEffect, useMemo, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Search, MapPin, SlidersHorizontal, Users, LogIn, AlertCircle,
  Loader2, UserX,
} from 'lucide-react'
import { getLabour } from '../../services/labourService'
import { useAuth } from '../../context/AuthContext'
import LabourCard from '../../components/LabourCard'

// Labour marketplace browse page. All labour routes require a JWT.
// Location filter uses the backend's ?location= param; name/skills/wage
// filtering is client-side (backend has no params for those).
function LabourMarketplace() {
  const { role } = useParams()
  const navigate = useNavigate()
  const { isLoggedIn } = useAuth()
  const base = `/dashboard/${role}`

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Filters
  const [query, setQuery] = useState('')       // name / skills search
  const [skill, setSkill] = useState('')       // skill filter
  const [location, setLocation] = useState('') // uses backend ?location=
  const [maxWage, setMaxWage] = useState('')

  useEffect(() => {
    if (!isLoggedIn) {
      setLoading(false)
      return
    }
    let cancelled = false
    setLoading(true)
    getLabour({ location: location.trim() || undefined })
      .then((res) => {
        if (!cancelled) setItems(res.data || [])
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || 'Failed to load labourers')
      })
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [isLoggedIn, location]) // re-fetch when location changes (server-side filter)

  // Unique skills derived from comma-separated skills strings
  const skills = useMemo(() => {
    const set = new Set()
    items.forEach((i) =>
      (i.skills || '').split(',').forEach((s) => s.trim() && set.add(s.trim()))
    )
    return [...set].sort()
  }, [items])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((item) => {
      const haystack = `${item.fullName} ${item.skills} ${item.location}`.toLowerCase()
      if (q && !haystack.includes(q)) return false
      if (skill && !(item.skills || '').toLowerCase().includes(skill.toLowerCase())) return false
      if (maxWage !== '' && Number(item.dailyWage) > Number(maxWage)) return false
      return true
    })
  }, [items, query, skill, maxWage])

  const clearFilters = () => {
    setQuery(''); setSkill(''); setLocation(''); setMaxWage('')
  }

  if (!isLoggedIn) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
          <LogIn className="h-8 w-8" />
        </span>
        <h1 className="mt-6 text-3xl font-bold text-green-950">Login Required</h1>
        <p className="mt-3 text-stone-600">Please log in to find farm labour near you.</p>
        <button
          onClick={() => navigate('/login')}
          className="mt-6 rounded-full bg-green-700 px-8 py-3 text-sm font-semibold text-white hover:bg-green-800"
        >
          Go to Login
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Heading */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-green-950">Find Farm Labour</h1>
        <p className="mt-2 text-stone-600">
          Browse skilled workers available for sowing, harvesting and field work.
        </p>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or skill..."
              className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition-colors focus:border-green-600 focus:ring-2 focus:ring-green-600/20"
            />
          </div>

          <select
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
            className="rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-700 outline-none transition-colors focus:border-green-600"
          >
            <option value="">All skills</option>
            {skills.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location (server search)"
              className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition-colors focus:border-green-600 focus:ring-2 focus:ring-green-600/20"
            />
          </div>

          <input
            type="number"
            min="0"
            value={maxWage}
            onChange={(e) => setMaxWage(e.target.value)}
            placeholder="Max ₹/day"
            className="rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm outline-none transition-colors focus:border-green-600 focus:ring-2 focus:ring-green-600/20"
          />
        </div>

        <div className="mt-3 flex items-center justify-between">
          <p className="flex items-center gap-1.5 text-xs text-stone-400">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {filtered.length} of {items.length} workers · location search uses the backend
          </p>
          {(query || skill || location || maxWage !== '') && (
            <button onClick={clearFilters} className="text-xs font-semibold text-green-700 hover:underline">
              Clear filters
            </button>
          )}
        </div>
      </motion.div>

      {/* Content */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="animate-pulse overflow-hidden rounded-2xl border border-stone-200 bg-white">
              <div className="h-40 bg-stone-200" />
              <div className="space-y-3 p-5">
                <div className="h-4 w-2/3 rounded bg-stone-200" />
                <div className="h-3 w-full rounded bg-stone-100" />
                <div className="h-3 w-1/2 rounded bg-stone-100" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center rounded-2xl border border-red-200 bg-red-50 py-16 text-center">
          <AlertCircle className="h-10 w-10 text-red-400" />
          <p className="mt-3 font-semibold text-red-700">{error}</p>
          <button onClick={() => window.location.reload()} className="mt-4 rounded-full bg-red-600 px-6 py-2 text-sm font-semibold text-white hover:bg-red-700">
            Retry
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-stone-300 bg-white py-16 text-center">
          <UserX className="h-12 w-12 text-stone-300" />
          <p className="mt-4 font-semibold text-stone-600">
            {items.length === 0 ? 'No labourers listed yet' : 'No workers match your filters'}
          </p>
          <p className="mt-1 text-sm text-stone-400">
            {items.length === 0
              ? 'Labourers can register their profile from their dashboard.'
              : 'Try adjusting your search or filters.'}
          </p>
          {items.length > 0 && (
            <button onClick={clearFilters} className="mt-4 rounded-full bg-green-700 px-6 py-2 text-sm font-semibold text-white hover:bg-green-800">
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <LabourCard
              key={item._id}
              item={item}
              to={`${base}/labour/${item._id}`}
            />
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 text-xs text-stone-400">
        <Loader2 className="hidden" />
        <Users className="h-4 w-4" />
        Showing real labour profiles from the FarmEasy backend.
      </div>
    </div>
  )
}

export default LabourMarketplace
