import { useEffect, useMemo, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Search, BookOpen, LogIn, AlertCircle, Loader2, Newspaper,
} from 'lucide-react'
import { getArticles } from '../../services/informationService'
import { useAuth } from '../../context/AuthContext'
import ArticleCard from '../../components/ArticleCard'

const HERO_IMG =
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1600&q=80'

// Farmer-facing Information Hub - editorial knowledge portal.
// Uses backend server-side ?search= and ?category= filters.
function InfoHub() {
  const { role } = useParams()
  const navigate = useNavigate()
  const { isLoggedIn } = useAuth()
  const base = `/dashboard/${role}`

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 400)
    return () => clearTimeout(t)
  }, [search])

  useEffect(() => {
    if (!isLoggedIn) {
      setLoading(false)
      return
    }
    let cancelled = false
    setLoading(true)
    getArticles({
      search: debouncedSearch || undefined,
      category: category || undefined,
    })
      .then((res) => { if (!cancelled) setItems(res.data || []) })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || 'Failed to load articles')
      })
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [isLoggedIn, debouncedSearch, category])

  const categories = useMemo(
    () => [...new Set(items.map((a) => a.category).filter(Boolean))].sort(),
    [items]
  )

  const featured = items[0] // newest article = featured
  const rest = items.slice(1)

  const clearFilters = () => { setSearch(''); setCategory('') }

  if (!isLoggedIn) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-green-100 text-green-700">
          <LogIn className="h-8 w-8" />
        </span>
        <h1 className="mt-6 text-3xl font-bold text-green-950">Login Required</h1>
        <p className="mt-3 text-stone-600">Please log in to read farming guides and articles.</p>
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
    <div className="space-y-8">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl"
      >
        <img
          src={HERO_IMG}
          alt="Green farmland at sunrise"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-green-950/90 via-green-950/70 to-green-950/30" />
        <div className="relative p-8 sm:p-12">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-green-200 backdrop-blur">
            <BookOpen className="h-3.5 w-3.5" /> Information Hub
          </span>
          <h1 className="mt-4 max-w-xl text-3xl font-bold text-white sm:text-4xl">
            Knowledge That Helps Your Farm Grow
          </h1>
          <p className="mt-3 max-w-lg text-green-100/90">
            Practical guides on crops, soil, equipment and sustainable farming —
            written for farmers, by experts.
          </p>

          {/* Search */}
          <form
            onSubmit={(e) => e.preventDefault()}
            className="mt-6 flex max-w-md gap-2"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search articles..."
                className="w-full rounded-full border-0 bg-white py-3 pl-11 pr-4 text-sm shadow-lg outline-none focus:ring-2 focus:ring-green-400"
              />
            </div>
          </form>
        </div>
      </motion.div>

      {/* Category nav */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setCategory('')}
          className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
            !category ? 'bg-green-700 text-white' : 'bg-white text-stone-600 ring-1 ring-stone-200 hover:bg-stone-50'
          }`}
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(category === c ? '' : c)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              category === c ? 'bg-green-700 text-white' : 'bg-white text-stone-600 ring-1 ring-stone-200 hover:bg-stone-50'
            }`}
          >
            {c}
          </button>
        ))}
        {(search || category) && (
          <button onClick={clearFilters} className="ml-auto text-xs font-semibold text-green-700 hover:underline">
            Clear filters
          </button>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div className="space-y-6">
          <div className="h-64 animate-pulse rounded-2xl bg-stone-200" />
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-56 animate-pulse rounded-2xl bg-stone-200" />
            ))}
          </div>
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
          <Newspaper className="h-12 w-12 text-stone-300" />
          <p className="mt-4 font-semibold text-stone-600">
            {search || category ? 'No articles match your filters' : 'No published articles yet'}
          </p>
          <p className="mt-1 text-sm text-stone-400">
            {search || category
              ? 'Try a different search or clear the filters.'
              : 'Articles published by the admin will appear here.'}
          </p>
          {(search || category) && (
            <button onClick={clearFilters} className="mt-4 rounded-full bg-green-700 px-6 py-2 text-sm font-semibold text-white hover:bg-green-800">
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Featured article */}
          {featured && !search && !category && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <ArticleCard article={featured} to={`${base}/information/${featured._id}`} large />
            </motion.div>
          )}

          {/* Latest articles grid */}
          <div>
            <h2 className="text-lg font-bold text-green-950">
              {featured && !search && !category ? 'Latest Articles' : 'Articles'}
            </h2>
            <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {(featured && !search && !category ? rest : items).map((article, i) => (
                <motion.div
                  key={article._id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 + i * 0.04 }}
                >
                  <ArticleCard article={article} to={`${base}/information/${article._id}`} />
                </motion.div>
              ))}
            </div>
          </div>
        </>
      )}

      <p className="flex items-center gap-2 text-xs text-stone-400">
        <Loader2 className="hidden" />
        <BookOpen className="h-4 w-4" />
        Published articles from the FarmEasy Information Hub.
      </p>
    </div>
  )
}

export default InfoHub
