import { useEffect, useState } from 'react'
import { demoVisuals } from '../assets/jki_home_demo_visuals'
import { Link } from 'react-router'
import { getAnnouncements } from '../services/publicContentService'

function formatDate(date) {
  if (!date) return ''

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(date))
}

function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadAnnouncements() {
      try {
        setLoading(true)
        setError(null)

        const data = await getAnnouncements({
          signal: controller.signal,
        })

        if (!controller.signal.aborted) {
          setAnnouncements(data)
        }
      } catch (err) {
        if (
          controller.signal.aborted ||
          err.name === 'AbortError'
        ) {
          return
        }

        setError(err.message)
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadAnnouncements()

    return () => controller.abort()
  }, [])

  return (
    <>
      {/* HERO + PARALLAX BACKGROUND */}
      <div className="relative isolate overflow-clip">
        <div className="pointer-events-none sticky top-20 z-0 -mb-[calc(100svh-5rem)] h-[calc(100svh-5rem)] overflow-hidden">
          <img
            src={demoVisuals.announcements}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-black/75" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_40%,rgba(197,164,109,0.16),transparent_45%)]" />
        </div>

        <section className="relative z-10 flex min-h-[calc(100svh-5rem)] items-center overflow-hidden bg-transparent">
          <div className="container-shell py-24 sm:py-32">
          <p className="section-label">WHAT'S HAPPENING</p>

          <h1 className="section-title mt-6 max-w-5xl text-5xl sm:text-6xl lg:text-7xl">
            Stay in the
            <span className="block text-gold">Know.</span>
          </h1>

          <p className="section-description mt-8 max-w-2xl">
            Informasi, news dan berbagai kegiatan di JKI Home Church.
          </p>
          </div>
        </section>

        {/* ANNOUNCEMENT LIST */}
        <section className="relative z-20 section-spacing bg-charcoal">
        <div className="container-wide">
          <div className="max-w-2xl">
            <p className="section-label">CHURCH UPDATES</p>

            <h2 className="section-title mt-5">
              News &amp;
              <span className="text-gold"> Announcements.</span>
            </h2>

            <p className="section-description mt-5">
              Tetap terhubung dengan informasi dan agenda terbaru
              dari JKI Home Church.
            </p>
          </div>

          {loading ? (
            <div className="surface-card mt-14 px-6 py-16 text-center">
              <p className="text-sm text-silver">
                Memuat pengumuman...
              </p>
            </div>
          ) : error ? (
            <div className="surface-card mt-14 px-6 py-16 text-center">
              <h3 className="font-heading text-xl font-bold text-warm-white">
                Unable to Load Announcements.
              </h3>
              <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-silver">
                {error}
              </p>
            </div>
          ) : announcements.length > 0 ? (
            <div className="mt-14 grid gap-6 lg:grid-cols-2">
              {announcements.map((item) => (
                <article
                  key={item.id}
                  className="surface-card flex flex-col p-7 transition duration-300 hover:-translate-y-1 hover:border-gold/50 sm:p-9"
                >
                  {item.image_url && (
                    <img
                      src={item.image_url}
                      alt={item.image_alt_text || item.title}
                      loading="lazy"
                      className="mb-7 h-auto max-h-[70vh] w-full rounded-lg bg-black/30 object-contain"
                    />
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="section-label">
                      {item.category_name}
                    </span>
                    <span className="text-xs text-silver">
                      {formatDate(item.event_date || item.published_at)}
                    </span>
                  </div>

                  <h3 className="mt-8 font-heading text-2xl font-bold text-warm-white">
                    {item.title}
                  </h3>

                  <p className="mt-4 flex-1 whitespace-pre-line text-sm leading-7 text-silver">
                    {item.content}
                  </p>

                  <Link
                    to={`/announcements/${item.slug}`}
                    className="mt-8 inline-flex items-center gap-3 text-sm font-semibold text-gold transition hover:gap-5"
                  >
                    Read Announcement
                    <span aria-hidden="true">→</span>
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="surface-card mt-14 px-6 py-16 text-center sm:px-12 sm:py-20">
              <span className="text-4xl text-gold" aria-hidden="true">
                ✦
              </span>

              <h3 className="mt-6 font-heading text-2xl font-bold text-warm-white">
                Stay Connected.
              </h3>

              <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-silver">
                Informasi dan pengumuman terbaru JKI Home Church
                akan segera tersedia di halaman ini.
              </p>
            </div>
          )}
        </div>
        </section>
      </div>

      {/* CLOSING */}
      <section className="relative isolate overflow-hidden bg-black">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_100%,rgba(197,164,109,0.12),transparent_55%)]" />

        <div className="container-shell py-20 text-center sm:py-24">
          <p className="section-label">STAY CONNECTED</p>

          <h2 className="section-title mx-auto mt-5 max-w-3xl">
            One Family.
            <span className="block text-gold">In Christ.</span>
          </h2>

          <p className="section-description mx-auto mt-6">
            Mari terus bertumbuh dan mengambil bagian dalam
            kehidupan keluarga JKI Home Church.
          </p>
        </div>
      </section>
    </>
  )
}

export default AnnouncementsPage
