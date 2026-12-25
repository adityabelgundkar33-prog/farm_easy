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
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 backdrop-blur-md shadow-sm border-b border-stone-200'
          : 'bg-transparent'
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        {/* Logo */}
        <a href="#home" className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-800 text-white">
            <Sprout className="h-6 w-6" />
          </span>
          <span
            className={`text-xl font-bold tracking-tight transition-colors ${
              scrolled ? 'text-green-900' : 'text-white'
            }`}
          >
            The FarmEasy
          </span>
        </a>

        {/* Desktop links */}
        <ul className="hidden items-center gap-8 lg:flex">
          {navLinks.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                className={`text-sm font-medium transition-colors hover:text-green-500 ${
                  scrolled ? 'text-stone-700' : 'text-white/90'
                }`}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Desktop buttons */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/login"
            className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
              scrolled
                ? 'text-green-800 hover:bg-green-50'
                : 'text-white hover:bg-white/10'
            }`}
          >
            Login
          </Link>
          <Link
            to="/register"
            className="rounded-full bg-green-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-green-700"
          >
            Get Started
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className={`rounded-lg p-2 lg:hidden ${
            scrolled ? 'text-green-900' : 'text-white'
          }`}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="border-t border-stone-200 bg-white px-6 pb-6 pt-4 lg:hidden">
          <ul className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="block text-base font-medium text-stone-800 hover:text-green-600"
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li className="mt-2 flex gap-3">
              <Link
                to="/login"
                className="flex-1 rounded-full border border-green-700 px-5 py-2.5 text-center text-sm font-semibold text-green-800"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="flex-1 rounded-full bg-green-600 px-5 py-2.5 text-center text-sm font-semibold text-white"
              >
                Get Started
              </Link>
            </li>
          </ul>
        </div>
      )}
    </header>
  )
}

export default Navbar
