import { motion } from 'framer-motion'
import { Tractor, Users, Landmark, CloudSun, ScanSearch, BookOpen } from 'lucide-react'

const services = [
  {
    number: '01',
    icon: Tractor,
    title: 'Equipment Rental',
    description:
      'Rent tractors, harvesters and farm tools from verified owners at transparent daily rates.',
    meta: 'Verified owners',
  },
  {
    number: '02',
    icon: Users,
    title: 'Labour Management',
    description:
      'Find skilled farm labourers nearby with experience details and daily wages upfront.',
    meta: 'Upfront daily wages',
  },
  {
    number: '03',
    icon: Landmark,
    title: 'Government Schemes',
    description:
      'Discover subsidies and support schemes you qualify for — filtered by state and category.',
    meta: 'Central & state portals',
  },
  {
    number: '04',
    icon: CloudSun,
    title: 'Weather Updates',
    description:
      'Live weather and 5-day forecasts for your area to plan sowing, spraying and harvesting.',
    meta: '5-day local forecast',
  },
  {
    number: '05',
    icon: ScanSearch,
    title: 'Plant Disease Detection',
    description:
      'Click a photo of a sick leaf and get AI-powered diagnosis with treatment suggestions.',
    meta: 'AI-assisted diagnosis',
  },
  {
    number: '06',
    icon: BookOpen,
    title: 'Information Hub',
    description:
      'Read expert articles on crop care, pest management and modern farming techniques.',
    meta: 'Curated crop guides',
  },
]

function Services() {
  return (
    <section id="services" className="border-y border-field-200 bg-white py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        {/* Editorial split header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="grid items-end gap-8 border-b border-field-200 pb-10 lg:grid-cols-12"
        >
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3">
              <span className="h-0.5 w-8 bg-sprout-500" />
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-forest-700">
                Our Services
              </p>
            </div>
            <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-forest-950 md:text-5xl">
              Everything a farmer needs, in one platform
            </h2>
          </div>
          <div className="lg:col-span-5 lg:justify-self-end">
            <p className="max-w-md text-base leading-relaxed text-soil-600">
              Six integrated services designed around how Indian farmers actually
              plan, sow, protect and harvest every season.
            </p>
          </div>
        </motion.div>

        {/* Clean architectural hairline-divided service grid */}
        <div className="grid grid-cols-1 border-b border-field-200 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, i) => {
            const borderClasses = [
              i < services.length - 1 ? 'border-b' : 'border-b-0',
              i % 2 === 0 ? 'sm:border-r' : 'sm:border-r-0',
              i >= services.length - 2 ? 'sm:border-b-0' : 'sm:border-b',
              i % 3 !== 2 ? 'lg:border-r' : 'lg:border-r-0',
              i < 3 ? 'lg:border-b' : 'lg:border-b-0',
            ].join(' ')

            return (
              <motion.article
                key={service.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.45, delay: (i % 3) * 0.08 }}
                className={`group relative flex flex-col justify-between border-field-200 bg-white p-8 transition-colors duration-200 hover:bg-field-50 lg:p-9 ${borderClasses}`}
              >
                {/* Subtle top highlight rule on hover */}
                <span className="absolute left-0 right-0 top-0 h-0.5 origin-left scale-x-0 bg-sprout-500 transition-transform duration-300 group-hover:scale-x-100" />

                <div>
                  <div className="flex items-start justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-forest-50 text-forest-800 transition-colors duration-200 group-hover:bg-forest-800 group-hover:text-sprout-300">
                      <service.icon className="h-6 w-6" strokeWidth={1.8} />
                    </span>
                    <span className="text-xs font-semibold tracking-widest text-field-200 transition-colors group-hover:text-sprout-500">
                      {service.number}
                    </span>
                  </div>

                  <h3 className="mt-6 text-xl font-semibold tracking-tight text-forest-950">
                    {service.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-soil-600 md:text-[15px]">
                    {service.description}
                  </p>
                </div>

                <div className="mt-7 flex items-center gap-2 border-t border-field-100 pt-4">
                  <span className="h-1.5 w-1.5 rounded-full bg-sprout-500" />
                  <span className="text-xs font-medium text-forest-700">
                    {service.meta}
                  </span>
                </div>
              </motion.article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default Services
