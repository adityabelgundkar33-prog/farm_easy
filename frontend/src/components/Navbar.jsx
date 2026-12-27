import { useEffect, useState } from 'react'
import { Menu, X, Sprout } from 'lucide-react'
import { Link } from 'react-router-dom'

const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Information Hub', href: '#information' },
  { label: 'Contact', href: '#contact' },
]

function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled || menuOpen
          ? 'border-b border-field-200 bg-white/95 shadow-xs backdrop-blur-md'
          : 'border-b border-white/10 bg-forest-950/20 backdrop-blur-[2px]'
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        {/* Brand */}
        <a href="#home" className="group flex items-center gap-3 focus:outline-none">
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-lg transition-colors duration-300 ${
              scrolled || menuOpen
                ? 'bg-forest-800 text-sprout-300'
                : 'bg-sprout-400 text-forest-950'
            }`}
          >
            <Sprout className="h-5 w-5" strokeWidth={2.2} />
          </span>
          <div className="flex flex-col leading-none">
            <span
              className={`text-[10px] font-semibold uppercase tracking-[0.22em] transition-colors ${
                scrolled || menuOpen ? 'text-forest-600' : 'text-sprout-300'
              }`}
            >
              The
            </span>
            <span
              className={`text-xl font-bold tracking-tight transition-colors ${
                scrolled || menuOpen ? 'text-forest-950' : 'text-white'
              }`}
            >
              Farm
              <span
                className={
                  scrolled || menuOpen ? 'text-forest-600' : 'text-sprout-400'
                }
              >
                Easy
              </span>
            </span>
          </div>
        </a>

        {/* Desktop links */}
        <ul className="hidden items-center gap-8 lg:flex">
          {navLinks.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                className={`relative py-1 text-sm font-medium transition-colors after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 after:bg-sprout-400 after:transition-all after:duration-200 hover:after:w-full ${
                  scrolled
                    ? 'text-soil-600 hover:text-forest-950'
                    : 'text-white/90 hover:text-white'
                }`}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Desktop auth actions */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/login"
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              scrolled
                ? 'text-forest-900 hover:bg-forest-50'
                : 'text-white hover:bg-white/10'
            }`}
          >
            Login
          </Link>
          <Link
            to="/register"
            className={`rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors ${
              scrolled
                ? 'bg-forest-800 text-white hover:bg-forest-700'
                : 'bg-sprout-400 text-forest-950 hover:bg-sprout-300'
            }`}
          >
            Get Started
          </Link>
        </div>

        {/* Mobile menu toggle */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className={`rounded-lg p-2 transition-colors lg:hidden ${
            scrolled || menuOpen
              ? 'text-forest-950 hover:bg-forest-50'
              : 'text-white hover:bg-white/10'
          }`}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="border-t border-field-200 bg-white px-6 pb-6 pt-3 lg:hidden">
          <ul className="divide-y divide-field-100">
            {navLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="block py-3 text-base font-medium text-forest-950 transition-colors hover:text-forest-600"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Link
              to="/login"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg border border-forest-800 px-4 py-2.5 text-center text-sm font-semibold text-forest-900 transition-colors hover:bg-forest-50"
            >
              Login
            </Link>
            <Link
              to="/register"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg bg-forest-800 px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-forest-700"
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
