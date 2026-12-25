import { motion } from 'framer-motion'
import { Link, useParams } from 'react-router-dom'
import {
  Users, Landmark, BookOpen, ClipboardCheck, ArrowRight, Settings,
} from 'lucide-react'
import StatCard from '../../components/dashboard/StatCard'

function AdminOverview() {
  const { role } = useParams()
  const base = `/dashboard/${role}`

  const quickLinks = [
    { slug: 'schemes', label: 'Manage Schemes', icon: Landmark, desc: 'Add, edit or remove government schemes' },
    { slug: 'information', label: 'Information Hub', icon: BookOpen, desc: 'Publish and manage farming articles' },
    { slug: 'reviews', label: 'Disease Reviews', icon: ClipboardCheck, desc: 'Expert-review flagged plant reports' },
  ]

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl bg-gradient-to-r from-purple-800 to-purple-600 p-8 text-white shadow-lg sm:p-10"
      >
        <p className="text-sm font-semibold uppercase tracking-widest text-purple-200">
          Admin Panel
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Platform Overview</h1>
        <p className="mt-3 max-w-xl text-purple-100/90">
          Manage government schemes, information articles and plant disease
          expert reviews across FarmEasy.
        </p>
      </motion.div>

      {/* Stat cards — placeholders until user-management API exists */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Users} title="Total Users" hint="All registered accounts" accent="blue" />
        <StatCard icon={Landmark} title="Active Schemes" hint="Published to farmers" accent="green" />
        <StatCard icon={BookOpen} title="Articles" hint="Information hub posts" accent="amber" />
        <StatCard icon={ClipboardCheck} title="Pending Reviews" hint="Awaiting expert review" accent="purple" />
      </div>

      {/* Management cards */}
      <div>
        <h2 className="text-lg font-bold text-green-950">Manage</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {quickLinks.map((item) => (
            <Link
              key={item.slug}
              to={`${base}/${item.slug}`}
              className="group rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-purple-400 hover:shadow-md"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 text-purple-700 transition-colors group-hover:bg-purple-700 group-hover:text-white">
                <item.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-bold text-green-950">{item.label}</h3>
              <p className="mt-1 text-sm text-stone-600">{item.desc}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-purple-700">
                Open <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* System note */}
      <div className="flex items-start gap-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <Settings className="mt-0.5 h-6 w-6 shrink-0 text-stone-400" />
        <div>
          <h3 className="font-bold text-green-950">Admin notes</h3>
          <p className="mt-1 text-sm text-stone-600">
            User management (list/search users) is not yet available in the
            backend — a users API will be added in a future task. All counts
            above are placeholders until APIs are connected.
          </p>
        </div>
      </div>
    </div>
  )
}

export default AdminOverview
