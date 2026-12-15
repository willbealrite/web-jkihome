import { Link } from 'react-router'
import { demoVisuals } from '../assets/jki_home_demo_visuals'
import { usePublicContent } from '../hooks/usePublicContent'

function ServicesPage() {
  const { churchSettings, speakerFlyers, loading, error } = usePublicContent()

  const ministryData = churchSettings?.ministries
  const ministries = Array.isArray(ministryData)
    ? ministryData
    : Array.isArray(ministryData?.ministries)
      ? ministryData.ministries
      : []

  return (
    <>
      {/* HERO + PARALLAX BACKGROUND */}
      <div className="relative isolate overflow-clip">
        <div className="pointer-events-none sticky top-20 z-0 -mb-[calc(100svh-5rem)] h-[calc(100svh-5rem)] overflow-hidden">
          <img
            src={demoVisuals.services}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-black/75" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_40%,rgba(197,164,109,0.15),transparent_45%)]" />
        </div>

        <section className="relative z-10 flex min-h-[calc(100svh-5rem)] items-center overflow-hidden bg-transparent">
          <div className="container-shell py-24 sm:py-32">
          <p className="section-label">GATHER & GROW</p>

          <h1 className="section-title mt-6 max-w-5xl text-5xl sm:text-6xl lg:text-7xl">
            Find Your Place.
            <span className="block text-gold">Grow Together.</span>
          </h1>

          <p className="section-description mt-8 max-w-2xl">
            Ada tempat untuk setiap orang bertumbuh, beribadah,
            berdoa, dan membangun kehidupan bersama di JKI Home Church.
          </p>

          <Link to="/contact" className="btn btn-primary mt-10">
            Plan Your Visit
            <span aria-hidden="true">→</span>
          </Link>
          </div>
        </section>

        {/* SCHEDULE */}
        <section className="relative z-20 section-spacing bg-charcoal">
        <div className="container-wide">
          <div className="max-w-2xl">
            <p className="section-label">WEEKLY GATHERINGS</p>

            <h2 className="section-title mt-5">
              Services &
              <span className="text-gold"> Community.</span>
            </h2>

            <p className="section-description mt-5">
              Temukan jadwal ibadah dan kegiatan komunitas
              JKI Home Church.
            </p>
          </div>

          {loading && (
            <p className="mt-14 text-sm text-silver">
              Memuat E-Flyer...
            </p>
          )}

          {!loading && error && (
            <p className="mt-14 text-sm text-silver">
              E-Flyer belum dapat dimuat. Silakan coba kembali nanti.
            </p>
          )}

          {!loading && !error && speakerFlyers.length === 0 && (
            <p className="mt-14 text-sm text-silver">
              Belum ada E-Flyer yang tersedia.
            </p>
          )}

          {!loading && !error && speakerFlyers.length > 0 && (
            <div className="mt-14 grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {speakerFlyers.map((flyer) => (
                <article
                  key={flyer.id}
                  className="surface-card overflow-hidden p-4 transition duration-300 hover:-translate-y-1 hover:border-gold/50 sm:p-5"
                >
                  <img
                    src={flyer.asset_url}
                    alt={flyer.alt_text || flyer.file_name || 'JKI Home Church E-Flyer'}
                    loading="lazy"
                    className="mx-auto h-auto max-h-[70vh] w-full rounded-lg bg-black/30 object-contain"
                  />
                </article>
              ))}
            </div>
          )}
        </div>
        </section>
      </div>

      {/* MINISTRIES */}
      {ministries.length > 0 && (
        <section className="section-spacing bg-black">
          <div className="container-wide">
            <div className="max-w-2xl">
              <p className="section-label">GROW & SERVE</p>

              <h2 className="section-title mt-5">
                Our
                <span className="text-gold"> Ministries.</span>
              </h2>

              <p className="section-description mt-5">
                Temukan tempat untuk bertumbuh, melayani, dan
                menggunakan talenta yang Tuhan percayakan.
              </p>
            </div>

            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {ministries.map((item, index) => (
                <article
                  key={`${index}-${item.name}`}
                  className="surface-card flex h-full flex-col p-7 transition duration-300 hover:-translate-y-1 hover:border-gold/50 sm:p-9"
                >
                  <span className="text-sm font-bold tracking-widest text-gold">
                    {String(index + 1).padStart(2, '0')}
                  </span>

                  <h3 className="mt-10 font-heading text-2xl font-bold text-warm-white">
                    {item.name}
                  </h3>

                  {item.description && (
                    <p className="mt-5 whitespace-pre-line text-sm leading-8 text-silver">
                      {item.description}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* COMMUNITY */}
      <section className="section-spacing bg-black">
        <div className="container-shell grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="section-label">LIFE TOGETHER</p>

            <h2 className="section-title mt-5">
              More Than
              <span className="block text-gold">a Gathering.</span>
            </h2>
          </div>

          <div>
            <p className="text-base leading-8 text-warm-gray">
              Kami percaya bahwa kehidupan bergereja bukan hanya
              tentang berkumpul pada hari Minggu. Kita dipanggil
              untuk saling menguatkan, membangun hubungan,
              dan bertumbuh bersama dalam Kristus.
            </p>

            <Link
              to="/about"
              className="mt-7 inline-flex items-center gap-3 text-sm font-semibold text-gold transition hover:gap-5"
            >
              Discover Our Church
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* VISIT US */}
      <section className="relative isolate overflow-hidden bg-charcoal">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_75%_50%,rgba(197,164,109,0.15),transparent_50%)]" />

        <div className="container-shell flex flex-col items-start justify-between gap-8 py-20 sm:py-28 lg:flex-row lg:items-center">
          <div>
            <p className="section-label">COME AS YOU ARE</p>

            <h2 className="section-title mt-5 max-w-3xl">
              There's a Place
              <span className="block text-gold">for You Here.</span>
            </h2>

            <p className="section-description mt-5">
              Dengan senang hati kami selalu menantikan kesempatan
              untuk menyambut saudara dan beribadah bersama-sama.
            </p>

            <p className="mt-7 text-sm leading-7 text-silver">
              Ruko Sentra Niaga Blok SN 5.10 / 36
              <br />
              Harapan Indah, Bekasi
            </p>
          </div>

          <Link to="/contact" className="btn btn-primary shrink-0">
            Get Directions
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </>
  )
}

export default ServicesPage
