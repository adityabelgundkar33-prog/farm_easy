import { motion } from 'framer-motion'
import { Smartphone, Wifi, ShieldCheck } from 'lucide-react'
import aboutFarmer from '../assets/about-farmer.jpg'

const points = [
  {
    icon: Smartphone,
    title: 'Accessible Anywhere',
    text: 'Works on any phone or computer — no special hardware needed.',
  },
  {
    icon: Wifi,
    title: 'Real-Time Updates',
    text: 'Weather, booking status and scheme alerts updated instantly.',
  },
  {
    icon: ShieldCheck,
    title: 'Trusted & Secure',
    text: 'Verified users, secure logins and transparent pricing.',
  },
]

function Introduction() {
  return (
    <section id="about" className="relative bg-field-50 py-20 md:py-28">
      <div className="bg-furrow-light pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-12 lg:gap-16">
        {/* Editorial photo column */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.65 }}
          className="lg:col-span-5"
        >
          <div className="overflow-hidden rounded-xl border border-field-200 bg-white">
            <div className="aspect-[4/5] w-full overflow-hidden">
              <img
                src={aboutFarmer}
                alt="Indian farmer inspecting healthy green crop leaves in a field with a tractor in the background"
                className="h-full w-full object-cover object-top"
              />
            </div>
            {/* Clean integrated caption bar */}
            <div className="flex items-center justify-between border-t-4 border-sprout-400 bg-forest-900 px-6 py-4 text-white">
              <div>
                <p className="text-2xl font-bold leading-none text-sprout-300">6+</p>
                <p className="mt-1 text-xs font-medium text-forest-100/80">
                  Core farming services
                </p>
              </div>
              <p className="max-w-[190px] text-right text-xs leading-relaxed text-forest-100/75">
                Built specifically for Indian fields &amp; rural connectivity
              </p>
            </div>
          </div>
        </motion.div>

        {/* Narrative column */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.65, delay: 0.1 }}
          className="lg:col-span-7"
        >
          <div className="flex items-center gap-3">
            <span className="h-0.5 w-8 bg-sprout-500" />
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-forest-700">
              About FarmEasy
            </p>
          </div>

          <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-forest-950 md:text-5xl">
            Farming should be simpler, not harder.
          </h2>

          <p className="mt-6 text-base leading-relaxed text-soil-600 md:text-lg">
            The FarmEasy connects farmers with everything they need — equipment
            on rent, skilled labour, weather forecasts, AI-powered plant disease
            detection, and government schemes they may be eligible for.
          </p>
          <p className="mt-4 text-base leading-relaxed text-soil-600">
            Instead of searching multiple places and relying on middlemen,
            farmers get one trusted platform built specifically for Indian
            agriculture.
          </p>

          {/* Grounded 3-point strip */}
          <ul className="mt-10 grid gap-6 border-t border-field-200 pt-8 sm:grid-cols-3">
            {points.map((point) => (
              <li key={point.title} className="flex flex-col gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-forest-800 text-sprout-300">
                  <point.icon className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-forest-950">
                    {point.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-soil-600">
                    {point.text}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  )
}

export default Introduction
