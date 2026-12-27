import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import ctaHarvest from '../assets/cta-harvest.jpg'

function CTA() {
  return (
    <section
      id="get-started"
      className="relative overflow-hidden bg-forest-950 py-24 md:py-28"
    >
      {/* Authentic terraced Indian fields background */}
      <img
        src={ctaHarvest}
        alt="Aerial view of sunlit green terraced Indian agricultural fields at dawn"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div
        className="absolute inset-0 bg-forest-950/75"
        aria-hidden="true"
      />
      <div
        className="bg-contour-dark pointer-events-none absolute inset-0"
        aria-hidden="true"
      />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.65 }}
        className="relative z-10 mx-auto max-w-3xl px-6 text-center"
      >
        <div className="mx-auto mb-5 flex w-fit items-center gap-3">
          <span className="h-0.5 w-8 bg-sprout-400" />
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sprout-300">
            Start Today
          </p>
          <span className="h-0.5 w-8 bg-sprout-400" />
        </div>

        <h2 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl md:text-5xl">
          Your Farming Journey Starts Here.
        </h2>

        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-forest-100/90 md:text-lg">
          Join thousands of farmers who trust FarmEasy for equipment, labour,
          weather, disease detection and government schemes.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/register"
            className="group inline-flex items-center gap-2 rounded-lg bg-sprout-400 px-8 py-4 text-sm font-semibold text-forest-950 transition-colors hover:bg-sprout-300"
          >
            Get Started — It&apos;s Free
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 rounded-lg border border-white/40 px-8 py-4 text-sm font-semibold text-white transition-colors hover:border-white/70 hover:bg-white/10"
          >
            Login to Account
          </Link>
        </div>
      </motion.div>
    </section>
  )
}

export default CTA
