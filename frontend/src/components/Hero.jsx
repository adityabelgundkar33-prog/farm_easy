import { motion } from 'framer-motion'
import { ArrowRight, Tractor, Users, CloudSun, Landmark } from 'lucide-react'
import { Link } from 'react-router-dom'
import heroFarm from '../assets/hero-farm.jpg'

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: 'easeOut' },
  }),
}

const pillars = [
  { icon: Tractor, label: 'Equipment Rental' },
  { icon: Users, label: 'Skilled Labour' },
  { icon: CloudSun, label: 'Weather & AI Crop Care' },
  { icon: Landmark, label: 'Government Schemes' },
]

function Hero() {
  return (
    <section
      id="home"
      className="relative flex min-h-[92vh] flex-col justify-between overflow-hidden bg-forest-950"
    >
      {/* Authentic Indian farmland photograph */}
      <img
        src={heroFarm}
        alt="Lush green terraced Indian farmland at sunrise with distant hills"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Restrained directional forest-green scrim for crisp legibility */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-forest-950/90 via-forest-950/65 to-forest-950/20"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-forest-950/75 via-transparent to-forest-950/35"
        aria-hidden="true"
      />

      {/* Main hero content */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-6 pb-16 pt-32 md:pb-20 md:pt-40">
        <div className="max-w-3xl">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0}
            className="mb-6 flex items-center gap-3"
          >
            <span className="h-0.5 w-10 bg-sprout-400" />
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sprout-300 md:text-sm">
              The FarmEasy Platform
            </p>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={1}
            className="text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl"
          >
            Empowering Farmers.
            <br />
            <span className="text-sprout-300">Simplifying Agriculture.</span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={2}
            className="mt-6 max-w-xl text-base leading-relaxed text-forest-100/90 md:text-lg"
          >
            Rent farm equipment, find skilled labour, check weather, detect plant
            diseases with AI, and discover government schemes — all in one place.
          </motion.p>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={3}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <a
              href="#services"
              className="group inline-flex items-center gap-2 rounded-lg bg-sprout-400 px-7 py-3.5 text-sm font-semibold text-forest-950 transition-colors hover:bg-sprout-300"
            >
              Explore Services
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-lg border border-white/40 bg-forest-950/30 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:border-white/70 hover:bg-white/10"
            >
              Get Started
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Grounded bottom platform strip */}
      <div className="relative z-10 border-t border-white/15 bg-forest-950/65 backdrop-blur-sm">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-white/10 px-6 md:grid-cols-4 md:divide-y-0">
          {pillars.map((pillar) => (
            <a
              key={pillar.label}
              href="#services"
              className="flex items-center gap-3 py-4 pr-4 text-sm font-medium text-white/90 transition-colors hover:text-sprout-300 md:justify-center md:px-4 md:py-5"
            >
              <pillar.icon className="h-4 w-4 shrink-0 text-sprout-400" strokeWidth={2} />
              <span className="truncate">{pillar.label}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Hero
