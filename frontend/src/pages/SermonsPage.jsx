import { useEffect, useState } from 'react'
import { demoVisuals } from '../assets/jki_home_demo_visuals'
import { Link } from 'react-router'
import { getSermons } from '../services/publicContentService'

function formatDate(date) {
  if (!date) return ''

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(date))
}

function SermonsPage() {
  const [sermons, setSermons] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadSermons() {
      try {
        setLoading(true)
        setError(null)

        const data = await getSermons({
          signal: controller.signal,
        })

        if (!controller.signal.aborted) {
          setSermons(data)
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

    loadSermons()

    return () => controller.abort()
  }, [])

  return (
    <>
      {/* HERO + PARALLAX BACKGROUND */}
      <div className="relative isolate overflow-clip">
        <div className="pointer-events-none sticky top-20 z-0 -mb-[calc(100svh-5rem)] h-[calc(100svh-5rem)] overflow-hidden">
          <img
            src={demoVisuals.sermons}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-black/75" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_40%,rgba(197,164,109,0.16),transparent_45%)]" />
        </div>

        <section className="relative z-10 flex min-h-[calc(100svh-5rem)] items-center overflow-hidden bg-transparent">
          <div className="container-shell py-24 sm:py-32">
          <p className="section-label">WATCH & LISTEN</p>

          <h1 className="section-title mt-6 max-w-5xl text-5xl sm:text-6xl lg:text-7xl">
            Messages That
            <span className="block text-gold">Inspire Faith.</span>
          </h1>

          <p className="section-description mt-8 max-w-2xl">
            Dengarkan kembali pesan Firman Tuhan dan temukan
            penguatan untuk perjalanan iman setiap hari.
          </p>
          </div>
        </section>

        {/* SERMON LIST */}
        <section className="relative z-20 section-spacing bg-charcoal">
        <div className="container-wide">
          <div className="max-w-2xl">
            <p className="section-label">SERMON COLLECTION</p>

            <h2 className="section-title mt-5">
              Messages of
              <span className="text-gold"> Faith.</span>
            </h2>

            <p className="section-description mt-5">
              Kumpulan pesan Firman Tuhan dari para pembicara
              JKI Home Church.
            </p>
          </div>

          {loading ? (
            <div className="surface-card mt-14 px-6 py-16 text-center">
              <p className="text-sm text-silver">
                Memuat khotbah...
              </p>
            </div>
          ) : error ? (
            <div className="surface-card mt-14 px-6 py-16 text-center">
              <h3 className="font-heading text-xl font-bold text-warm-white">
                Unable to Load Sermons.
              </h3>

              <p className="mt-4 text-sm leading-7 text-silver">
                {error}
              </p>
            </div>
          ) : sermons.length > 0 ? (
            <div className="mt-14 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {sermons.map((sermon) => (
                <article
                  key={sermon.id}
                  className="group overflow-hidden rounded-xl border border-white/10 bg-surface transition duration-300 hover:-translate-y-1 hover:border-gold/40"
                >
                  <div className="relative flex aspect-video items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_70%_30%,rgba(197,164,109,0.3),transparent_45%),linear-gradient(135deg,#292929,#080808)]">
                    {sermon.youtube_video_id ? (
                      <img
                        src={`https://img.youtube.com/vi/${sermon.youtube_video_id}/hqdefault.jpg`}
                        alt={`Thumbnail khotbah ${sermon.title}`}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="text-center">
                        <p className="font-heading text-xs font-bold tracking-[0.3em] text-gold">
                          JKI HOME CHURCH
                        </p>
                        <p className="mt-3 font-heading text-xl font-extrabold tracking-wider text-warm-white">
                          SERMON
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="p-6">
                    <p className="text-xs font-semibold tracking-wider text-gold">
                      {formatDate(sermon.preached_at)}
                    </p>

                    <h3 className="mt-4 font-heading text-xl font-bold text-warm-white transition group-hover:text-gold">
                      {sermon.title}
                    </h3>

                    {sermon.bible_verse && (
                      <p className="mt-3 text-sm text-silver">
                        {sermon.bible_verse}
                      </p>
                    )}

                    <Link
                      to={`/sermons/${sermon.slug}`}
                      className="mt-7 inline-flex items-center gap-3 text-sm font-semibold text-gold transition hover:gap-5"
                    >
                      Watch Message
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="surface-card mt-14 px-6 py-16 text-center sm:px-12 sm:py-20">
              <span className="text-4xl text-gold" aria-hidden="true">
                ✦
              </span>

              <h3 className="mt-6 font-heading text-2xl font-bold text-warm-white">
                Messages to Strengthen Your Faith.
              </h3>

              <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-silver">
                Kumpulan khotbah JKI Home Church akan segera
                tersedia di halaman ini. Nantikan pesan Firman
                Tuhan yang dapat menguatkan perjalanan imanmu.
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
          <p className="section-label">LISTEN. REFLECT. GROW.</p>

          <h2 className="section-title mx-auto mt-5 max-w-3xl">
            Let the Word
            <span className="block text-gold">Transform Your Life.</span>
          </h2>
        </div>
      </section>
    </>
  )
}

export default SermonsPage
