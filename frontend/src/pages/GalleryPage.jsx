import { Link } from 'react-router'
import { demoVisuals } from '../assets/jki_home_demo_visuals'
import { usePublicContent } from '../hooks/usePublicContent'

function formatGalleryDate(date) {
  if (!date) return ''

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(date))
}

function GalleryPage() {
  const { galleryAlbums, galleryError, loading } = usePublicContent()

  return (
    <>
      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-black">
        <img
          src={demoVisuals.gallery}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-black/75" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_40%,rgba(197,164,109,0.16),transparent_45%)]" />

        <div className="container-shell py-24 sm:py-32">
          <p className="section-label">LIFE TOGETHER</p>

          <h1 className="section-title mt-6 max-w-5xl text-5xl sm:text-6xl lg:text-7xl">
            Moments That
            <span className="block text-gold">Bring Us Together.</span>
          </h1>

          <p className="section-description mt-8 max-w-2xl">
            Melihat kembali momen penyembahan, pelayanan,
            dan kebersamaan keluarga JKI Home Church.
          </p>
        </div>
      </section>

      {/* ALBUM COLLECTION */}
      <section className="section-spacing bg-charcoal">
        <div className="container-wide">
          <div className="max-w-2xl">
            <p className="section-label">OUR MEMORIES</p>

            <h2 className="section-title mt-5">
              Church
              <span className="text-gold"> Moments.</span>
            </h2>

            <p className="section-description mt-5">
              Setiap momen adalah bagian dari perjalanan iman
              dan kehidupan bersama sebagai keluarga gereja.
            </p>
          </div>

          {loading ? (
            <div className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="aspect-4/5 animate-pulse rounded-xl border border-white/10 bg-white/5"
                />
              ))}
            </div>
          ) : galleryError ? (
            <div className="surface-card mt-14 px-6 py-16 text-center sm:px-12 sm:py-20">
              <h3 className="font-heading text-2xl font-bold text-warm-white">
                Gallery Unavailable.
              </h3>
              <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-silver">
                Gallery belum dapat dimuat. Silakan coba kembali nanti.
              </p>
            </div>
          ) : galleryAlbums.length > 0 ? (
            <div className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {galleryAlbums.map((album, index) => (
                <Link
                  key={album.id}
                  to={`/gallery/${album.slug}`}
                  className="group relative flex aspect-4/5 flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-surface p-5 transition duration-300 hover:-translate-y-1 hover:border-gold/50 sm:p-7"
                >
                  {album.cover_asset_url ? (
                    <img
                      src={album.cover_asset_url}
                      alt={album.cover_caption || album.title}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-contain transition duration-500"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_30%,rgba(197,164,109,0.25),transparent_45%),linear-gradient(145deg,#34302a,#080808)]" />
                  )}

                  <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/15 to-black/20" />

                  <div className="relative flex items-center justify-between">
                    <span className="text-xs font-bold tracking-widest text-gold">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="text-lg text-warm-white/70 transition group-hover:translate-x-1 group-hover:text-gold">
                      ↗
                    </span>
                  </div>

                  <div className="relative">
                    {album.event_date && (
                      <p className="mb-2 text-xs font-semibold tracking-wider text-gold">
                        {formatGalleryDate(album.event_date)}
                      </p>
                    )}
                    <h3 className="font-heading text-base font-bold text-warm-white sm:text-xl">
                      {album.title}
                    </h3>
                    <p className="mt-2 text-xs text-warm-white/60">
                      {Number(album.photo_count) || 0} Photos
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="surface-card mt-14 px-6 py-16 text-center sm:px-12 sm:py-20">
              <span className="text-4xl text-gold" aria-hidden="true">
                ✦
              </span>

              <h3 className="mt-6 font-heading text-2xl font-bold text-warm-white">
                Moments Worth Remembering.
              </h3>

              <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-silver">
                Dokumentasi kegiatan dan kebersamaan keluarga
                JKI Home Church akan segera hadir di sini.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* CLOSING */}
      <section className="relative isolate overflow-hidden bg-black">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_100%,rgba(197,164,109,0.12),transparent_55%)]" />

        <div className="container-shell py-20 text-center sm:py-24">
          <p className="section-label">ONE FAMILY IN CHRIST</p>

          <h2 className="section-title mx-auto mt-5 max-w-3xl">
            Every Moment
            <span className="block text-gold">Tells a Story.</span>
          </h2>
        </div>
      </section>
    </>
  )
}

export default GalleryPage
