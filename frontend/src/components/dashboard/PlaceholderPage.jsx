import { useParams, useLocation, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Construction, ArrowLeft, Bell } from 'lucide-react'
import { SUB_PAGES, MENUS } from '../../config/dashboardConfig'

// Generic placeholder for dashboard sub-pages.
// Every sidebar link lands here until the real feature is built -
// clearly labelled, never a dead button.
function PlaceholderPage() {
  const { role } = useParams()
  const { pathname } = useLocation()
  const slug = pathname.split('/').filter(Boolean).pop() || 'overview'

  // Find this page's title in the role's menu (falls back to SUB_PAGES)
  const menuItem = (MENUS[role] || []).find((m) => m.slug === slug)
  const info = SUB_PAGES[slug] || {}
  const title = menuItem?.label || info.title || 'Page'
  const description = info.description || 'This section is under development.'

  const base = `/dashboard/${role}`

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-3xl"
    >
      <div className="rounded-3xl border border-dashed border-stone-300 bg-white p-10 text-center shadow-sm sm:p-14">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
          <Construction className="h-8 w-8" />
        </span>
        <h1 className="mt-6 text-3xl font-bold text-green-950">{title}</h1>
        <p className="mx-auto mt-3 max-w-md text-stone-600">{description}</p>

        <div className="mx-auto mt-6 flex max-w-sm items-center justify-center gap-3 rounded-2xl bg-stone-50 p-4 text-left text-sm">
          <Bell className="h-5 w-5 shrink-0 text-green-600" />
          <p className="text-stone-500">
            This page will connect to the live backend API in the integration
            phase. For now it is a labelled placeholder.
          </p>
        </div>

        <Link
          to={base}
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-green-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-800"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Overview
        </Link>
      </div>
    </motion.div>
  )
}

export default PlaceholderPage
