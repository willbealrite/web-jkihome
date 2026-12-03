import { Link } from 'react-router'
import { demoVisuals } from '../assets/jki_home_demo_visuals'
import { usePublicContent } from '../hooks/usePublicContent'

function ServicesPage() {
  const { serviceSchedules, loading, error } = usePublicContent()

  return (
    <>
      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-black">
        <img
          src={demoVisuals.services}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-black/75" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_40%,rgba(197,164,109,0.15),transparent_45%)]" />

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
      <section className="section-spacing bg-charcoal">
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
              Memuat jadwal pelayanan...
            </p>
          )}

          {!loading && error && (
            <p className="mt-14 text-sm text-silver">
              Jadwal pelayanan belum dapat dimuat. Silakan coba kembali nanti.
            </p>
          )}

          {!loading && !error && serviceSchedules.length === 0 && (
            <p className="mt-14 text-sm text-silver">
              Belum ada jadwal pelayanan yang tersedia.
            </p>
          )}

          {!loading && !error && serviceSchedules.length > 0 && (
            <div className="mt-14 grid gap-5 sm:grid-cols-2">
              {serviceSchedules.map((item, index) => (
                <article
                  key={item.id}
                  className="surface-card group flex flex-col p-7 transition duration-300 hover:-translate-y-1 hover:border-gold/50 sm:p-9"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold tracking-widest text-gold">
                      {String(index + 1).padStart(2, '0')}
                    </span>

                    <span className="text-xs font-semibold tracking-wider text-silver">
                      SERVICE SCHEDULE
                    </span>
                  </div>

                  <h3 className="mt-10 font-heading text-2xl font-bold text-warm-white sm:text-3xl">
                    {item.title}
                  </h3>

                  <div className="mt-7 border-y border-white/10 py-5">
                    <div className="flex items-start gap-3">
                      <span className="text-gold">◷</span>
                      <span className="text-sm font-semibold leading-7 text-gold">
                        {item.schedule_info}
                      </span>
                    </div>
                  </div>

                  <Link
                    to="/contact"
                    className="mt-8 inline-flex items-center gap-3 text-sm font-semibold text-gold transition hover:gap-5"
                  >
                    More Information
                    <span aria-hidden="true">→</span>
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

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
              Kami menantikan kesempatan untuk menyambut dan
              beribadah bersama kamu.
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
