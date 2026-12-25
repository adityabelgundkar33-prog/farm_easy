import { motion } from 'framer-motion'
import { Tractor, Users, Landmark, CloudSun, ScanSearch, BookOpen, ArrowUpRight } from 'lucide-react'

const services = [
  {
    icon: Tractor,
    title: 'Equipment Rental',
    description:
      'Rent tractors, harvesters and farm tools from verified owners at transparent daily rates.',
  },
  {
    icon: Users,
    title: 'Labour Management',
    description:
      'Find skilled farm labourers nearby with experience details and daily wages upfront.',
  },
  {
    icon: Landmark,
    title: 'Government Schemes',
    description:
      'Discover subsidies and support schemes you qualify for — filtered by state and category.',
  },
  {
    icon: CloudSun,
    title: 'Weather Updates',
    description:
      'Live weather and 5-day forecasts for your area to plan sowing, spraying and harvesting.',
  },
  {
    icon: ScanSearch,
    title: 'Plant Disease Detection',
    description:
      'Click a photo of a sick leaf and get AI-powered diagnosis with treatment suggestions.',
  },
  {
    icon: BookOpen,
    title: 'Information Hub',
    description:
      'Read expert articles on crop care, pest management and modern farming techniques.',
  },
]

function Services() {
  return (
    <section id="services" className="bg-white py-24">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-sm font-semibold uppercase tracking-widest text-green-700">
            Our Services
          </p>
          <h2 className="mt-3 text-4xl font-bold text-green-950 md:text-5xl">
            Everything a farmer needs, in one app
          </h2>
          <p className="mt-4 text-lg text-stone-600">
            Six integrated services designed around how Indian farmers actually work.
          </p>
        </motion.div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, i) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.1 }}
              className="group relative rounded-2xl border border-stone-200 bg-stone-50 p-8 transition-all duration-300 hover:-translate-y-1 hover:border-green-600 hover:shadow-xl"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-800 text-white transition-colors group-hover:bg-green-600">
                  <service.icon className="h-6 w-6" />
                </span>
                <ArrowUpRight className="h-5 w-5 text-stone-300 transition-all group-hover:text-green-600 group-hover:translate-x-1 group-hover:-translate-y-1" />
              </div>
              <h3 className="mt-5 text-xl font-bold text-green-950">{service.title}</h3>
              <p className="mt-3 leading-relaxed text-stone-600">{service.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Services
