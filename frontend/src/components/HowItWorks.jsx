import { motion } from 'framer-motion'
import { UserPlus, Compass, LineChart } from 'lucide-react'

const steps = [
  {
    icon: UserPlus,
    number: '01',
    title: 'Create Your Account',
    text: 'Sign up as a farmer, equipment owner, labourer or admin in under a minute.',
    note: 'Role-based dashboard setup',
  },
  {
    icon: Compass,
    number: '02',
    title: 'Explore Services',
    text: 'Browse equipment, labourers, schemes, weather and farming guides tailored to you.',
    note: 'Filtered for your region',
  },
  {
    icon: LineChart,
    number: '03',
    title: 'Manage Your Farm',
    text: 'Book what you need, track requests, get AI disease diagnosis and stay updated.',
    note: 'Real-time updates & alerts',
  },
]

function HowItWorks() {
  return (
    <section className="relative overflow-hidden bg-forest-950 py-20 text-white md:py-28">
      {/* Subtle terraced farmland contour texture */}
      <div className="bg-contour-dark pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl"
        >
          <div className="flex items-center gap-3">
            <span className="h-0.5 w-8 bg-sprout-400" />
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sprout-300">
              How It Works
            </p>
          </div>
          <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight md:text-5xl">
            From sign-up to harvest in three clear steps
          </h2>
          <p className="mt-4 text-base leading-relaxed text-forest-100/80">
            Simple enough for first-time smartphone users, structured enough to run
            your daily farm operations.
          </p>
        </motion.div>

        {/* Steps horizontal flow */}
        <div className="relative mt-16 grid gap-12 md:grid-cols-3 md:gap-10">
          {/* Connecting furrow line on desktop */}
          <div
            className="absolute left-0 right-0 top-[26px] hidden h-px bg-forest-800 md:block"
            aria-hidden="true"
          />

          {steps.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: i * 0.12 }}
              className="relative"
            >
              {/* Node + Number */}
              <div className="relative z-10 flex items-center gap-4">
                <span className="flex h-13 w-13 shrink-0 items-center justify-center rounded-lg border border-forest-700 bg-forest-900 text-sprout-400">
                  <step.icon className="h-6 w-6" strokeWidth={1.8} />
                </span>
                <span className="bg-forest-950 pr-3 text-sm font-bold tracking-[0.18em] text-sprout-400">
                  STEP {step.number}
                </span>
              </div>

              <h3 className="mt-7 text-xl font-semibold tracking-tight text-white">
                {step.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-forest-100/75 md:text-[15px]">
                {step.text}
              </p>
              <p className="mt-5 border-t border-forest-800 pt-3 text-xs font-medium text-sprout-300/90">
                {step.note}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default HowItWorks
