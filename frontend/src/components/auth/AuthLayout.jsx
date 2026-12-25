import { motion } from 'framer-motion'
import { Sprout } from 'lucide-react'
import { Link } from 'react-router-dom'

// Shared split-screen layout for Login and Register pages.
// Left: branding + agriculture image. Right: the form (children).
function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="flex min-h-screen bg-stone-50">
      {/* Left panel - branding & image (hidden on mobile) */}
      <div className="relative hidden w-1/2 overflow-hidden lg:block">
        <img
          src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200&q=80"
          alt="Golden wheat field at sunset"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-green-950/85 via-green-900/40 to-green-900/20" />

        <div className="relative z-10 flex h-full flex-col justify-between p-12">
          <Link to="/" className="flex items-center gap-2 w-fit">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-white backdrop-blur-sm">
              <Sprout className="h-6 w-6" />
            </span>
            <span className="text-2xl font-bold tracking-tight text-white">
              The FarmEasy
            </span>
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <h2 className="max-w-md text-4xl font-bold leading-tight text-white">
              Empowering Farmers.
              <br />
              <span className="text-green-300">Simplifying Agriculture.</span>
            </h2>
            <p className="mt-4 max-w-md text-green-100/80">
              Equipment rental, skilled labour, weather updates, AI plant
              disease detection and government schemes — one trusted platform.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Right panel - form */}
      <div className="flex w-full flex-col justify-center px-6 py-12 lg:w-1/2 lg:px-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mx-auto w-full max-w-md"
        >
          {/* Mobile logo */}
          <Link to="/" className="mb-8 flex items-center gap-2 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-800 text-white">
              <Sprout className="h-6 w-6" />
            </span>
            <span className="text-xl font-bold text-green-900">The FarmEasy</span>
          </Link>

          <h1 className="text-3xl font-bold text-green-950">{title}</h1>
          <p className="mt-2 text-stone-600">{subtitle}</p>

          <div className="mt-8">{children}</div>
        </motion.div>
      </div>
    </div>
  )
}

export default AuthLayout
