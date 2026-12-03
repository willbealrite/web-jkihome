import { useState } from 'react'
import { Link, NavLink } from 'react-router'

const navigation = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Devotional', to: '/devotional' },
  { label: 'Sermons', to: '/sermons' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Documents', to: '/documents' },
  { label: 'Offering', to: '/offering' },
  { label: 'Announcements', to: '/announcements' },
  { label: 'Contact', to: '/contact' },
]

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors duration-200 ${
      isActive ? 'text-gold' : 'text-warm-gray hover:text-gold'
    }`

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-black/90 backdrop-blur-xl">
      <nav className="container-wide flex min-h-20 items-center justify-between gap-3 sm:gap-6">
        {/* LOGO */}
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="flex shrink-0 items-center gap-3"
          aria-label="JKI Home Church - Home"
        >
          <img
            src="/images/jki-home-logo.jpg"
            alt="Logo JKI Home Church"
            className="h-12 w-12 shrink-0 object-contain"
          />

          <span className="flex flex-col leading-none">
            <span className="font-heading text-xl font-extrabold tracking-[0.12em] text-warm-white">
              JKI
            </span>
            <span className="mt-1 font-heading text-sm font-semibold tracking-wide text-gold">
              Home Church
            </span>
          </span>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <div className="hidden items-center gap-5 xl:flex">
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={linkClass}
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        {/* VISIT US HEADER BUTTON */}
        {!menuOpen && (
          <Link
            to="/contact"
            className="btn btn-primary shrink-0 inline-flex"
          >
            Visit Us
          </Link>
        )}

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-white/15 text-warm-white transition hover:border-gold hover:text-gold xl:hidden"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="text-2xl leading-none">
            {menuOpen ? '×' : '☰'}
          </span>
        </button>
      </nav>

      {/* MOBILE NAVIGATION */}
      {menuOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-white/10 bg-charcoal px-6 py-5 xl:hidden"
        >
          <div className="container-wide flex flex-col">
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `border-b border-white/10 py-4 text-sm font-medium transition-colors ${
                    isActive ? 'text-gold' : 'text-warm-gray hover:text-gold'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            <Link
              to="/contact"
              onClick={() => setMenuOpen(false)}
              className="btn btn-primary mt-5"
            >
              Visit Us
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
