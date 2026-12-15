import { useEffect, useState } from 'react'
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
  const [isHidden, setIsHidden] = useState(false)

  useEffect(() => {
    let lastScrollY = window.scrollY
    let animationFrame = null
    let hidden = false

    const handleScroll = () => {
      if (animationFrame) return

      animationFrame = window.requestAnimationFrame(() => {
        animationFrame = null

        const currentScrollY = window.scrollY
        const footer = document.querySelector('footer')

        if (!footer || currentScrollY <= 0) {
          hidden = false
          setIsHidden(false)
          lastScrollY = currentScrollY
          return
        }

        const scrollDelta = currentScrollY - lastScrollY
        const footerBottom = footer.getBoundingClientRect().bottom
        const viewportBottom = window.innerHeight

        if (
          scrollDelta > 0 &&
          !hidden &&
          footerBottom <= viewportBottom + 80
        ) {
          hidden = true
          setIsHidden(true)
        }

        if (
          scrollDelta < 0 &&
          hidden &&
          footerBottom >= viewportBottom + 220
        ) {
          hidden = false
          setIsHidden(false)
        }

        lastScrollY = currentScrollY
      })
    }

    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', handleScroll)

      if (animationFrame) {
        window.cancelAnimationFrame(animationFrame)
      }
    }
  }, [])

  const linkClass = ({ isActive }) =>
    `rounded-md px-2.5 py-2 text-base transition-all duration-200 active:scale-95 ${
      isActive
        ? 'bg-gold/25 font-semibold text-gold shadow-[inset_0_0_0_1px_rgba(212,175,55,0.18)]'
        : 'font-medium text-warm-gray hover:bg-gold/15 hover:text-gold hover:shadow-[inset_0_0_0_1px_rgba(212,175,55,0.12)]'
    }`

  return (
    <div className="relative h-20 shrink-0">
      <header
        className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-black/90 backdrop-blur-xl"
        style={{
          transform: isHidden ? 'translateY(-100%)' : 'translateY(0)',
          transition: 'transform 5000ms cubic-bezier(0.16, 1, 0.3, 1)',
          willChange: 'transform',
        }}
      >
      <nav className="flex w-full min-h-20 items-center justify-between gap-3 px-6 sm:gap-6 sm:px-10 lg:px-14 xl:px-16">
        {/* LOGO */}
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="flex shrink-0 items-center gap-3 transition-transform duration-300 hover:-translate-y-1 hover:scale-[1.03]"
          aria-label="JKI Home Church - Home"
        >
          <img
            src="/images/jki-home-logo.jpg"
            alt="Logo JKI Home Church"
            className="h-14 w-14 shrink-0 rounded-full object-cover"
          />

          <span className="whitespace-nowrap font-heading text-lg font-bold tracking-wide text-warm-white">
            JKI Home Church
          </span>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <div className="hidden items-center gap-3 2xl:flex">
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

        {/* RIGHT ACTIONS */}
        <div className="flex shrink-0 items-center gap-3 transition-transform duration-300 hover:-translate-y-1 hover:scale-[1.03]">
          {!menuOpen && (
            <Link
              to="/contact"
              className="btn btn-primary inline-flex text-base"
            >
              Visit Us
            </Link>
          )}

          {/* MOBILE MENU BUTTON */}
          <button
            type="button"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-white/15 text-warm-white transition hover:border-gold hover:text-gold 2xl:hidden"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="text-2xl leading-none">
              {menuOpen ? '×' : '☰'}
            </span>
          </button>
        </div>
      </nav>

      {/* MOBILE NAVIGATION */}
      {menuOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-white/10 bg-charcoal px-6 py-5 2xl:hidden"
        >
          <div className="container-wide flex flex-col">
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `border-b border-white/10 py-4 pl-3 text-base transition-all duration-200 active:scale-[0.99] ${
                    isActive
                      ? 'bg-gold/25 font-semibold text-gold'
                      : 'font-medium text-warm-gray hover:bg-gold/15 hover:pl-5 hover:text-gold'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            <Link
              to="/contact"
              onClick={() => setMenuOpen(false)}
              className="btn btn-primary mt-5 text-base"
            >
              Visit Us
            </Link>
          </div>
        </div>
      )}
    </header>
    </div>
  )
}

export default Navbar
