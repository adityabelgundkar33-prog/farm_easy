import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Search, MapPin, SlidersHorizontal, Tractor, LogIn, AlertCircle,
  Loader2, PackageX,
} from 'lucide-react'
import { getEquipment } from '../../services/equipmentService'
import { useAuth } from '../../context/AuthContext'
import EquipmentCard from '../../components/EquipmentCard'

// Marketplace browse page. All equipment routes require a JWT (backend
// uses `protect` on every route), so unauthenticated users see a login prompt.
function EquipmentMarketplace() {
  const { role } = useParams()
  const navigate = useNavigate()
  const { isLoggedIn } = useAuth()
  const base = `/dashboard/${role}`

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Filters - the backend has no query params, so filtering is client-side
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [location, setLocation] = useState('')
  const [maxPrice, setMaxPrice] = useState('')

  useEffect(() => {
    if (!isLoggedIn) {
      setLoading(false)
      return
    }
    let cancelled = false
    setLoading(true)
    getEquipment()
      .then((res) => {
        if (!cancelled) setItems(res.data || [])
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Failed to load equipment')
        }
      })
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [isLoggedIn])

  const categories = useMemo(
    () => [...new Set(items.map((i) => i.category).filter(Boolean))].sort(),
    [items]
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((item) => {
      if (q && !(`${item.equipmentName} ${item.description} ${item.category}`.toLowerCase().includes(q)))
        return false
      if (category && item.category !== category) return false
      if (location && !item.location?.toLowerCase().includes(location.toLowerCase()))
        return false
      if (maxPrice !== '' && Number(item.pricePerDay) > Number(maxPrice)) return false
      return true
    })
  }, [items, query, category, location, maxPrice])

  const clearFilters = () => {
    setQuery(''); setCategory(''); setLocation(''); setMaxPrice('')
  }

  /* ---------- Not logged in ---------- */
  if (!isLoggedIn) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-green-100 text-green-700">
          <LogIn className="h-8 w-8" />
        </span>
        <h1 className="mt-6 text-3xl font-bold text-green-950">Login Required</h1>
        <p className="mt-3 text-stone-600">
          Please log in to browse available farm equipment.
        </p>
        <button
          onClick={() => navigate('/login')}
          className="mt-6 rounded-full bg-green-700 px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-800"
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
          Find the Right Equipment for Your Farm
        </h1>
        <p className="mt-2 text-stone-600">
          Browse rental equipment listed by trusted owners near you.
        </p>
      </motion.div>

      {/* Search + filters */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {/* Search */}
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search equipment..."
              className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition-colors focus:border-green-600 focus:ring-2 focus:ring-green-600/20"
            />
          </div>

          {/* Category */}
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

          {/* Location */}
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location"
              className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition-colors focus:border-green-600 focus:ring-2 focus:ring-green-600/20"
            />
          </div>

          {/* Max price */}
          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max ₹/day"
            className="rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm outline-none transition-colors focus:border-green-600 focus:ring-2 focus:ring-green-600/20"
          />
        </div>

        <div className="mt-3 flex items-center justify-between">
          <p className="flex items-center gap-1.5 text-xs text-stone-400">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {filtered.length} of {items.length} items · filters apply instantly
          </p>
          {(query || category || location || maxPrice !== '') && (
            <button
              onClick={clearFilters}
              className="text-xs font-semibold text-green-700 hover:underline"
            >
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
              <div className="h-44 bg-stone-200" />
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
          <button
            onClick={() => window.location.reload()}
            className="mt-4 rounded-full bg-red-600 px-6 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-stone-300 bg-white py-16 text-center">
          <PackageX className="h-12 w-12 text-stone-300" />
          <p className="mt-4 font-semibold text-stone-600">
            {items.length === 0 ? 'No equipment listed yet' : 'No equipment matches your filters'}
          </p>
          <p className="mt-1 text-sm text-stone-400">
            {items.length === 0
              ? 'Equipment owners can add listings from their dashboard.'
              : 'Try adjusting your search or filters.'}
          </p>
          {items.length > 0 && (
            <button
              onClick={clearFilters}
              className="mt-4 rounded-full bg-green-700 px-6 py-2 text-sm font-semibold text-white hover:bg-green-800"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <EquipmentCard
              key={item._id}
              item={item}
              to={`${base}/equipment/${item._id}`}
            />
          ))}
        </div>
      )}

      {/* Footer note */}
      <div className="flex items-center gap-2 text-xs text-stone-400">
        <Loader2 className="hidden" />
        <Tractor className="h-4 w-4" />
        Showing real listings from the FarmEasy backend.
        {role === 'equipment_owner' && (
          <Link to={`${base}/equipment`} className="ml-2 font-semibold text-amber-700 hover:underline">
            Manage your equipment →
          </Link>
        )}
      </div>
    </div>
  )
}

export default EquipmentMarketplace
