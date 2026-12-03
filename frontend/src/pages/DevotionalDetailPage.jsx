import { useEffect, useState } from 'react'
import { demoVisuals } from '../assets/jki_home_demo_visuals'
import { Link, useParams } from 'react-router'
import { getDevotionalBySlug } from '../services/publicContentService'

function formatDate(date) {
  if (!date) return ''

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(date))
}

function DevotionalDetailPage() {
  const { slug } = useParams()

  const [devotional, setDevotional] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadDevotional() {
      try {
        setLoading(true)
        setError(null)
        setDevotional(null)

        const data = await getDevotionalBySlug(slug, {
          signal: controller.signal,
        })

        if (!controller.signal.aborted) {
          setDevotional(data)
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

    loadDevotional()

    return () => controller.abort()
  }, [slug])

  if (loading) {
    return (
      <section className="section-spacing bg-charcoal">
        <div className="container-shell text-center">
          <p className="text-sm text-silver">
            Memuat renungan...
          </p>
        </div>
      </section>
    )
  }

  if (error || !devotional) {
    return (
      <section className="section-spacing bg-charcoal">
        <div className="container-shell text-center">
          <p className="section-label">DAILY DEVOTIONAL</p>

          <h1 className="section-title mt-5">
            Devotional
            <span className="text-gold"> Not Found.</span>
          </h1>

          <p className="section-description mx-auto mt-6">
            {error
              ? 'Terjadi kendala saat memuat renungan. Silakan coba kembali nanti.'
              : 'Renungan yang kamu cari belum tersedia atau mungkin sudah tidak dapat diakses.'}
          </p>

          <Link to="/devotional" className="btn btn-primary mt-10">
            <span aria-hidden="true">←</span>
            Back to Devotionals
          </Link>
        </div>
      </section>
    )
  }

  return (
    <>
      {/* ARTICLE HEADER */}
      <section className="relative isolate overflow-hidden bg-black">
        <img
          src={demoVisuals.devotional}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-black/75" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_40%,rgba(197,164,109,0.15),transparent_45%)]" />

        <div className="container-shell py-20 sm:py-28">
          <Link
            to="/devotional"
            className="inline-flex items-center gap-3 text-sm font-semibold text-gold transition hover:gap-5"
          >
            <span aria-hidden="true">←</span>
            All Devotionals
          </Link>

          <p className="section-label mt-12">
            {formatDate(devotional.date)}
          </p>

          <h1 className="section-title mt-6 max-w-4xl text-4xl sm:text-5xl lg:text-6xl">
            {devotional.title}
          </h1>

          {devotional.bible_verse && (
            <p className="mt-8 text-base font-medium text-gold">
              {devotional.bible_verse}
            </p>
          )}
        </div>
      </section>

      {/* ARTICLE CONTENT */}
      <section className="section-spacing bg-charcoal">
        <article className="container-shell max-w-3xl">
          {devotional.content && (
            <div className="space-y-6">
              {devotional.content
                .split(/\r?\n/)
                .filter((paragraph) => paragraph.trim())
                .map((paragraph, index) => (
                  <p
                    key={`${devotional.id}-${index}`}
                    className="text-base leading-8 text-warm-gray"
                  >
                    {paragraph}
                  </p>
                ))}
            </div>
          )}

          {devotional.reflection && (
            <div className="surface-card mt-12 p-7 sm:p-9">
              <p className="section-label">REFLECTION</p>

              <p className="mt-5 text-base leading-8 text-warm-gray">
                {devotional.reflection}
              </p>
            </div>
          )}

          {devotional.prayer && (
            <div className="surface-card mt-6 p-7 sm:p-9">
              <p className="section-label">LET US PRAY</p>

              <p className="mt-5 text-base leading-8 text-warm-gray">
                {devotional.prayer}
              </p>
            </div>
          )}

          <div className="mt-14 border-t border-white/10 pt-8">
            <Link
              to="/devotional"
              className="inline-flex items-center gap-3 text-sm font-semibold text-gold transition hover:gap-5"
            >
              <span aria-hidden="true">←</span>
              Back to All Devotionals
            </Link>
          </div>
        </article>
      </section>
    </>
  )
}

export default DevotionalDetailPage
