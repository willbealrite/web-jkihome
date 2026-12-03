import { useEffect, useState } from 'react'
import { demoVisuals } from '../assets/jki_home_demo_visuals'
import { Link, useParams } from 'react-router'
import { getSermonBySlug } from '../services/publicContentService'

function formatDate(date) {
  if (!date) return ''

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(date))
}

function SermonDetailPage() {
  const { slug } = useParams()

  const [sermon, setSermon] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadSermon() {
      try {
        setLoading(true)
        setError(null)
        setSermon(null)

        const data = await getSermonBySlug(slug, {
          signal: controller.signal,
        })

        if (!controller.signal.aborted) {
          setSermon(data)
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

    loadSermon()

    return () => controller.abort()
  }, [slug])

  if (loading) {
    return (
      <section className="section-spacing min-h-[60vh] bg-black">
        <div className="container-shell">
          <p className="text-sm text-silver">
            Memuat detail khotbah...
          </p>
        </div>
      </section>
    )
  }

  if (error || !sermon) {
    return (
      <section className="section-spacing min-h-[60vh] bg-black">
        <div className="container-shell">
          <p className="section-label">SERMON</p>

          <h1 className="section-title mt-5">
            {error ? 'Unable to Load Sermon.' : 'Sermon Not Found.'}
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-7 text-silver">
            {error || 'Khotbah yang kamu cari tidak ditemukan atau belum tersedia.'}
          </p>

          <Link
            to="/sermons"
            className="mt-8 inline-flex items-center gap-3 text-sm font-semibold text-gold transition hover:gap-5"
          >
            <span aria-hidden="true">←</span>
            Back to Sermons
          </Link>
        </div>
      </section>
    )
  }

  return (
    <>
      {/* SERMON HEADER */}
      <section className="relative isolate overflow-hidden bg-black">
        <img
          src={demoVisuals.sermons}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-black/75" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_40%,rgba(197,164,109,0.14),transparent_45%)]" />

        <div className="container-shell py-20 sm:py-28">
          <Link
            to="/sermons"
            className="inline-flex items-center gap-3 text-sm font-medium text-silver transition hover:text-gold"
          >
            <span aria-hidden="true">←</span>
            All Sermons
          </Link>

          <div className="mt-12 max-w-4xl">
            <p className="section-label">
              {formatDate(sermon.preached_at)}
            </p>

            <h1 className="section-title mt-6 text-4xl sm:text-5xl lg:text-6xl">
              {sermon.title}
            </h1>

            {sermon.bible_verse && (
              <p className="mt-7 text-base font-medium text-gold sm:text-lg">
                {sermon.bible_verse}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* SERMON VIDEO & DESCRIPTION */}
      <section className="section-spacing bg-charcoal">
        <div className="container-wide">
          <div className="mx-auto max-w-5xl">
            {sermon.youtube_video_id ? (
              <div className="aspect-video overflow-hidden rounded-xl border border-white/10 bg-black shadow-2xl">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(sermon.youtube_video_id)}`}
                  title={sermon.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="flex aspect-video items-center justify-center rounded-xl border border-white/10 bg-black px-6 text-center">
                <p className="text-sm text-silver">
                  Video khotbah belum tersedia.
                </p>
              </div>
            )}

            {sermon.description && (
              <div className="mt-12">
                <p className="section-label">ABOUT THIS MESSAGE</p>

                <div className="mt-5 whitespace-pre-line text-sm leading-8 text-silver sm:text-base">
                  {sermon.description}
                </div>
              </div>
            )}

            <div className="mt-14 border-t border-white/10 pt-8">
              <Link
                to="/sermons"
                className="inline-flex items-center gap-3 text-sm font-semibold text-gold transition hover:gap-5"
              >
                <span aria-hidden="true">←</span>
                Back to All Sermons
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default SermonDetailPage
