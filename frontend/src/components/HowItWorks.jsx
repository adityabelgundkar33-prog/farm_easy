import { motion } from 'framer-motion'
import { UserPlus, Compass, LineChart } from 'lucide-react'

const steps = [
  {
    icon: UserPlus,
    number: '01',
    title: 'Create Your Account',
    text: 'Sign up as a farmer, equipment owner, labourer or admin in under a minute.',
  },
  {
    icon: Compass,
    number: '02',
    title: 'Explore Services',
    text: 'Browse equipment, labourers, schemes, weather and farming guides tailored to you.',
  },
  {
    icon: LineChart,
    number: '03',
    title: 'Manage Your Farm',
    text: 'Book what you need, track requests, get AI disease diagnosis and stay updated.',
  },
]

function HowItWorks() {
  return (
    <section className="bg-green-950 py-24 text-white">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-sm font-semibold uppercase tracking-widest text-green-400">
            How It Works
          </p>
          <h2 className="mt-3 text-4xl font-bold md:text-5xl">
            From sign-up to harvest in three steps
          </h2>
        </motion.div>

        <div className="relative mt-16 grid gap-10 md:grid-cols-3">
          {/* Connector line (desktop) */}
          <div className="absolute left-[16%] right-[16%] top-10 hidden border-t border-dashed border-green-700 md:block" />

          {steps.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.15 }}
              className="relative text-center"
            >
              <div className="relative z-10 mx-auto flex h-20 w-20 items-center justify-center rounded-full border-4 border-green-950 bg-green-800 text-white shadow-lg">
                <step.icon className="h-8 w-8" />
              </div>
              <p className="mt-4 text-sm font-bold tracking-widest text-green-400">
                STEP {step.number}
              </p>
              <h3 className="mt-2 text-xl font-bold">{step.title}</h3>
              <p className="mx-auto mt-3 max-w-xs text-green-100/80">{step.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default HowItWorks
