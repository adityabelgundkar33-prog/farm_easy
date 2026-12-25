import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Tractor, Package, Contact, ShieldCheck, ArrowRight, Sprout } from 'lucide-react'
import { ROLES } from '../../config/dashboardConfig'

const roleCards = [
  { role: 'farmer', icon: Sprout, gradient: 'from-green-700 to-green-900' },
  { role: 'equipment_owner', icon: Tractor, gradient: 'from-amber-600 to-amber-800' },
  { role: 'labourer', icon: Contact, gradient: 'from-blue-700 to-blue-900' },
  { role: 'admin', icon: ShieldCheck, gradient: 'from-purple-700 to-purple-900' },
]

// Landing page for /dashboard - lets you preview each role's dashboard.
// In production this will be replaced by role detection after login.
function RoleSelect() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-green-950 via-green-900 to-green-800 px-6 py-16">
      <div className="w-full max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-white backdrop-blur">
            <Package className="h-7 w-7" />
          </span>
          <h1 className="mt-6 text-4xl font-bold text-white">Choose a Dashboard</h1>
          <p className="mx-auto mt-3 max-w-lg text-green-100/80">
            Preview mode — pick a role to see its dashboard. Real role detection
            will happen automatically after login is connected.
          </p>
        </motion.div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {roleCards.map(({ role, icon: Icon, gradient }, i) => (
            <motion.div
              key={role}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.08 }}
            >
              <Link
                to={`/dashboard/${role}`}
                className={`group flex h-full items-center gap-5 rounded-2xl bg-gradient-to-br ${gradient} p-6 text-white shadow-lg transition-transform hover:-translate-y-1`}
              >
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
                  <Icon className="h-7 w-7" />
                </span>
                <div className="flex-1">
                  <h2 className="text-xl font-bold">{ROLES[role].label}</h2>
                  <p className="mt-1 text-sm text-white/75">{ROLES[role].description}</p>
                </div>
                <ArrowRight className="h-5 w-5 shrink-0 opacity-60 transition-transform group-hover:translate-x-1 group-hover:opacity-100" />
              </Link>
            </motion.div>
          ))}
        </div>

        <p className="mt-10 text-center">
          <Link to="/" className="text-sm font-medium text-green-200 hover:text-white hover:underline">
            ← Back to homepage
          </Link>
        </p>
      </div>
    </div>
  )
}

export default RoleSelect
