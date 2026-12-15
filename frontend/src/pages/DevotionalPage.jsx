import { useEffect, useState } from 'react'
import { demoVisuals } from '../assets/jki_home_demo_visuals'
import { Link } from 'react-router'
import { getDevotionals } from '../services/publicContentService'

function formatDate(date) {
  if (!date) return ''

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(date))
}

function DevotionalPage() {
  const [devotionals, setDevotionals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadDevotionals() {
      try {
        setLoading(true)
        setError(null)

        const data = await getDevotionals({
          signal: controller.signal,
        })

        if (!controller.signal.aborted) {
          setDevotionals(data)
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

    loadDevotionals()

    return () => controller.abort()
  }, [])

  return (
    <>
      {/* HERO + PARALLAX BACKGROUND */}
      <div className="relative isolate overflow-clip">
        <div className="pointer-events-none sticky top-20 z-0 -mb-[calc(100svh-5rem)] h-[calc(100svh-5rem)] overflow-hidden">
          <img
            src={demoVisuals.devotional}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-black/75" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_40%,rgba(197,164,109,0.16),transparent_45%)]" />
        </div>

        <section className="relative z-10 flex min-h-[calc(100svh-5rem)] items-center overflow-hidden bg-transparent">
          <div className="container-shell py-24 sm:py-32">
          <p className="section-label">GROW IN THE WORD</p>

          <h1 className="section-title mt-6 max-w-5xl text-5xl sm:text-6xl lg:text-7xl">
            Be Inspired.
            <span className="block text-gold">Live His Word.</span>
          </h1>

          <p className="section-description mt-8 max-w-2xl">
            Luangkan waktu untuk merenungkan Firman Tuhan,
            memperbarui hati dan pikiran kita untuk dapat bertumbuh
            dalam perjalanan iman setiap hari bersama Tuhan.
          </p>
          </div>
        </section>

        {/* DEVOTIONAL LIST */}
        <section className="relative z-20 section-spacing bg-charcoal">
        <div className="container-wide">
          <div className="max-w-2xl">
            <p className="section-label">DAILY REFLECTIONS</p>

            <h2 className="section-title mt-5">
              Daily
              <span className="text-gold"> Devotional.</span>
            </h2>

            <p className="section-description mt-5">
              Renungan singkat untuk menolong kita memahami Firman
              dan menerapkannya dalam kehidupan sehari-hari.
            </p>
          </div>

          {loading ? (
            <div className="surface-card mt-14 px-6 py-16 text-center">
              <p className="text-sm text-silver">
                Memuat renungan harian...
              </p>
            </div>
          ) : error ? (
            <div className="surface-card mt-14 px-6 py-16 text-center">
              <h3 className="font-heading text-xl font-bold text-warm-white">
                Unable to Load Devotionals.
              </h3>

              <p className="mt-4 text-sm leading-7 text-silver">
                {error}
              </p>
            </div>
          ) : devotionals.length > 0 ? (
            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {devotionals.map((item) => (
                <article
                  key={item.id}
                  className="surface-card flex flex-col p-7 transition duration-300 hover:-translate-y-1 hover:border-gold/50"
                >
                  <p className="text-xs font-semibold tracking-widest text-gold">
                    {formatDate(item.date)}
                  </p>

                  <h3 className="mt-5 font-heading text-2xl font-bold text-warm-white">
                    {item.title}
                  </h3>

                  {item.bible_verse && (
                    <p className="mt-6 border-t border-white/10 pt-5 text-sm text-gold">
                      {item.bible_verse}
                    </p>
                  )}

                  <Link
                    to={`/devotional/${item.slug}`}
                    className="mt-7 inline-flex items-center gap-3 text-sm font-semibold text-gold transition hover:gap-5"
                  >
                    Read Devotional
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
                A Moment in the Word.
              </h3>

              <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-silver">
                Renungan harian akan segera tersedia di halaman ini.
                Mari terus membangun kehidupan yang berakar dalam
                Firman Tuhan.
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
          <p className="section-label">ROOTED IN HIS WORD</p>

          <h2 className="section-title mx-auto mt-5 max-w-3xl">
            Let His Word
            <span className="block text-gold">Shape Your Life.</span>
          </h2>
        </div>
      </section>
    </>
  )
}

export default DevotionalPage
