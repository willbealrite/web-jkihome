import { useEffect, useState } from 'react'
import { demoVisuals } from '../assets/jki_home_demo_visuals'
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
  const [selectedPhoto, setSelectedPhoto] = useState(null)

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

  useEffect(() => {
    if (!selectedPhoto) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape') setSelectedPhoto(null)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedPhoto])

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
        <img
          src={demoVisuals.gallery}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-black/75" />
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
            <div className="columns-2 gap-3 sm:columns-3 lg:columns-4">
              {album.photos.map((photo) => (
                <figure
                  key={photo.id}
                  className="mb-3 inline-block w-full break-inside-avoid overflow-hidden rounded-lg border border-white/10 bg-surface align-top"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedPhoto(photo)}
                    aria-label={`Perbesar foto ${photo.alt_text || photo.caption || album.title}`}
                    className="block w-full cursor-zoom-in"
                  >
                    <img
                      src={photo.asset_url}
                      alt={photo.alt_text || photo.caption || album.title}
                      loading="lazy"
                      className="block h-auto w-full object-contain"
                    />
                  </button>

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

      {selectedPhoto && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/95 p-4 sm:p-8">
          <button
            type="button"
            aria-label="Tutup preview gambar"
            onClick={() => setSelectedPhoto(null)}
            className="absolute inset-0 h-full w-full cursor-zoom-out"
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-label="Preview foto Gallery"
            className="relative z-10 flex max-h-full max-w-full flex-col items-center"
          >
            <button
              type="button"
              onClick={() => setSelectedPhoto(null)}
              className="mb-3 self-end rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              Tutup ✕
            </button>

            <img
              src={selectedPhoto.asset_url}
              alt={selectedPhoto.alt_text || selectedPhoto.caption || album.title}
              className="max-h-[78vh] max-w-[92vw] rounded-lg object-contain shadow-2xl"
            />

            {selectedPhoto.caption && (
              <p className="mt-3 max-w-3xl text-center text-sm text-white/80">
                {selectedPhoto.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  )
}

export default GalleryDetailPage
