import { Link } from 'react-router'
import { usePublicContent } from '../../hooks/usePublicContent'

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

function Footer() {
  const { churchSettings, currentTheme } = usePublicContent()

  const churchName =
    churchSettings?.churchName || 'JKI Home Church'

  const description =
    churchSettings?.shortDescription ||
    'Bertumbuh dalam Firman, hidup dalam penyembahan, dan berjalan bersama Kristus.'

  const address =
    churchSettings?.address ||
    'Ruko Sentra Niaga Blok SN 5.10 / 36, Harapan Indah, Bekasi, Indonesia'

  const phone = churchSettings?.phone
  const whatsapp = churchSettings?.whatsapp
  const email = churchSettings?.email

  const themeYear =
    currentTheme?.year || new Date().getFullYear()

  const annualTheme =
    currentTheme?.annualTheme?.title || 'THE YEAR OF PREPARATION'


  return (
    <footer className="border-t border-white/10 bg-charcoal">
      <div className="container-wide grid gap-12 py-14 md:grid-cols-2 lg:grid-cols-4">

        {/* Church Identity */}
        <div className="lg:col-span-2">
          <Link
            to="/"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-4"
          >
            <img
              src="/images/jki-home-logo.jpg"
              alt={`Logo ${churchName}`}
              className="h-16 w-16 shrink-0 rounded-full object-cover"
            />

            <span className="whitespace-nowrap font-heading text-xl font-bold tracking-wide text-warm-white">
              {churchName}
            </span>
          </Link>

          <p className="mt-5 max-w-md text-base leading-7 text-silver">
            {description}
          </p>

          {/* Social Media */}
          <div className="mt-7">
            <h2 className="font-heading text-base font-bold text-warm-white">
              Follow Our Community
            </h2>

            <div className="mt-4 flex items-center gap-3">
              <a
                href="https://www.instagram.com/jki.homechurch"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram JKI Home Church"
                className="text-warm-white transition-all duration-200 hover:scale-110 hover:text-gold"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none" />
                </svg>
              </a>

              <a
                href="https://www.youtube.com/@jkihomechurchjkt"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube JKI Home Church"
                className="text-warm-white transition-all duration-200 hover:scale-110 hover:text-gold"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
                  <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z" />
                </svg>
              </a>

              <a
                href="https://www.tiktok.com/@jkihomechurch"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok JKI Home Church"
                className="text-warm-white transition-all duration-200 hover:scale-110 hover:text-gold"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
                  <path d="M19.6 7.2a6.8 6.8 0 0 1-4.1-1.4v9.1a6.1 6.1 0 1 1-5.3-6.1v3.2a2.9 2.9 0 1 0 2.1 2.8V2h3.2c.2 2.1 1.8 3.8 4.1 4.1v1.1Z" />
                </svg>
              </a>

              <a
                href="https://www.facebook.com/share/1EWoZeJzCi/?mibextid=wwXIfr"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook JKI Home Church"
                className="text-warm-white transition-all duration-200 hover:scale-110 hover:text-gold"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
                  <path d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.3V13h2.8v8h3.4Z" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div>
          <h2 className="font-heading text-base font-bold text-warm-white">
            Explore
          </h2>

          <ul className="mt-5 space-y-3">
            {navigation.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="inline-flex text-base text-silver transition-all duration-200 hover:translate-x-1 hover:text-gold active:scale-[0.98]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact Information */}
        <div>
          <h2 className="font-heading text-base font-bold text-warm-white">
            Visit Us
          </h2>

          <address className="mt-5 space-y-3 text-base not-italic leading-7 text-silver">
            <p>{address}</p>
            <a
              href="https://www.google.com/maps/place/JKI+Home+Church/@-6.164508,106.9717775,17z/data=!3m1!4b1!4m6!3m5!1s0x2e698bf99c0fc6ed:0xf587068b148df6b3!8m2!3d-6.1645133!4d106.9743524!16s%2Fg%2F11h2jtl61j?entry=ttu&g_ep=EgoyMDI2MTIwMi4wIKXMDSoASAFQAw%3D%3D"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary mt-3"
            >
              Get Directions
            </a>

            {phone && (
              <p>
                Phone:{' '}
                <a
                  href={`tel:${phone}`}
                  className="transition hover:text-gold"
                >
                  {phone}
                </a>
              </p>
            )}

            {whatsapp && (
              <p>
                WhatsApp:{' '}
                <a
                  href={`https://wa.me/${whatsapp.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="transition hover:text-gold"
                >
                  {whatsapp}
                </a>
              </p>
            )}

            {email && (
              <p>
                Email:{' '}
                <a
                  href={`mailto:${email}`}
                  className="transition hover:text-gold"
                >
                  {email}
                </a>
              </p>
            )}
          </address>
        </div>
      </div>

      {/* Copyright & Annual Theme */}
      <div className="border-t border-white/10">
        <div className="container-wide flex flex-col gap-3 py-6 text-sm text-silver sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {churchName}. All rights reserved.
          </p>

          <p className="font-semibold tracking-wider">
            {themeYear} {annualTheme}
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
