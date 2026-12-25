import { motion } from 'framer-motion'
import { Smartphone, Wifi, ShieldCheck } from 'lucide-react'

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
    <section id="about" className="bg-stone-50 py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 lg:grid-cols-2">
        {/* Image side */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.7 }}
          className="relative"
        >
          <div className="overflow-hidden rounded-3xl shadow-2xl">
            <img
              src="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=1000&q=80"
              alt="Farmer operating a tractor in a field"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="absolute -bottom-6 -right-6 hidden rounded-2xl bg-green-800 px-6 py-4 text-white shadow-xl md:block">
            <p className="text-3xl font-bold">6+</p>
            <p className="text-sm text-green-200">Farming services</p>
          </div>
        </motion.div>

        {/* Text side */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.7 }}
        >
          <p className="text-sm font-semibold uppercase tracking-widest text-green-700">
            About FarmEasy
          </p>
          <h2 className="mt-3 text-4xl font-bold leading-tight text-green-950 md:text-5xl">
            Farming should be simpler, not harder.
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-stone-600">
            The FarmEasy connects farmers with everything they need — equipment
            on rent, skilled labour, weather forecasts, AI-powered plant disease
            detection, and government schemes they may be eligible for.
          </p>
          <p className="mt-4 text-lg leading-relaxed text-stone-600">
            Instead of searching multiple places and relying on middlemen,
            farmers get one trusted platform built specifically for Indian
            agriculture.
          </p>

          <ul className="mt-8 space-y-5">
            {points.map((point) => (
              <li key={point.title} className="flex items-start gap-4">
                <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700">
                  <point.icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-semibold text-green-950">{point.title}</h3>
                  <p className="text-sm text-stone-600">{point.text}</p>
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
