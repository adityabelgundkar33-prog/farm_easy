import { motion } from 'framer-motion'

// Reusable stat/overview card used across all role dashboards.
// `value` shows "—" until real API data is connected (no fake stats).
function StatCard({ icon: Icon, title, hint, accent = 'green' }) {
  const accents = {
    green: 'bg-green-100 text-green-700',
    amber: 'bg-amber-100 text-amber-700',
    blue: 'bg-blue-100 text-blue-700',
    purple: 'bg-purple-100 text-purple-700',
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="flex items-center justify-between">
        <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${accents[accent]}`}>
          <Icon className="h-5 w-5" />
        </span>
        <span className="rounded-full bg-stone-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-stone-400">
          Soon
        </span>
      </div>
      <p className="mt-4 text-3xl font-bold text-green-950">—</p>
      <p className="mt-1 text-sm font-semibold text-stone-700">{title}</p>
      {hint && <p className="mt-0.5 text-xs text-stone-400">{hint}</p>}
    </motion.div>
  )
}

export default StatCard
