import { motion } from 'framer-motion'
import { Link, useParams } from 'react-router-dom'
import {
  Package, CalendarClock, Bell, Plus, ArrowRight, Activity,
} from 'lucide-react'
import StatCard from '../../components/dashboard/StatCard'

function MerchantOverview() {
  const { role } = useParams()
  const base = `/dashboard/${role}`

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl bg-gradient-to-r from-amber-700 to-amber-500 p-8 text-white shadow-lg sm:p-10"
      >
        <p className="text-sm font-semibold uppercase tracking-widest text-amber-200">
          Welcome back!
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Hello, Equipment Owner 👋</h1>
        <p className="mt-3 max-w-xl text-amber-100/90">
          Manage your equipment listings, respond to booking requests and grow
          your rental business on FarmEasy.
        </p>
      </motion.div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Package} title="My Equipment" hint="Listed items" accent="amber" />
        <StatCard icon={CalendarClock} title="Booking Requests" hint="Awaiting response" accent="blue" />
        <StatCard icon={Activity} title="Active Bookings" hint="Currently rented out" accent="green" />
        <StatCard icon={Bell} title="Unread Notifications" hint="New alerts" accent="purple" />
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="text-lg font-bold text-green-950">Quick Actions</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            to={`${base}/equipment`}
            className="group flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-amber-500 hover:shadow-md"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 transition-colors group-hover:bg-amber-600 group-hover:text-white">
              <Plus className="h-5 w-5" />
            </span>
            <span className="text-sm font-semibold text-stone-700 group-hover:text-amber-800">
              Add Equipment
            </span>
          </Link>
          <Link
            to={`${base}/equipment`}
            className="group flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-amber-500 hover:shadow-md"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 transition-colors group-hover:bg-amber-600 group-hover:text-white">
              <Package className="h-5 w-5" />
            </span>
            <span className="text-sm font-semibold text-stone-700 group-hover:text-amber-800">
              My Equipment
            </span>
          </Link>
          <Link
            to={`${base}/bookings`}
            className="group flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-amber-500 hover:shadow-md"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 transition-colors group-hover:bg-amber-600 group-hover:text-white">
              <CalendarClock className="h-5 w-5" />
            </span>
            <span className="text-sm font-semibold text-stone-700 group-hover:text-amber-800">
              Booking Requests
            </span>
          </Link>
          <Link
            to={`${base}/notifications`}
            className="group flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-amber-500 hover:shadow-md"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 transition-colors group-hover:bg-amber-600 group-hover:text-white">
              <Bell className="h-5 w-5" />
            </span>
            <span className="text-sm font-semibold text-stone-700 group-hover:text-amber-800">
              Notifications
            </span>
          </Link>
        </div>
      </div>

      {/* Lower grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent activity */}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <h3 className="font-bold text-green-950">Recent Activity</h3>
          <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-stone-300 py-10 text-center">
            <Activity className="h-10 w-10 text-stone-300" />
            <p className="mt-3 text-sm font-medium text-stone-500">No recent activity</p>
            <p className="text-xs text-stone-400">Booking requests and equipment updates will appear here.</p>
          </div>
        </div>

        {/* Booking requests */}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-green-950">Pending Requests</h3>
            <Link to={`${base}/bookings`} className="flex items-center gap-1 text-sm font-medium text-green-700 hover:underline">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-stone-300 py-10 text-center">
            <CalendarClock className="h-10 w-10 text-stone-300" />
            <p className="mt-3 text-sm font-medium text-stone-500">No pending requests</p>
            <p className="text-xs text-stone-400">When farmers book your equipment, requests appear here.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MerchantOverview
