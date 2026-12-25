import { Link } from 'react-router-dom'
import { MapPin, ArrowRight, Landmark, Sprout, Tractor, Droplets, GraduationCap, HeartPulse } from 'lucide-react'

// Category → icon element mapping for visual interest.
// Returns a JSX element (not a component) to satisfy react/static-components.
function iconFor(category) {
  const key = (category || '').toLowerCase()
  const cls = 'h-6 w-6'
  if (key.includes('irrigation')) return <Droplets className={cls} />
  if (key.includes('crop')) return <Sprout className={cls} />
  if (key.includes('equipment')) return <Tractor className={cls} />
  if (key.includes('education')) return <GraduationCap className={cls} />
  if (key.includes('health')) return <HeartPulse className={cls} />
  return <Landmark className={cls} />
}

// Scheme card for the portal grid.
function SchemeCard({ scheme, to }) {
  const icon = iconFor(scheme.category)
  return (
    <Link
      to={to}
      className="group flex h-full flex-col rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-green-500 hover:shadow-lg"
    >
      <div className="flex items-start justify-between">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-700 transition-colors group-hover:bg-green-700 group-hover:text-white">
          {icon}
        </span>
        {scheme.state && (
          <span className="flex items-center gap-1 rounded-full bg-stone-100 px-3 py-1 text-[11px] font-semibold text-stone-500">
            <MapPin className="h-3 w-3" /> {scheme.state}
          </span>
        )}
      </div>

      <h3 className="mt-4 font-bold text-green-950 transition-colors group-hover:text-green-700">
        {scheme.schemeName}
      </h3>
      {scheme.description && (
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-stone-500">
          {scheme.description}
        </p>
      )}

      <div className="mt-auto pt-4">
        <div className="flex items-center justify-between">
          {scheme.category ? (
            <span className="rounded-full bg-green-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-green-700">
              {scheme.category}
            </span>
          ) : <span />}
          <span className="flex items-center gap-1 text-sm font-semibold text-green-700 opacity-0 transition-opacity group-hover:opacity-100">
            Details <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  )
}

export default SchemeCard
