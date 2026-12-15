import { Link } from 'react-router'
import { demoVisuals } from '../assets/jki_home_demo_visuals'
import { usePublicContent } from '../hooks/usePublicContent'

function ContactPage() {
  const { churchSettings, serviceSchedules } = usePublicContent()

  const address =
    churchSettings?.address?.trim() || ''

  const phone =
    churchSettings?.phone?.trim() || ''

  const whatsapp =
    churchSettings?.whatsapp?.trim() || ''

  const email =
    churchSettings?.email?.trim() || ''

  const googleMapsUrl =
    churchSettings?.googleMapsUrl?.trim() || ''

  const socialMedia = [
    {
      label: 'Instagram',
      url: churchSettings?.socialMedia?.instagram?.trim() || '',
    },
    {
      label: 'Facebook',
      url: churchSettings?.socialMedia?.facebook?.trim() || '',
    },
    {
      label: 'YouTube',
      url: churchSettings?.socialMedia?.youtube?.trim() || '',
    },
    {
      label: 'TikTok',
      url: churchSettings?.socialMedia?.tiktok?.trim() || '',
    },
  ].filter((item) => item.url)

  const schedules = Array.isArray(serviceSchedules)
    ? serviceSchedules
    : []

  const visitInformation = [
    ...(address
      ? [{
          number: '01',
          label: 'OUR LOCATION',
          title: 'Visit Our Church',
          description: address,
        }]
      : []),
    ...schedules.map((item, index) => ({
      number: String(index + (address ? 2 : 1)).padStart(2, '0'),
      label: 'WEEKLY GATHERING',
      title: item.title,
      description: item.schedule_info,
    })),
  ]

  return (
    <>
      {/* HERO + PARALLAX BACKGROUND */}
      <div className="relative isolate overflow-clip">
        <div className="pointer-events-none sticky top-20 z-0 -mb-[calc(100svh-5rem)] h-[calc(100svh-5rem)] overflow-hidden">
          <img
            src={demoVisuals.about}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-black/75" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_40%,rgba(197,164,109,0.16),transparent_45%)]" />
        </div>

        <section className="relative z-10 flex min-h-[calc(100svh-5rem)] items-center overflow-hidden bg-transparent">
          <div className="container-shell py-24 sm:py-32">
          <p className="section-label">YOU ARE WELCOME HERE</p>

          <h1 className="section-title mt-6 max-w-5xl text-5xl sm:text-6xl lg:text-7xl">
            We'd Love to
            <span className="block text-gold">Meet You.</span>
          </h1>

          <p className="section-description mt-8 max-w-2xl">
            Kami menantikan kesempatan untuk menyambut saudara.
            Mari beribadah, mengenal Kristus lebih dalam dan
            bertumbuh bersama dalam Tuhan.
          </p>

          <a href="#visit-information" className="btn btn-primary mt-10">
            Plan Your Visit
            <span aria-hidden="true">↓</span>
          </a>
          </div>
        </section>

        {/* VISIT INFORMATION */}
        <section id="visit-information" className="relative z-20 section-spacing bg-charcoal">
        <div className="container-wide">
          <div className="max-w-2xl">
            <p className="section-label">COME AS YOU ARE</p>

            <h2 className="section-title mt-5">
              Welcome
              <span className="block text-gold text-[1.12em]">Home</span>
            </h2>

            <p className="section-description mt-5">
              Apakah saudara baru pertama kali berkunjung atau sudah
              menjadi bagian dari keluarga gereja? Karena selalu ada
              tempat untuk saudara di JKI Home Church.
            </p>
          </div>

          {visitInformation.length > 0 && (
            <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {visitInformation.map((item) => (
                <article
                  key={`${item.number}-${item.title}`}
                  className="surface-card flex flex-col p-7 transition duration-300 hover:-translate-y-1 hover:border-gold/50 sm:p-8"
                >
                  <span className="text-sm font-bold tracking-widest text-gold">
                    {item.number}
                  </span>

                  <p className="mt-10 text-xs font-semibold tracking-widest text-silver">
                    {item.label}
                  </p>

                  <h3 className="mt-4 font-heading text-xl font-bold text-warm-white">
                    {item.title}
                  </h3>

                  <p className="mt-4 flex-1 text-sm leading-7 text-silver">
                    {item.description}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
        </section>
      </div>

      {/* CHURCH ADDRESS & CONTACT */}
      <section className="section-spacing bg-black">
        <div className="container-shell grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="section-label">FIND US</p>

            <h2 className="section-title mt-5">
              Your Place
              <span className="block text-gold">to Belong.</span>
            </h2>

            <p className="section-description mt-6">
              Kami nantikan kesempatan untuk bertemu dan beribadah bersama.
            </p>
          </div>

          <div className="surface-card p-8 sm:p-10">
            <p className="section-label">JKI HOME CHURCH</p>

            <h3 className="mt-6 font-heading text-2xl font-bold text-warm-white">
              Visit Our Location
            </h3>

            {address && (
              <address className="mt-6 text-sm not-italic leading-7 text-silver">
                {address}
              </address>
            )}

            {googleMapsUrl && (
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary mt-8"
              >
                Get Directions
                <span aria-hidden="true">↗</span>
              </a>
            )}

            {(phone || whatsapp || email) && (
              <div className="mt-9 border-t border-white/10 pt-7">
                <h4 className="font-heading text-lg font-bold text-warm-white">
                  Contact Information
                </h4>

                <div className="mt-5 space-y-4 text-sm text-silver">
                  {phone && (
                    <a href={`tel:${phone}`} className="flex items-center gap-3 transition hover:text-gold">
                      <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                        <rect x="5" y="2" width="14" height="20" rx="2" />
                        <path d="M10 18h4" />
                      </svg>
                      {phone}
                    </a>
                  )}

                  {whatsapp && (
                    <a
                      href={`https://wa.me/${whatsapp.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="WhatsApp JKI Home Church"
                      className="flex items-center gap-3 origin-left transition-all duration-300 hover:-translate-y-1 hover:scale-[1.03] hover:text-gold"
                    >
                      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0 text-[#25D366]" fill="currentColor" aria-hidden="true">
                        <path d="M20.5 3.5A11.8 11.8 0 0 0 2 17.7L.5 23.5l6-1.6a11.8 11.8 0 0 0 14-18.4ZM12 21a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.5.9.9-3.4-.2-.4A9.8 9.8 0 1 1 12 21Zm5.4-7.3c-.3-.2-1.7-.9-2-1-.3-.1-.5-.2-.7.2l-.9 1c-.2.2-.3.2-.6.1a8 8 0 0 1-2.4-1.5 9 9 0 0 1-1.6-2c-.2-.3 0-.5.1-.6l.5-.6.3-.5c.1-.2 0-.4 0-.6l-.9-2.1c-.2-.5-.5-.4-.7-.4h-.6c-.2 0-.6.1-.9.4-.3.4-1.2 1.2-1.2 2.8s1.2 3.2 1.4 3.4c.2.2 2.4 3.7 5.8 5 .8.3 1.4.5 1.9.6.8.2 1.5.2 2 .1.6-.1 1.7-.7 1.9-1.4.2-.7.2-1.3.1-1.4-.1-.2-.3-.3-.6-.5Z" />
                      </svg>
                      {whatsapp}
                    </a>
                  )}

                  {email && (
                    <a
                      href={`mailto:${email}`}
                      aria-label="Email JKI Home Church"
                      className="flex items-center gap-3 origin-left transition-all duration-300 hover:-translate-y-1 hover:scale-[1.03] hover:text-gold"
                    >
                      <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-warm-white" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <rect x="3" y="5" width="18" height="14" rx="2" />
                        <path d="m3 7 9 6 9-6" />
                      </svg>
                      {email}
                    </a>
                  )}
                </div>
              </div>
            )}

            {socialMedia.length > 0 && (
              <div className="mt-9 border-t border-white/10 pt-7">
                <h4 className="font-heading text-lg font-bold text-warm-white">
                  Connect With Us
                </h4>

                <div className="mt-5 flex items-center gap-4">
                  {socialMedia.map((item) => {
                    const icons = {
                      Instagram: (
                        <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <rect x="3" y="3" width="18" height="18" rx="5" />
                          <circle cx="12" cy="12" r="4" />
                          <circle cx="17.5" cy="6.5" r=".8" fill="currentColor" />
                        </svg>
                      ),
                      Facebook: (
                        <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor" aria-hidden="true">
                          <path d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.3V13h2.8v8h3.4Z" />
                        </svg>
                      ),
                      YouTube: (
                        <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor" aria-hidden="true">
                          <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z" />
                        </svg>
                      ),
                      TikTok: (
                        <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor" aria-hidden="true">
                          <path d="M19.6 7.2a6.8 6.8 0 0 1-4.1-1.4v9.1a6.1 6.1 0 1 1-5.3-6.1v3.2a2.9 2.9 0 1 0 2.1 2.8V2h3.2c.2 2.1 1.8 3.8 4.1 4.1v1.1Z" />
                        </svg>
                      ),
                    }

                    const colors = {
                      Instagram: 'hover:text-[#E1306C]',
                      Facebook: 'hover:text-[#1877F2]',
                      YouTube: 'hover:text-[#FF0000]',
                      TikTok: 'hover:text-[#00F2EA]',
                    }

                    return (
                      <a
                        key={item.label}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={item.label}
                        title={item.label}
                        className={`text-silver transition duration-200 hover:-translate-y-1 ${colors[item.label] || 'hover:text-gold'}`}
                      >
                        {icons[item.label]}
                      </a>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CLOSING */}
      <section className="relative isolate overflow-hidden bg-charcoal">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_100%,rgba(197,164,109,0.14),transparent_55%)]" />

        <div className="container-shell py-20 text-center sm:py-24">
          <p className="section-label">ONE FAMILY IN CHRIST</p>

          <h2 className="section-title mx-auto mt-5 max-w-3xl">
            There's a Place
            <span className="block text-gold">for You Here.</span>
          </h2>

          <p className="section-description mx-auto mt-6">
            We look forward to welcoming you home.
          </p>

          <Link to="/about" className="btn btn-primary mt-9">
            Discover Our Church
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </>
  )
}

export default ContactPage
