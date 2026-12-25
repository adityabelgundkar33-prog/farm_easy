import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

function CTA() {
  return (
    <section
      id="get-started"
      className="relative overflow-hidden bg-green-900 py-24"
    >
      {/* Decorative background image */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-20"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=1600&q=80')",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-green-950/80 to-green-900/60" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
        className="relative z-10 mx-auto max-w-3xl px-6 text-center"
      >
        <h2 className="text-4xl font-bold text-white md:text-6xl">
          Your Farming Journey Starts Here.
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lg text-green-100/90">
          Join thousands of farmers who trust FarmEasy for equipment, labour,
          weather, disease detection and government schemes.
        </p>
        <Link
          to="/register"
          className="group mt-10 inline-flex items-center gap-2 rounded-full bg-white px-10 py-4 text-sm font-bold text-green-900 shadow-xl transition-all hover:bg-green-50"
        >
          Get Started — It's Free
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </motion.div>
    </section>
  )
}

export default CTA
