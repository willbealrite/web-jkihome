import { useEffect, useState } from 'react'
import { demoVisuals } from '../assets/jki_home_demo_visuals'
import { Link, useParams } from 'react-router'
import { getAnnouncementBySlug } from '../services/publicContentService'

function formatDate(date) {
  if (!date) return ''

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(date))
}

function AnnouncementDetailPage() {
  const { slug } = useParams()
  const [announcement, setAnnouncement] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadAnnouncement() {
      try {
        setLoading(true)
        setError(null)
        setAnnouncement(null)

        const data = await getAnnouncementBySlug(slug, {
          signal: controller.signal,
        })

        if (!controller.signal.aborted) {
          setAnnouncement(data)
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

    loadAnnouncement()

    return () => controller.abort()
  }, [slug])

  if (loading) {
    return (
      <section className="section-spacing min-h-[60vh] bg-charcoal">
        <div className="container-shell">
          <p className="text-sm text-silver">
            Memuat pengumuman...
          </p>
        </div>
      </section>
    )
  }

  if (error || !announcement) {
    return (
      <section className="section-spacing bg-charcoal">
        <div className="container-shell text-center">
          <p className="section-label">CHURCH ANNOUNCEMENTS</p>

          <h1 className="section-title mt-5">
            Announcement
            <span className="text-gold"> Not Found.</span>
          </h1>

          <p className="section-description mx-auto mt-6">
            {error || 'Pengumuman yang kamu cari belum tersedia atau mungkin sudah tidak dapat diakses.'}
          </p>

          <Link to="/announcements" className="btn btn-primary mt-10">
            <span aria-hidden="true">←</span>
            Back to Announcements
          </Link>
        </div>
      </section>
    )
  }

  const paragraphs = announcement.content
    ? announcement.content.split(/\r?\n/).filter((paragraph) => paragraph.trim())
    : []

  return (
    <>
      {/* ANNOUNCEMENT HEADER */}
      <section className="relative isolate overflow-hidden bg-black">
        <img
          src={demoVisuals.announcements}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-black/75" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_40%,rgba(197,164,109,0.15),transparent_45%)]" />

        <div className="container-shell py-20 sm:py-28">
          <Link
            to="/announcements"
            className="inline-flex items-center gap-3 text-sm font-semibold text-gold transition hover:gap-5"
          >
            <span aria-hidden="true">←</span>
            All Announcements
          </Link>

          <div className="mt-12 flex flex-wrap items-center gap-4">
            <p className="section-label">{announcement.category_name}</p>
            <span className="text-xs text-silver">
              {formatDate(announcement.event_date || announcement.published_at)}
            </span>
          </div>

          <h1 className="section-title mt-6 max-w-4xl text-4xl sm:text-5xl lg:text-6xl">
            {announcement.title}
          </h1>
        </div>
      </section>

      {/* ANNOUNCEMENT CONTENT */}
      <section className="section-spacing bg-charcoal">
        <article className="container-shell max-w-3xl">
          {announcement.image_url && (
            <img
              src={announcement.image_url}
              alt={announcement.image_alt_text || announcement.title}
              className="mb-10 h-auto max-h-[80vh] w-full rounded-xl border border-white/10 bg-black/30 object-contain"
            />
          )}

          <div className="space-y-6">
            {paragraphs.map((paragraph, index) => (
              <p
                key={`${announcement.id}-${index}`}
                className="text-base leading-8 text-warm-gray"
              >
                {paragraph}
              </p>
            ))}
          </div>

          {announcement.event_date && (
            <div className="surface-card mt-10 p-7 sm:p-9">
              <p className="section-label">EVENT INFORMATION</p>
              <p className="mt-5 text-sm leading-7 text-warm-gray">
                {formatDate(announcement.event_date)}
              </p>
            </div>
          )}

          <div className="mt-14 border-t border-white/10 pt-8">
            <Link
              to="/announcements"
              className="inline-flex items-center gap-3 text-sm font-semibold text-gold transition hover:gap-5"
            >
              <span aria-hidden="true">←</span>
              Back to All Announcements
            </Link>
          </div>
        </article>
      </section>
    </>
  )
}

export default AnnouncementDetailPage
