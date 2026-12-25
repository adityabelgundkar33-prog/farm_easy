import { useEffect, useMemo, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Search, MapPin, Landmark, LogIn, AlertCircle, Loader2, FileX,
} from 'lucide-react'
import { getSchemes } from '../../services/schemeService'
import { useAuth } from '../../context/AuthContext'
import SchemeCard from '../../components/SchemeCard'

// Farmer-facing schemes discovery portal.
// Uses the backend's server-side ?search=, ?category=, ?state= filters.
function SchemesPortal() {
  const { role } = useParams()
  const navigate = useNavigate()
  const { isLoggedIn } = useAuth()
  const base = `/dashboard/${role}`

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Filters → sent to backend as query params
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [state, setState] = useState('')

  // Debounce text inputs so we don't fire a request per keystroke
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [debouncedState, setDebouncedState] = useState('')
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 400)
    return () => clearTimeout(t)
  }, [search])
  useEffect(() => {
    const t = setTimeout(() => setDebouncedState(state.trim()), 400)
    return () => clearTimeout(t)
  }, [state])

  useEffect(() => {
    if (!isLoggedIn) {
      setLoading(false)
      return
    }
    let cancelled = false
    setLoading(true)
    getSchemes({
      search: debouncedSearch || undefined,
      category: category || undefined,
      state: debouncedState || undefined,
    })
      .then((res) => { if (!cancelled) setItems(res.data || []) })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || 'Failed to load schemes')
      })
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [isLoggedIn, debouncedSearch, category, debouncedState])

  // Distinct categories/states from loaded data for the dropdowns
  const categories = useMemo(
    () => [...new Set(items.map((s) => s.category).filter(Boolean))].sort(),
    [items]
  )
  const states = useMemo(
    () => [...new Set(items.map((s) => s.state).filter(Boolean))].sort(),
    [items]
  )

  const clearFilters = () => { setSearch(''); setCategory(''); setState('') }

  if (!isLoggedIn) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-green-100 text-green-700">
          <LogIn className="h-8 w-8" />
        </span>
        <h1 className="mt-6 text-3xl font-bold text-green-950">Login Required</h1>
        <p className="mt-3 text-stone-600">Please log in to discover government schemes for farmers.</p>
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
        <h1 className="text-3xl font-bold text-green-950">
          Discover Government Schemes for Farmers
        </h1>
        <p className="mt-2 text-stone-600">
          Subsidies, insurance, credit and welfare programs — all in one place.
        </p>
      </motion.div>

      {/* Filters (server-side via backend query params) */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
      >
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search scheme name..."
              className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition-colors focus:border-green-600 focus:ring-2 focus:ring-green-600/20"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-700 outline-none transition-colors focus:border-green-600"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={state}
              onChange={(e) => setState(e.target.value)}
              placeholder="State (e.g. Maharashtra)"
              list="scheme-states"
              className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition-colors focus:border-green-600 focus:ring-2 focus:ring-green-600/20"
            />
            <datalist id="scheme-states">
              {states.map((s) => <option key={s} value={s} />)}
            </datalist>
          </div>
        </div>

        {(search || category || state) && (
          <div className="mt-3 flex justify-end">
            <button onClick={clearFilters} className="text-xs font-semibold text-green-700 hover:underline">
              Clear filters
            </button>
          </div>
        )}
      </motion.div>

      {/* Content */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="animate-pulse rounded-2xl border border-stone-200 bg-white p-6">
              <div className="h-12 w-12 rounded-xl bg-stone-200" />
              <div className="mt-4 h-5 w-3/4 rounded bg-stone-200" />
              <div className="mt-3 h-3 w-full rounded bg-stone-100" />
              <div className="mt-2 h-3 w-2/3 rounded bg-stone-100" />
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
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-stone-300 bg-white py-16 text-center">
          <FileX className="h-12 w-12 text-stone-300" />
          <p className="mt-4 font-semibold text-stone-600">
            {search || category || state ? 'No schemes match your filters' : 'No active schemes yet'}
          </p>
          <p className="mt-1 text-sm text-stone-400">
            {search || category || state
              ? 'Try a different search term or clear the filters.'
              : 'Government schemes published by the admin will appear here.'}
          </p>
          {(search || category || state) && (
            <button onClick={clearFilters} className="mt-4 rounded-full bg-green-700 px-6 py-2 text-sm font-semibold text-white hover:bg-green-800">
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((scheme) => (
            <SchemeCard
              key={scheme._id}
              scheme={scheme}
              to={`${base}/schemes/${scheme._id}`}
            />
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 text-xs text-stone-400">
        <Loader2 className="hidden" />
        <Landmark className="h-4 w-4" />
        Showing active schemes from the FarmEasy backend.
      </div>
    </div>
  )
}

export default SchemesPortal
