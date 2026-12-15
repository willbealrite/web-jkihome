import { Link } from 'react-router'
import { usePublicContent } from '../hooks/usePublicContent'
import { demoVisuals } from '../assets/jki_home_demo_visuals'

function formatSermonDate(date) {
  if (!date) return ''

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(date))
}

function formatAnnouncementDate(date) {
  if (!date) return ''

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(date))
}

function HomePage() {
  const {
    churchSettings,
    homepageSettings,
    currentTheme,
    speakerFlyers,
    devotionals,
    sermons,
    announcements,
    galleryAlbums,
    galleryError,
    loading,
    devotionalError,
    sermonError,
    announcementError,
  } = usePublicContent()

  const sectionVisibility = homepageSettings?.sectionVisibility ?? {}
  const featuredAnnouncementId = homepageSettings?.featuredAnnouncement?.id
  const featuredAnnouncement = announcements.find(
    (item) => item.id === featuredAnnouncementId,
  )
  const homepageAnnouncements = featuredAnnouncement
    ? [
        featuredAnnouncement,
        ...announcements.filter((item) => item.id !== featuredAnnouncementId),
      ]
    : announcements
  const hero = homepageSettings?.hero ?? {}
  const themeYear =
    currentTheme?.year || new Date().getFullYear()

  const annualTheme =
    currentTheme?.annualTheme?.title || 'THE YEAR OF PREPARATION'

  const heroTitle = hero.title
  const heroDescription =
    hero.description ||
    'Bertumbuh dalam Firman, hidup dalam penyembahan, dan berjalan bersama Kristus.'

  const heroCtaText = hero.cta?.text || 'Discover Our Church'
  const heroCtaUrl = hero.cta?.url || '/about'
  const heroBackground = hero.backgroundImage || demoVisuals.homeWide

  const isExternalHeroCta = /^https?:\/\//i.test(heroCtaUrl)

  const aboutDescription =
    churchSettings?.shortDescription ||
    'JKI Home Church adalah tempat untuk bertumbuh dalam iman, mengenal Firman Tuhan, dan membangun kehidupan bersama dalam Kristus.'

  const showHero = sectionVisibility.hero !== false
  const showAbout = sectionVisibility.aboutChurch !== false

  return (
    <>
      {/* HERO + PARALLAX BACKGROUND */}
      {(showHero || showAbout) && (
        <div className="relative isolate">
          {showHero && (
            <div className="pointer-events-none sticky top-20 z-0 -mb-[calc(100svh-5rem)] h-[calc(100svh-5rem)] overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_45%,rgba(197,164,109,0.18),transparent_45%),linear-gradient(110deg,#080808_15%,#171717_65%,#080808)]" />

              {heroBackground && (
                <img
                  src={heroBackground}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              )}

              <div className="absolute inset-0 bg-linear-to-r from-black via-black/80 to-black/20" />

              <div className="absolute -right-40 top-1/2 h-140 w-140 -translate-y-1/2 rounded-full border border-gold/10 shadow-[0_0_150px_rgba(197,164,109,0.08)]" />

              <div className="absolute bottom-0 right-0 hidden h-1/2 w-1/3 bg-[radial-gradient(ellipse_at_bottom_right,rgba(197,164,109,0.12),transparent_65%)] lg:block" />
            </div>
          )}

          {/* HERO CONTENT */}
          {showHero && (
            <section className="relative z-10 flex min-h-[calc(100svh-5rem)] items-center overflow-hidden bg-transparent">
              <div className="container-wide py-24 sm:py-32">
                <div className="max-w-4xl">
                  <p className="section-label">{themeYear} {annualTheme}</p>

                  <h1 className="mt-7 font-heading text-5xl font-extrabold leading-[1.08] tracking-tight text-warm-white sm:text-6xl lg:text-8xl">
                    {heroTitle ? (
                      heroTitle
                    ) : (
                      <>
                        House of
                        <span className="mt-2 block text-6xl text-gold sm:text-7xl lg:text-9xl">
                          Metanoia
                        </span>
                      </>
                    )}
                  </h1>

                  <p className="mt-8 max-w-xl text-base leading-8 text-warm-gray/75 sm:text-lg">
                    {heroDescription}
                  </p>

                  <div className="mt-10 flex flex-col gap-4 sm:flex-row">
                    {isExternalHeroCta ? (
                      <a
                        href={heroCtaUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-primary min-w-48"
                      >
                        {heroCtaText}
                        <span aria-hidden="true">→</span>
                      </a>
                    ) : (
                      <Link
                        to={heroCtaUrl}
                        className="btn btn-primary min-w-48"
                      >
                        {heroCtaText}
                        <span aria-hidden="true">→</span>
                      </Link>
                    )}

                    <Link to="/services" className="btn btn-outline min-w-48">
                      Our Services
                    </Link>
                  </div>
                </div>

                <div className="mt-20 flex items-center gap-4 sm:mt-28">
                  <span className="h-px w-12 bg-gold" />
                  <span className="text-xs font-semibold tracking-[0.2em] text-silver">
                    WELCOME HOME
                  </span>
                </div>
              </div>
            </section>
          )}

          {/* ABOUT */}
          {showAbout && (
            <section className="relative z-20 section-spacing bg-charcoal">
              <div className="container-shell grid gap-10 lg:grid-cols-2 lg:items-center">
                <div>
                  <p className="section-label">WELCOME HOME</p>
                  <h2 className="section-title mt-5">
                    More Than a Church.
                    <span className="block text-gold">A Place to Belong.</span>
                  </h2>
                </div>

                <div>
                  <p className="section-description">
                    {aboutDescription}
                  </p>

                  <Link
                    to="/about"
                    className="-mx-2 inline-flex shrink-0 origin-left items-center gap-3 rounded-md px-2 py-1 text-sm font-semibold text-gold transition-all duration-300 hover:-translate-x-1 hover:bg-gold/10 hover:text-warm-white hover:shadow-[0_0_18px_rgba(197,164,109,0.12)]"
                  >
                    Get to Know Us <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </section>
          )}
        </div>
      )}

      {/* SERVICES */}
      {sectionVisibility.serviceSchedule !== false && (
      <section className="relative z-10 section-spacing bg-black">
        <div className="container-wide">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="section-label">GATHER & GROW</p>
              <h2 className="section-title mt-5 max-w-2xl">
                Life Is Better
                <span className="block text-gold">Together.</span>
              </h2>
              <p className="section-description mt-5">
                Temukan ruang untuk beribadah, bersekutu, berdoa,
                dan bertumbuh bersama keluarga JKI Home Church.
              </p>
            </div>

            <Link
              to="/services"
              className="-mx-2 inline-flex shrink-0 origin-left items-center gap-3 rounded-md px-2 py-1 text-sm font-semibold text-gold transition-all duration-300 hover:-translate-x-1 hover:bg-gold/10 hover:text-warm-white hover:shadow-[0_0_18px_rgba(197,164,109,0.12)]"
            >
              View All Services <span aria-hidden="true">→</span>
            </Link>
          </div>

          {speakerFlyers.length > 0 ? (
            <div className="mt-14">
              <img
                src={speakerFlyers[0].asset_url}
                alt={
                  speakerFlyers[0].alt_text ||
                  speakerFlyers[0].file_name ||
                  'JKI Home Church E-Flyer'
                }
                loading="lazy"
                className="mx-auto h-auto max-h-[70vh] w-full rounded-xl bg-black/30 object-contain"
              />
            </div>
          ) : (
            <p className="mt-14 text-sm text-silver">
              Belum ada E-Flyer yang tersedia.
            </p>
          )}
        </div>
      </section>
      )}

      {/* DEVOTIONALS */}
      <section className="section-spacing bg-charcoal">
        <div className="container-wide">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="section-label">GROW IN THE WORD</p>
              <h2 className="section-title mt-5">
                Daily Words.
                <span className="block text-gold">Daily Growth.</span>
              </h2>
              <p className="section-description mt-5">
                Luangkan waktu untuk merenungkan Firman Tuhan dan
                membangun kehidupan rohani setiap hari.
              </p>
            </div>

            <Link
              to="/devotional"
              className="-mx-2 inline-flex shrink-0 origin-left items-center gap-3 rounded-md px-2 py-1 text-sm font-semibold text-gold transition-all duration-300 hover:-translate-x-1 hover:bg-gold/10 hover:text-warm-white hover:shadow-[0_0_18px_rgba(197,164,109,0.12)]"
            >
              View All Devotionals <span aria-hidden="true">→</span>
            </Link>
          </div>

          {loading ? (
            <div className="surface-card mt-14 px-6 py-12 text-center">
              <p className="text-sm text-silver">
                Memuat renungan harian...
              </p>
            </div>
          ) : devotionalError ? (
            <div className="surface-card mt-14 px-6 py-12 text-center">
              <p className="text-sm text-silver">
                Renungan harian belum dapat dimuat saat ini.
              </p>
            </div>
          ) : devotionals.length > 0 ? (
            <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {devotionals.slice(0, 3).map((item) => (
                <article
                  key={item.id}
                  className="group surface-card flex flex-col p-7 transition duration-300 hover:-translate-y-1 hover:border-gold/50"
                >
                  <div className="flex items-center justify-between">
                    <span className="section-label">DAILY DEVOTIONAL</span>
                    <span className="text-xs text-silver">
                      {item.date
                        ? new Intl.DateTimeFormat('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            timeZone: 'Asia/Jakarta',
                          }).format(new Date(item.date))
                        : ''}
                    </span>
                  </div>

                  <h3 className="mt-10 font-heading text-2xl font-bold text-warm-white transition group-hover:text-gold">
                    {item.title}
                  </h3>

                  {item.bible_verse && (
                    <p className="mt-5 flex-1 border-t border-white/10 pt-5 text-sm leading-7 text-gold">
                      {item.bible_verse}
                    </p>
                  )}

                  <Link
                    to={`/devotional/${item.slug}`}
                    className="mt-8 inline-flex items-center gap-3 text-sm font-semibold text-gold transition hover:gap-5"
                  >
                    Read More <span aria-hidden="true">→</span>
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="surface-card mt-14 px-6 py-12 text-center">
              <h3 className="font-heading text-xl font-bold text-warm-white">
                A Moment in the Word.
              </h3>
              <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-silver">
                Renungan harian akan segera tersedia.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* SERMONS */}
      {sectionVisibility.featuredSermon !== false && (
        <section className="section-spacing bg-black">
          <div className="container-wide">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="section-label">WATCH & LISTEN</p>

                <h2 className="section-title mt-5">
                  Messages That
                  <span className="block text-gold">Inspire Faith.</span>
                </h2>

                <p className="section-description mt-5">
                  Dengarkan kembali pesan Firman Tuhan dan temukan
                  penguatan untuk perjalanan iman setiap hari.
                </p>
              </div>

              <Link
                to="/sermons"
                className="-mx-2 inline-flex shrink-0 origin-left items-center gap-3 rounded-md px-2 py-1 text-sm font-semibold text-gold transition-all duration-300 hover:-translate-x-1 hover:bg-gold/10 hover:text-warm-white hover:shadow-[0_0_18px_rgba(197,164,109,0.12)]"
              >
                View All Sermons <span aria-hidden="true">→</span>
              </Link>
            </div>

            {loading ? (
              <div className="surface-card mt-14 px-6 py-12 text-center">
                <p className="text-sm text-silver">Memuat khotbah...</p>
              </div>
            ) : sermonError ? (
              <div className="surface-card mt-14 px-6 py-12 text-center">
                <p className="text-sm text-silver">
                  Khotbah belum dapat dimuat. Silakan coba kembali nanti.
                </p>
              </div>
            ) : sermons.length > 0 ? (
              <div className="mt-14 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
                {sermons.slice(0, 3).map((sermon) => (
                  <article
                    key={sermon.id}
                    className="group overflow-hidden rounded-xl border border-white/10 bg-surface transition duration-300 hover:-translate-y-1 hover:border-gold/40"
                  >
                    <div className="relative aspect-video overflow-hidden bg-[radial-gradient(ellipse_at_70%_30%,rgba(197,164,109,0.3),transparent_45%),linear-gradient(135deg,#292929,#080808)]">
                      {sermon.youtube_video_id && (
                        <img
                          src={`https://img.youtube.com/vi/${sermon.youtube_video_id}/hqdefault.jpg`}
                          alt={`Thumbnail khotbah ${sermon.title}`}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      )}
                    </div>

                    <div className="p-6">
                      <p className="text-xs font-semibold tracking-wider text-gold">
                        {formatSermonDate(sermon.preached_at)}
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
                        className="btn btn-primary mt-7 self-start"
                      >
                        Watch Message <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="surface-card mt-14 px-6 py-12 text-center">
                <h3 className="font-heading text-xl font-bold text-warm-white">
                  Messages to Strengthen Your Faith.
                </h3>
                <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-silver">
                  Kumpulan khotbah JKI Home Church akan segera tersedia.
                  Nantikan pesan Firman Tuhan yang menguatkan iman.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ANNOUNCEMENTS */}
      {sectionVisibility.announcements !== false && (
        <section className="section-spacing bg-charcoal">
          <div className="container-wide">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="section-label">WHAT'S HAPPENING</p>
                <h2 className="section-title mt-5">
                  Stay in the
                  <span className="block text-gold">Know.</span>
                </h2>
                <p className="section-description mt-5">
                  Temukan informasi dan kabar terbaru seputar kehidupan
                  serta kegiatan JKI Home Church.
                </p>
              </div>

              <Link
                to="/announcements"
                className="-mx-2 inline-flex shrink-0 origin-left items-center gap-3 rounded-md px-2 py-1 text-sm font-semibold text-gold transition-all duration-300 hover:-translate-x-1 hover:bg-gold/10 hover:text-warm-white hover:shadow-[0_0_18px_rgba(197,164,109,0.12)]"
              >
                View All Announcements
                <span aria-hidden="true">→</span>
              </Link>
            </div>

            {loading ? (
              <div className="surface-card mt-14 px-6 py-12 text-center">
                <p className="text-sm text-silver">
                  Memuat pengumuman...
                </p>
              </div>
            ) : announcementError ? (
              <div className="surface-card mt-14 px-6 py-12 text-center">
                <p className="text-sm text-silver">
                  Pengumuman belum dapat dimuat. Silakan coba kembali nanti.
                </p>
              </div>
            ) : announcements.length > 0 ? (
              <div className="mt-14 grid gap-6 lg:grid-cols-2">
                {homepageAnnouncements.slice(0, 2).map((item) => (
                  <article
                    key={item.id}
                    className="surface-card flex flex-col p-7 transition duration-300 hover:border-gold/50 sm:p-9"
                  >
                    {item.image_url && (
                      <img
                        src={item.image_url}
                        alt={item.image_alt_text || item.title}
                        className="mb-7 max-h-105 w-full rounded-lg object-contain"
                        loading="lazy"
                      />
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="section-label">
                        {item.category_name}
                      </span>
                      <span className="text-xs text-silver">
                        {formatAnnouncementDate(
                          item.event_date || item.published_at,
                        )}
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
                      className="btn btn-primary mt-8 self-start"
                    >
                      Read Announcement
                      <span aria-hidden="true">→</span>
                    </Link>
                  </article>
                ))}
              </div>
            ) : (
              <div className="surface-card mt-14 px-6 py-12 text-center">
                <h3 className="font-heading text-xl font-bold text-warm-white">
                  Stay Connected with JKI Home Church.
                </h3>
                <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-silver">
                  Informasi dan pengumuman terbaru gereja akan tersedia di sini.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* GALLERY PREVIEW */}
      <section className="section-spacing bg-black">
        <div className="container-wide">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="section-label">LIFE TOGETHER</p>
              <h2 className="section-title mt-5">
                Moments That
                <span className="block text-gold">Bring Us Together.</span>
              </h2>
              <p className="section-description mt-5">
                Melihat kembali momen penyembahan, pelayanan,
                dan kebersamaan keluarga JKI Home Church.
              </p>
            </div>

            <Link
              to="/gallery"
              className="-mx-2 inline-flex shrink-0 origin-left items-center gap-3 rounded-md px-2 py-1 text-sm font-semibold text-gold transition-all duration-300 hover:-translate-x-1 hover:bg-gold/10 hover:text-warm-white hover:shadow-[0_0_18px_rgba(197,164,109,0.12)]"
            >
              Explore Gallery
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          {galleryError ? (
            <div className="surface-card mt-14 px-6 py-12 text-center">
              <p className="text-sm text-silver">
                Gallery belum dapat dimuat. Silakan coba kembali nanti.
              </p>
            </div>
          ) : loading ? (
            <div className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="aspect-4/5 animate-pulse rounded-xl border border-white/10 bg-white/5"
                />
              ))}
            </div>
          ) : galleryAlbums.length > 0 ? (
            <div className="mt-14 columns-2 gap-4 sm:columns-3 lg:columns-4">
              {galleryAlbums.slice(0, 4).map((album, index) => (
                <Link
                  key={album.id}
                  to={`/gallery/${album.slug}`}
                  className="group relative mb-4 inline-block w-full break-inside-avoid overflow-hidden rounded-xl border border-white/10 bg-surface align-top transition duration-300 hover:-translate-y-1 hover:border-gold/50"
                >
                  {album.cover_asset_url ? (
                    <img
                      src={album.cover_asset_url}
                      alt={album.cover_caption || album.title}
                      loading="lazy"
                      className="block h-auto w-full object-contain transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="aspect-4/5 bg-[radial-gradient(ellipse_at_70%_30%,rgba(197,164,109,0.25),transparent_45%),linear-gradient(145deg,#34302a,#080808)]" />
                  )}

                  <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/90 via-black/15 to-black/20" />

                  <div className="absolute inset-0 flex flex-col justify-between p-5 sm:p-7">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold tracking-widest text-gold">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="text-lg text-warm-white/70 transition group-hover:translate-x-1 group-hover:text-gold">
                        ↗
                      </span>
                    </div>

                    <div>
                      {album.event_date && (
                        <p className="mb-2 text-xs font-semibold tracking-wider text-gold">
                          {formatAnnouncementDate(album.event_date)}
                        </p>
                      )}
                      <h3 className="font-heading text-base font-bold text-warm-white sm:text-xl">
                        {album.title}
                      </h3>
                      <p className="mt-2 text-xs text-warm-white/60">
                        {Number(album.photo_count) || 0} Photos
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="surface-card mt-14 px-6 py-12 text-center">
              <p className="text-sm leading-7 text-silver">
                Dokumentasi kegiatan dan kebersamaan keluarga JKI Home Church akan segera hadir di sini.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* VISIT US CTA */}
      <section className="relative isolate overflow-hidden bg-charcoal">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_75%_50%,rgba(197,164,109,0.16),transparent_50%)]" />

        <div className="container-shell flex flex-col items-start justify-between gap-8 py-20 sm:py-28 lg:flex-row lg:items-center">
          <div>
            <p className="section-label">YOU ARE WELCOME HERE</p>
            <h2 className="section-title mt-5 max-w-3xl">
              We'd Love to
              <span className="block text-gold">Meet You.</span>
            </h2>
            <p className="section-description mt-5">
              Mari beribadah dan bertumbuh bersama keluarga JKI Home Church.
            </p>
          </div>

          <Link
            to="/contact"
            className="btn btn-primary shrink-0"
          >
            Plan Your Visit
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

    </>
  )
}

export default HomePage
