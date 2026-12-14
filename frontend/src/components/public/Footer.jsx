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
  const googleMapsUrl = churchSettings?.googleMapsUrl?.trim() || ''

  const socialMedia = {
    instagram: churchSettings?.socialMedia?.instagram?.trim() || '',
    facebook: churchSettings?.socialMedia?.facebook?.trim() || '',
    youtube: churchSettings?.socialMedia?.youtube?.trim() || '',
    tiktok: churchSettings?.socialMedia?.tiktok?.trim() || '',
  }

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
              {socialMedia.instagram && (
<a
                href={socialMedia.instagram}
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
              )}

              {socialMedia.youtube && (
<a
                href={socialMedia.youtube}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube JKI Home Church"
                className="text-warm-white transition-all duration-200 hover:scale-110 hover:text-gold"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
                  <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z" />
                </svg>
              </a>
              )}

              {socialMedia.tiktok && (
<a
                href={socialMedia.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok JKI Home Church"
                className="text-warm-white transition-all duration-200 hover:scale-110 hover:text-gold"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
                  <path d="M19.6 7.2a6.8 6.8 0 0 1-4.1-1.4v9.1a6.1 6.1 0 1 1-5.3-6.1v3.2a2.9 2.9 0 1 0 2.1 2.8V2h3.2c.2 2.1 1.8 3.8 4.1 4.1v1.1Z" />
                </svg>
              </a>
              )}

              {socialMedia.facebook && (
<a
                href={socialMedia.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook JKI Home Church"
                className="text-warm-white transition-all duration-200 hover:scale-110 hover:text-gold"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
                  <path d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.3V13h2.8v8h3.4Z" />
                </svg>
              </a>
              )}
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
            {googleMapsUrl && (
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary mt-3"
            >
              Get Directions
            </a>
            )}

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
              <a
                href={`https://wa.me/${whatsapp.replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp JKI Home Church"
                className="flex items-center gap-2 transition hover:text-gold"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-[#25D366]" fill="currentColor" aria-hidden="true">
                  <path d="M20.5 3.5A11.8 11.8 0 0 0 2 17.7L.5 23.5l6-1.6a11.8 11.8 0 0 0 14-18.4ZM12 21a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.5.9.9-3.4-.2-.4A9.8 9.8 0 1 1 12 21Zm5.4-7.3c-.3-.2-1.7-.9-2-1-.3-.1-.5-.2-.7.2l-.9 1c-.2.2-.3.2-.6.1a8 8 0 0 1-2.4-1.5 9 9 0 0 1-1.6-2c-.2-.3 0-.5.1-.6l.5-.6.3-.5c.1-.2 0-.4 0-.6l-.9-2.1c-.2-.5-.5-.4-.7-.4h-.6c-.2 0-.6.1-.9.4-.3.4-1.2 1.2-1.2 2.8s1.2 3.2 1.4 3.4c.2.2 2.4 3.7 5.8 5 .8.3 1.4.5 1.9.6.8.2 1.5.2 2 .1.6-.1 1.7-.7 1.9-1.4.2-.7.2-1.3.1-1.4-.1-.2-.3-.3-.6-.5Z" />
                </svg>
                {whatsapp}
              </a>
            )}

            {email && (
              <a
                href={`mailto:${email}`}
                aria-label="Email JKI Home Church"
                className="flex items-center gap-2 transition hover:text-gold"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-warm-white" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m3 7 9 6 9-6" />
                </svg>
                {email}
              </a>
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
