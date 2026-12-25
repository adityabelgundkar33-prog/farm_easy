import { motion } from 'framer-motion'
import { ArrowRight, Sprout } from 'lucide-react'

function Featured() {
  return (
    <section id="information" className="bg-white py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          {/* Text */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.7 }}
          >
            <p className="text-sm font-semibold uppercase tracking-widest text-green-700">
              Featured
            </p>
            <h2 className="mt-3 text-4xl font-bold leading-tight text-green-950 md:text-5xl">
              Fresh from the field,
              <br />
              straight to your farm.
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-stone-600">
              Every service on FarmEasy is built on real agricultural data —
              verified listings, live weather, AI crop diagnosis and curated
              farming knowledge reviewed by experts.
            </p>
            <ul className="mt-8 space-y-4">
              {[
                'Verified equipment owners and labourers',
                'AI-assisted plant disease detection',
                'State-wise government scheme discovery',
              ].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <Sprout className="h-5 w-5 shrink-0 text-green-600" />
                  <span className="text-stone-700">{item}</span>
                </li>
              ))}
            </ul>
            <a
              href="#services"
              className="group mt-10 inline-flex items-center gap-2 rounded-full bg-green-800 px-8 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-green-700"
            >
              Explore the Platform
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
          </motion.div>

          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.7 }}
            className="relative"
          >
            <div className="overflow-hidden rounded-3xl shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=1000&q=80"
                alt="Fresh vegetables at a farm market"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="absolute -left-6 top-8 rounded-2xl bg-white/95 px-5 py-4 shadow-xl backdrop-blur">
              <p className="text-2xl font-bold text-green-800">100%</p>
              <p className="text-xs text-stone-500">Focused on farmers</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default Featured
