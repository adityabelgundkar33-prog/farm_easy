import { motion } from 'framer-motion'
import { Link, useParams } from 'react-router-dom'
import {
  Contact, CalendarCheck, Bell, ToggleLeft, ArrowRight, Briefcase,
} from 'lucide-react'
import StatCard from '../../components/dashboard/StatCard'

function LabourerOverview() {
  const { role } = useParams()
  const base = `/dashboard/${role}`

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl bg-gradient-to-r from-blue-800 to-blue-600 p-8 text-white shadow-lg sm:p-10"
      >
        <p className="text-sm font-semibold uppercase tracking-widest text-blue-200">
          Welcome back!
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Hello, Labourer 👋</h1>
        <p className="mt-3 max-w-xl text-blue-100/90">
          Keep your labour profile updated, manage your availability and accept
          booking requests from farmers near you.
        </p>
      </motion.div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Contact} title="My Labour Profile" hint="Skills & wage" accent="blue" />
        <StatCard icon={CalendarCheck} title="Booking Requests" hint="From farmers" accent="green" />
        <StatCard icon={Briefcase} title="Completed Jobs" hint="Work history" accent="amber" />
        <StatCard icon={Bell} title="Unread Notifications" hint="New alerts" accent="purple" />
      </div>

      {/* Profile status banner */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
            <Contact className="h-6 w-6" />
          </span>
          <div>
            <h3 className="font-bold text-green-950">Labour Profile</h3>
            <p className="text-sm text-stone-500">
              Complete your profile so farmers can find and book you.
            </p>
          </div>
        </div>
        <Link
          to={`${base}/labour-profile`}
          className="shrink-0 rounded-full bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
        >
          Set Up Profile
        </Link>
      </div>

      {/* Lower grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Availability */}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-green-950">Availability</h3>
            <Link to={`${base}/availability`} className="flex items-center gap-1 text-sm font-medium text-green-700 hover:underline">
              Manage <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-6 flex items-center justify-between rounded-xl bg-stone-50 p-5">
            <div className="flex items-center gap-3">
              <ToggleLeft className="h-8 w-8 text-stone-400" />
              <div>
                <p className="font-semibold text-stone-700">Currently Unavailable</p>
                <p className="text-xs text-stone-400">Toggle to accept new bookings</p>
              </div>
            </div>
            <span className="rounded-full bg-stone-200 px-3 py-1 text-xs font-bold text-stone-500">
              OFF
            </span>
          </div>
        </div>

        {/* Recent requests */}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-green-950">Recent Requests</h3>
            <Link to={`${base}/bookings`} className="flex items-center gap-1 text-sm font-medium text-green-700 hover:underline">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-stone-300 py-10 text-center">
            <CalendarCheck className="h-10 w-10 text-stone-300" />
            <p className="mt-3 text-sm font-medium text-stone-500">No booking requests</p>
            <p className="text-xs text-stone-400">Farmers' booking requests will appear here.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LabourerOverview
