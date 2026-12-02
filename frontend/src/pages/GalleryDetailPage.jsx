import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { getGalleryAlbumBySlug } from '../services/publicContentService'

function formatGalleryDate(date) {
  if (!date) return ''

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(date))
}

function GalleryDetailPage() {
  const { slug } = useParams()
  const [album, setAlbum] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadAlbum() {
      setLoading(true)
      setError(null)
      setAlbum(null)

      try {
        const data = await getGalleryAlbumBySlug(slug, {
          signal: controller.signal,
        })
        if (!controller.signal.aborted) setAlbum(data)
      } catch (err) {
        if (!controller.signal.aborted && err.name !== 'AbortError') {
          setError(err)
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    loadAlbum()
    return () => controller.abort()
  }, [slug])

  if (loading) {
    return (
      <section className="section-spacing bg-charcoal">
        <div className="container-shell">
          <div className="h-8 w-48 animate-pulse rounded bg-white/10" />
          <div className="mt-8 h-16 max-w-xl animate-pulse rounded bg-white/10" />
          <div className="mt-14 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
              <div
                key={item}
                className="aspect-square animate-pulse rounded-lg bg-white/5"
              />
            ))}
          </div>
        </div>
      </section>
    )
  }

  if (error || !album) {
    return (
      <section className="section-spacing bg-charcoal">
        <div className="container-shell text-center">
          <p className="section-label">GALLERY COLLECTION</p>

          <h1 className="section-title mt-5">
            Album
            <span className="text-gold"> Not Found.</span>
          </h1>

          <p className="section-description mx-auto mt-6">
            {error
              ? 'Album belum dapat dimuat. Silakan coba kembali nanti.'
              : 'Album yang kamu cari belum tersedia atau mungkin sudah tidak dapat diakses.'}
          </p>

          <Link to="/gallery" className="btn btn-primary mt-10">
            <span aria-hidden="true">←</span>
            Back to Gallery
          </Link>
        </div>
      </section>
    )
  }

  return (
    <>
      {/* ALBUM HEADER */}
      <section className="relative isolate overflow-hidden bg-black">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_40%,rgba(197,164,109,0.15),transparent_45%)]" />

        <div className="container-shell py-20 sm:py-28">
          <Link
            to="/gallery"
            className="inline-flex items-center gap-3 text-sm font-semibold text-gold transition hover:gap-5"
          >
            <span aria-hidden="true">←</span>
            All Albums
          </Link>

          <p className="section-label mt-12">GALLERY ALBUM</p>

          <h1 className="section-title mt-6 max-w-4xl text-4xl sm:text-5xl lg:text-6xl">
            {album.title}
          </h1>

          {album.event_date && (
            <p className="mt-7 text-sm font-medium text-gold">
              {formatGalleryDate(album.event_date)}
            </p>
          )}

          {album.description && (
            <p className="section-description mt-5 max-w-2xl">
              {album.description}
            </p>
          )}
        </div>
      </section>

      {/* PHOTO COLLECTION */}
      <section className="section-spacing bg-charcoal">
        <div className="container-wide">
          {album.photos?.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {album.photos.map((photo) => (
                <figure
                  key={photo.id}
                  className="group relative aspect-square overflow-hidden rounded-lg border border-white/10 bg-surface"
                >
                  <img
                    src={photo.asset_url}
                    alt={photo.alt_text || photo.caption || album.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />

                  {photo.caption && (
                    <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/90 to-transparent p-4 pt-10 text-sm text-warm-white">
                      {photo.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          ) : (
            <div className="surface-card px-6 py-16 text-center sm:px-12 sm:py-20">
              <span className="text-4xl text-gold" aria-hidden="true">
                ✦
              </span>

              <h2 className="mt-6 font-heading text-2xl font-bold text-warm-white">
                Photos Coming Soon.
              </h2>

              <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-silver">
                Foto-foto dari album ini akan segera tersedia.
              </p>
            </div>
          )}

          <div className="mt-14 border-t border-white/10 pt-8">
            <Link
              to="/gallery"
              className="inline-flex items-center gap-3 text-sm font-semibold text-gold transition hover:gap-5"
            >
              <span aria-hidden="true">←</span>
              Back to All Albums
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}

export default GalleryDetailPage
