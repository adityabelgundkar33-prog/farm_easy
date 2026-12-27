import { motion } from 'framer-motion'
import { ArrowRight, Sprout } from 'lucide-react'
import featuredCrop from '../assets/featured-crop.jpg'

const highlights = [
  'Verified equipment owners and labourers',
  'AI-assisted plant disease detection',
  'State-wise government scheme discovery',
]

function Featured() {
  return (
    <section id="information" className="border-t border-field-200 bg-white py-20 md:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-12 lg:gap-16">
        {/* Text column */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.65 }}
          className="lg:col-span-6"
        >
          <div className="flex items-center gap-3">
            <span className="h-0.5 w-8 bg-sprout-500" />
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-forest-700">
              Featured
            </p>
          </div>

          <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-forest-950 md:text-5xl">
            Fresh from the field,
            <br />
            straight to your farm.
          </h2>

          <p className="mt-5 text-base leading-relaxed text-soil-600 md:text-lg">
            Every service on FarmEasy is built on real agricultural data —
            verified listings, live weather, AI crop diagnosis and curated
            farming knowledge reviewed by experts.
          </p>

          <ul className="mt-8 divide-y divide-field-100 border-y border-field-100">
            {highlights.map((item) => (
              <li key={item} className="flex items-center gap-3.5 py-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-sprout-100 text-forest-800">
                  <Sprout className="h-4 w-4" strokeWidth={2} />
                </span>
                <span className="text-sm font-medium text-forest-950 md:text-[15px]">
                  {item}
                </span>
              </li>
            ))}
          </ul>

          <a
            href="#services"
            className="group mt-9 inline-flex items-center gap-2 rounded-lg bg-forest-800 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-forest-700"
          >
            Explore the Platform
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </a>
        </motion.div>

        {/* Image column */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.65, delay: 0.1 }}
          className="lg:col-span-6"
        >
          <div className="overflow-hidden rounded-xl border border-field-200 bg-field-50">
            <div className="aspect-[4/3] w-full overflow-hidden">
              <img
                src={featuredCrop}
                alt="Farmer's hands gently inspecting a healthy green crop leaf with morning dew"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex items-center justify-between px-6 py-4">
              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl font-bold text-forest-900">100%</span>
                <span className="text-sm font-medium text-soil-600">
                  Focused on farmers
                </span>
              </div>
              <span className="h-2 w-12 rounded-full bg-sprout-400" aria-hidden="true" />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default Featured
