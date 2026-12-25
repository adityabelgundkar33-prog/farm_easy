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
    <section className="bg-amber-50/60 py-24">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-sm font-semibold uppercase tracking-widest text-green-700">
            Why FarmEasy
          </p>
          <h2 className="mt-3 text-4xl font-bold text-green-950 md:text-5xl">
            Designed around real farming needs
          </h2>
        </motion.div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit, i) => (
            <motion.div
              key={benefit.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="rounded-2xl bg-white p-7 text-center shadow-sm transition-shadow hover:shadow-lg"
            >
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-green-700">
                <benefit.icon className="h-7 w-7" />
              </span>
              <h3 className="mt-5 text-lg font-bold text-green-950">{benefit.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{benefit.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default WhyChoose
