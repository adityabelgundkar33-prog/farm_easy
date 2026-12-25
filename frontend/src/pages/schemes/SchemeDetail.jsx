import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft, MapPin, Landmark, ExternalLink, AlertCircle,
  ClipboardList, FileText, ListChecks, CalendarClock, BadgeCheck,
} from 'lucide-react'
import { getSchemeById } from '../../services/schemeService'

// Scheme detail page - shows every field the backend returns.
// "Visit Official Website" opens the real officialWebsite URL in a new tab.
function SchemeDetail() {
  const { role, id } = useParams()
  const base = `/dashboard/${role}`

  const [scheme, setScheme] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    getSchemeById(id)
      .then((res) => { if (!cancelled) setScheme(res.data) })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || 'Failed to load scheme')
      })
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [id])

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl animate-pulse space-y-4">
        <div className="h-6 w-40 rounded bg-stone-200" />
        <div className="h-72 rounded-2xl bg-stone-200" />
      </div>
    )
  }

  if (error || !scheme) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-red-400" />
        <h1 className="mt-4 text-2xl font-bold text-green-950">Scheme not found</h1>
        <p className="mt-2 text-stone-600">{error || 'This scheme may have been removed or deactivated.'}</p>
        <Link
          to={`${base}/schemes`}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Schemes
        </Link>
      </div>
    )
  }

  const docs = Array.isArray(scheme.requiredDocuments) ? scheme.requiredDocuments : []

  const sections = [
    { key: 'eligibility', label: 'Eligibility Criteria', icon: BadgeCheck, text: scheme.eligibility },
    { key: 'benefits', label: 'Benefits', icon: ListChecks, text: scheme.benefits },
    { key: 'process', label: 'Application Process', icon: CalendarClock, text: scheme.applicationProcess },
  ]

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        to={`${base}/schemes`}
        className="inline-flex items-center gap-2 text-sm font-medium text-stone-500 hover:text-green-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Schemes
      </Link>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl bg-gradient-to-br from-green-800 to-green-950 p-8 text-white shadow-lg"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-green-200 backdrop-blur">
              <Landmark className="h-3.5 w-3.5" /> Government Scheme
            </span>
            <h1 className="mt-4 text-3xl font-bold">{scheme.schemeName}</h1>
            <div className="mt-3 flex flex-wrap gap-3 text-sm text-green-100">
              {scheme.category && (
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">{scheme.category}</span>
              )}
              {scheme.state && (
                <span className="flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                  <MapPin className="h-3.5 w-3.5" /> {scheme.state}
                </span>
              )}
              {!scheme.isActive && (
                <span className="rounded-full bg-red-500/80 px-3 py-1 text-xs font-bold">Inactive</span>
              )}
            </div>
          </div>
          <span className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 backdrop-blur sm:flex">
            <Landmark className="h-7 w-7" />
          </span>
        </div>
      </motion.div>

      {/* Description */}
      {scheme.description && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
        >
          <h2 className="flex items-center gap-2 font-bold text-green-950">
            <FileText className="h-5 w-5 text-green-700" /> About this scheme
          </h2>
          <p className="mt-3 leading-relaxed text-stone-600">{scheme.description}</p>
        </motion.div>
      )}

      {/* Detail sections */}
      <div className="space-y-4">
        {sections.map(({ key, label, icon: Icon, text }, i) => (
          text ? (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 + i * 0.05 }}
              className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
            >
              <h2 className="flex items-center gap-2 font-bold text-green-950">
                <Icon className="h-5 w-5 text-green-700" /> {label}
              </h2>
              <p className="mt-3 whitespace-pre-line leading-relaxed text-stone-600">{text}</p>
            </motion.div>
          ) : null
        ))}

        {/* Required documents */}
        {docs.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
          >
            <h2 className="flex items-center gap-2 font-bold text-green-950">
              <ClipboardList className="h-5 w-5 text-green-700" /> Required Documents
            </h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {docs.map((doc, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-stone-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-600" /> {doc}
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </div>

      {/* Official website CTA */}
      {scheme.officialWebsite && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="rounded-2xl border border-green-200 bg-green-50 p-6"
        >
          <p className="text-sm text-stone-600">
            Ready to apply? Visit the official portal for this scheme.
          </p>
          <a
            href={scheme.officialWebsite}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-green-700 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-green-800"
          >
            <ExternalLink className="h-4 w-4" /> Visit Official Website
          </a>
          <p className="mt-3 break-all text-xs text-stone-400">{scheme.officialWebsite}</p>
        </motion.div>
      )}
    </div>
  )
}

export default SchemeDetail
