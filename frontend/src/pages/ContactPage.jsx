import { Link } from 'react-router'
import { demoVisuals } from '../assets/jki_home_demo_visuals'

const visitInformation = [
  {
    number: '01',
    label: 'OUR LOCATION',
    title: 'Visit Our Church',
    description: 'Ruko Sentra Niaga Blok SN 5.10 / 36, Harapan Indah, Bekasi, Indonesia.',
  },
  {
    number: '02',
    label: 'SUNDAY SERVICE',
    title: 'Ibadah Minggu',
    description: 'Setiap hari Minggu, pukul 09.00 WIB.',
  },
  {
    number: '03',
    label: 'YOUTH SERVICE',
    title: 'Ibadah Youth',
    description: 'Setiap hari Sabtu, pukul 18.00 WIB.',
  },
]

function ContactPage() {
  return (
    <>
      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-black">
        <img
          src={demoVisuals.about}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-black/75" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_40%,rgba(197,164,109,0.16),transparent_45%)]" />

        <div className="container-shell py-24 sm:py-32">
          <p className="section-label">YOU ARE WELCOME HERE</p>

          <h1 className="section-title mt-6 max-w-5xl text-5xl sm:text-6xl lg:text-7xl">
            We'd Love to
            <span className="block text-gold">Meet You.</span>
          </h1>

          <p className="section-description mt-8 max-w-2xl">
            Kami menantikan kesempatan untuk menyambut kamu.
            Mari beribadah, mengenal Kristus, dan bertumbuh
            bersama keluarga JKI Home Church.
          </p>

          <a href="#visit-information" className="btn btn-primary mt-10">
            Plan Your Visit
            <span aria-hidden="true">↓</span>
          </a>
        </div>
      </section>

      {/* VISIT INFORMATION */}
      <section id="visit-information" className="section-spacing bg-charcoal">
        <div className="container-wide">
          <div className="max-w-2xl">
            <p className="section-label">COME AS YOU ARE</p>

            <h2 className="section-title mt-5">
              We'd Be Happy
              <span className="block text-gold">to Welcome You.</span>
            </h2>

            <p className="section-description mt-5">
              Apakah kamu baru pertama kali berkunjung atau sudah
              menjadi bagian dari keluarga gereja, selalu ada tempat
              untuk kamu di JKI Home Church.
            </p>
          </div>

          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {visitInformation.map((item) => (
              <article
                key={item.number}
                className="surface-card flex flex-col p-7 transition duration-300 hover:-translate-y-1 hover:border-gold/50 sm:p-8"
              >
                <span className="text-sm font-bold tracking-widest text-gold">
                  {item.number}
                </span>

                <p className="mt-10 text-xs font-semibold tracking-widest text-silver">
                  {item.label}
                </p>

                <h3 className="mt-4 font-heading text-xl font-bold text-warm-white">
                  {item.title}
                </h3>

                <p className="mt-4 flex-1 text-sm leading-7 text-silver">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CHURCH ADDRESS */}
      <section className="section-spacing bg-black">
        <div className="container-shell grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="section-label">FIND US</p>

            <h2 className="section-title mt-5">
              Your Place
              <span className="block text-gold">to Belong.</span>
            </h2>

            <p className="section-description mt-6">
              Kami menantikan kesempatan untuk bertemu dan
              beribadah bersama kamu.
            </p>
          </div>

          <div className="surface-card p-8 sm:p-10">
            <p className="section-label">JKI HOME CHURCH</p>

            <h3 className="mt-6 font-heading text-2xl font-bold text-warm-white">
              Visit Our Location
            </h3>

            <address className="mt-6 space-y-2 text-sm not-italic leading-7 text-silver">
              <p>Ruko Sentra Niaga Blok SN 5.10 / 36</p>
              <p>Harapan Indah, Bekasi</p>
              <p>Indonesia</p>
            </address>

            <a
              href="https://maps.app.goo.gl/bC5jsj5u21ebcphy5"
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline mt-8"
            >
              Get Directions
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </section>

      {/* CLOSING */}
      <section className="relative isolate overflow-hidden bg-charcoal">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_100%,rgba(197,164,109,0.14),transparent_55%)]" />

        <div className="container-shell py-20 text-center sm:py-24">
          <p className="section-label">ONE FAMILY IN CHRIST</p>

          <h2 className="section-title mx-auto mt-5 max-w-3xl">
            There's a Place
            <span className="block text-gold">for You Here.</span>
          </h2>

          <p className="section-description mx-auto mt-6">
            We look forward to welcoming you home.
          </p>

          <Link to="/about" className="btn btn-primary mt-9">
            Discover Our Church
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </>
  )
}

export default ContactPage
