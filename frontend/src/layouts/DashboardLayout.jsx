import { useState } from 'react'
import { Outlet, NavLink, useParams, Link, useNavigate } from 'react-router-dom'
import {
  Sprout, Menu, X, Search, ChevronDown, LayoutGrid, LogOut, User,
} from 'lucide-react'
import { MENUS, ROLES } from '../config/dashboardConfig'
import { useAuth } from '../context/AuthContext'
import NotificationBell from '../components/NotificationBell'

// Shared dashboard shell: collapsible sidebar + top navbar + routed content.
// The active role comes from the /dashboard/:role URL param (preview mode -
// real auth/role verification comes later).
function DashboardLayout() {
  const { role } = useParams()
  const menu = MENUS[role] || MENUS.farmer
  const roleInfo = ROLES[role] || ROLES.farmer

  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const { user, logout, isLoggedIn } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const base = `/dashboard/${role}`

  const sidebarContent = (
    <div className="flex h-full flex-col bg-green-950 text-green-100">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2 border-b border-green-900 px-5">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-green-600 text-white">
            <Sprout className="h-5 w-5" />
          </span>
          {!collapsed && (
            <span className="text-lg font-bold tracking-tight text-white">
              FarmEasy
            </span>
          )}
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto hidden rounded-lg p-1.5 text-green-300 hover:bg-green-900 lg:block"
          aria-label="Toggle sidebar"
        >
          {collapsed ? <Menu className="h-5 w-5" /> : <X className="h-5 w-5" />}
        </button>
      </div>

      {/* Role badge */}
      {!collapsed && (
        <div className="px-5 pb-3 pt-4">
          <span className="inline-block rounded-full bg-green-800 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-green-200">
            {roleInfo.label} view
          </span>
        </div>
      )}

      {/* Nav items */}
      <nav className="flex-1 overflow-y-auto px-3 py-2">
        <ul className="space-y-1">
          {menu.map((item) => (
            <li key={item.slug}>
              <NavLink
                to={item.slug === 'overview' ? base : `${base}/${item.slug}`}
                end={item.slug === 'overview'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-green-700 text-white'
                      : 'text-green-200/70 hover:bg-green-900 hover:text-white'
                  } ${collapsed ? 'justify-center px-2' : ''}`
                }
                title={collapsed ? item.label : undefined}
              >
                <item.icon className="h-5 w-5 shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Bottom: back to site */}
      <div className="border-t border-green-900 p-3">
        <Link
          to="/"
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-green-200/70 transition-colors hover:bg-green-900 hover:text-white ${collapsed ? 'justify-center px-2' : ''}`}
        >
          <LayoutGrid className="h-5 w-5 shrink-0" />
          {!collapsed && <span>Back to Website</span>}
        </Link>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-stone-50">
      {/* Desktop sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden border-r border-green-900 transition-all duration-300 lg:block ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 transition-transform duration-300 lg:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Main area */}
      <div
        className={`flex min-w-0 flex-1 flex-col transition-all duration-300 ${
          collapsed ? 'lg:ml-20' : 'lg:ml-64'
        }`}
      >
        {/* Top navbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-stone-200 bg-white/90 px-4 backdrop-blur-md sm:px-6">
          <button
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 text-stone-600 hover:bg-stone-100 lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Search */}
          <div className="relative hidden max-w-md flex-1 sm:block">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="search"
              placeholder="Search..."
              className="w-full rounded-full border border-stone-200 bg-stone-50 py-2 pl-10 pr-4 text-sm text-stone-800 placeholder-stone-400 transition-colors focus:border-green-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="ml-auto flex items-center gap-2">
            {/* Notifications */}
            <NotificationBell />

            {/* Profile menu */}
            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 transition-colors hover:bg-stone-100"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green-700 text-sm font-bold text-white">
                  {roleInfo.label.charAt(0)}
                </span>
                <span className="hidden text-sm font-medium text-stone-700 md:block">
                  {roleInfo.label}
                </span>
                <ChevronDown className="h-4 w-4 text-stone-400" />
              </button>

              {profileOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />
                  <div className="absolute right-0 z-20 mt-2 w-56 overflow-hidden rounded-xl border border-stone-200 bg-white shadow-xl">
                    <div className="border-b border-stone-100 px-4 py-3">
                      <p className="text-sm font-semibold text-green-950">
                        {isLoggedIn ? user?.fullName || 'User' : 'Guest'}
                      </p>
                      <p className="text-xs text-stone-500">
                        {isLoggedIn ? user?.email : 'Not logged in'}
                      </p>
                    </div>
                    {isLoggedIn && (
                      <>
                        <Link
                          to={`${base}/profile`}
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-stone-700 hover:bg-stone-50"
                        >
                          <User className="h-4 w-4" /> My Profile
                        </Link>
                        <Link
                          to="/dashboard"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-stone-700 hover:bg-stone-50"
                        >
                          <LayoutGrid className="h-4 w-4" /> Switch Role
                        </Link>
                      </>
                    )}
                    {isLoggedIn ? (
                      <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 border-t border-stone-100 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="h-4 w-4" /> Log Out
                      </button>
                    ) : (
                      <Link
                        to="/login"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 border-t border-stone-100 px-4 py-2.5 text-sm text-green-700 hover:bg-green-50"
                      >
                        <LogOut className="h-4 w-4" /> Log In
                      </Link>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout
