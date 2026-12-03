import { Link } from 'react-router'
import { usePublicContent } from '../../hooks/usePublicContent'

const navigation = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Devotional', to: '/devotional' },
  { label: 'Sermons', to: '/sermons' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Church Documents', to: '/documents' },
  { label: 'Offering', to: '/offering' },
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

  const [brandLead, ...brandRest] = churchName.split(' ')

  return (
    <footer className="border-t border-white/10 bg-charcoal">
      <div className="container-wide grid gap-12 py-14 md:grid-cols-2 lg:grid-cols-4">

        {/* Church Identity */}
        <div className="lg:col-span-2">
          <Link to="/" className="inline-flex items-center gap-3">
            <img
              src="/images/jki-home-logo.jpg"
              alt={`Logo ${churchName}`}
              className="h-14 w-14 shrink-0 object-contain"
            />

            <span className="flex flex-col leading-none">
              <span className="font-heading text-2xl font-extrabold tracking-[0.12em] text-warm-white">
                {brandLead}
              </span>

              <span className="mt-1 font-heading text-sm font-semibold text-gold">
                {brandRest.join(' ')}
              </span>
            </span>
          </Link>

          <p className="mt-5 max-w-md text-sm leading-7 text-silver">
            {description}
          </p>
        </div>

        {/* Navigation */}
        <div>
          <h2 className="font-heading text-sm font-bold text-warm-white">
            Explore
          </h2>

          <ul className="mt-5 space-y-3">
            {navigation.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="text-sm text-silver transition hover:text-gold"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact Information */}
        <div>
          <h2 className="font-heading text-sm font-bold text-warm-white">
            Visit Us
          </h2>

          <address className="mt-5 space-y-3 text-sm not-italic leading-7 text-silver">
            <p>{address}</p>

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
        <div className="container-wide flex flex-col gap-3 py-6 text-xs text-silver sm:flex-row sm:items-center sm:justify-between">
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
