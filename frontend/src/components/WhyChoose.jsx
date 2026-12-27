import { motion } from 'framer-motion'
import { BadgeCheck, IndianRupee, Headset, Leaf } from 'lucide-react'

const benefits = [
  {
    icon: BadgeCheck,
    title: 'Verified Partners',
    text: 'Every equipment owner and labourer is verified before listing.',
  },
  {
    icon: IndianRupee,
    title: 'Transparent Pricing',
    text: 'Daily rates and wages shown upfront — no hidden middleman cuts.',
  },
  {
    icon: Headset,
    title: 'Expert Support',
    text: 'Agricultural experts review uncertain plant disease reports.',
  },
  {
    icon: Leaf,
    title: 'Built for Farmers',
    text: 'Simple language, offline-friendly design and mobile-first experience.',
  },
]

function WhyChoose() {
  return (
    <section className="relative bg-field-50 py-20 md:py-28">
      <div className="bg-furrow-light pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Sticky left editorial column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5"
          >
            <div className="flex items-center gap-3">
              <span className="h-0.5 w-8 bg-sprout-500" />
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-forest-700">
                Why FarmEasy
              </p>
            </div>
            <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-forest-950 md:text-5xl">
              Designed around real farming needs
            </h2>
            <p className="mt-5 text-base leading-relaxed text-soil-600">
              Trust matters most when your season depends on timely sowing, working
              machines and reliable crop advice. Every part of FarmEasy is kept
              clear, fair and grounded.
            </p>

            {/* Clean editorial callout */}
            <div className="mt-8 border-l-4 border-sprout-500 bg-white px-6 py-5">
              <p className="text-sm font-semibold text-forest-950">
                Direct farmer-to-service access
              </p>
              <p className="mt-1 text-sm leading-relaxed text-soil-600">
                No hidden commissions, no confusing menus — just practical tools built
                for fields, not boardrooms.
              </p>
            </div>
          </motion.div>

          {/* Right structured ledger list */}
          <div className="border-t border-field-200 lg:col-span-7">
            {benefits.map((benefit, i) => (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.45, delay: i * 0.08 }}
                className="flex flex-col gap-4 border-b border-field-200 py-7 sm:flex-row sm:items-start sm:gap-6"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-field-200 bg-white text-forest-800">
                  <benefit.icon className="h-6 w-6" strokeWidth={1.8} />
                </span>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-forest-950">
                    {benefit.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-soil-600 md:text-[15px]">
                    {benefit.text}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default WhyChoose
