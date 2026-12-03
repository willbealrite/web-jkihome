import { Link } from 'react-router'
import { demoVisuals } from '../assets/jki_home_demo_visuals'

const values = [
  {
    number: '01',
    title: 'Faith',
    description:
      'Membangun kehidupan yang berakar dalam iman kepada Yesus Kristus.',
  },
  {
    number: '02',
    title: 'Worship',
    description:
      'Menghidupi penyembahan kepada Tuhan melalui seluruh kehidupan.',
  },
  {
    number: '03',
    title: 'Community',
    description:
      'Bertumbuh bersama dalam kasih, persekutuan, dan kepedulian.',
  },
  {
    number: '04',
    title: 'Purpose',
    description:
      'Menggunakan kehidupan dan talenta untuk melayani Tuhan.',
  },
]

function AboutPage() {
  return (
    <>
      {/* ABOUT HERO */}
      <section className="relative isolate overflow-hidden bg-black">
        <img
          src={demoVisuals.about}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-black/75" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_40%,rgba(197,164,109,0.13),transparent_45%)]" />

        <div className="container-shell py-24 sm:py-32">
          <p className="section-label">GET TO KNOW US</p>

          <h1 className="section-title mt-6 max-w-5xl text-5xl sm:text-6xl lg:text-7xl">
            A Church.
            <span className="block text-gold">A Family.</span>
            A Place to Belong.
          </h1>

          <p className="section-description mt-8 max-w-2xl">
            Mengenal lebih dekat JKI Home Church, perjalanan,
            identitas, dan kehidupan komunitas kami.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link to="/services" className="btn btn-primary">
              Join Our Services
              <span aria-hidden="true">→</span>
            </Link>

            <Link to="/contact" className="btn btn-outline">
              Get in Touch
            </Link>
          </div>
        </div>
      </section>

      {/* OUR STORY */}
      <section className="section-spacing bg-charcoal">
        <div className="container-shell grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="section-label">OUR STORY</p>

            <h2 className="section-title mt-5">
              Welcome to
              <span className="block text-gold">JKI Home Church.</span>
            </h2>
          </div>

          <div className="space-y-5">
            <p className="text-base leading-8 text-warm-gray">
              JKI Home Church adalah komunitas gereja yang menjadi
              tempat untuk beribadah, bertumbuh dalam Firman Tuhan,
              dan membangun kehidupan bersama dalam Kristus.
            </p>

            <p className="text-sm leading-8 text-silver">
              Perjalanan dan sejarah JKI Home Church akan menjadi
              bagian dari cerita yang kita bagikan melalui halaman ini.
              Informasi sejarah resmi dapat dilengkapi melalui
              pengelolaan konten website.
            </p>
          </div>
        </div>
      </section>

      {/* VISION AND MISSION */}
      <section className="section-spacing bg-black">
        <div className="container-wide">
          <div className="max-w-2xl">
            <p className="section-label">OUR DIRECTION</p>

            <h2 className="section-title mt-5">
              Vision &
              <span className="text-gold"> Mission.</span>
            </h2>

            <p className="section-description mt-5">
              Mengenal arah dan tujuan pelayanan JKI Home Church.
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <article className="surface-card p-8 sm:p-10">
              <span className="text-xs font-bold tracking-[0.2em] text-gold">
                OUR VISION
              </span>

              <h3 className="mt-7 font-heading text-3xl font-bold text-warm-white">
                Vision
              </h3>

              <p className="mt-5 text-sm leading-8 text-silver">
                Visi resmi JKI Home Church akan ditampilkan di bagian ini.
              </p>
            </article>

            <article className="surface-card p-8 sm:p-10">
              <span className="text-xs font-bold tracking-[0.2em] text-gold">
                OUR MISSION
              </span>

              <h3 className="mt-7 font-heading text-3xl font-bold text-warm-white">
                Mission
              </h3>

              <p className="mt-5 text-sm leading-8 text-silver">
                Misi resmi JKI Home Church akan ditampilkan di bagian ini.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* OUR VALUES */}
      <section className="section-spacing bg-charcoal">
        <div className="container-wide">
          <div className="max-w-2xl">
            <p className="section-label">WHAT MATTERS TO US</p>

            <h2 className="section-title mt-5">
              Our Core
              <span className="block text-gold">Values.</span>
            </h2>

            <p className="section-description mt-5">
              Nilai-nilai yang menjadi inspirasi dalam kehidupan
              dan pelayanan komunitas gereja.
            </p>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => (
              <article
                key={value.number}
                className="surface-card flex min-h-64 flex-col p-7 transition duration-300 hover:-translate-y-1 hover:border-gold/50"
              >
                <span className="font-heading text-sm font-bold tracking-widest text-gold">
                  {value.number}
                </span>

                <div className="mt-auto pt-10">
                  <h3 className="font-heading text-2xl font-bold text-warm-white">
                    {value.title}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-silver">
                    {value.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* VISIT US */}
      <section className="relative isolate overflow-hidden bg-black">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_75%_50%,rgba(197,164,109,0.14),transparent_50%)]" />

        <div className="container-shell flex flex-col items-start justify-between gap-8 py-20 sm:py-28 lg:flex-row lg:items-center">
          <div>
            <p className="section-label">YOU ARE WELCOME HERE</p>

            <h2 className="section-title mt-5 max-w-3xl">
              We'd Love to
              <span className="block text-gold">Meet You.</span>
            </h2>

            <p className="section-description mt-5">
              Kami menantikan kesempatan untuk bertemu dan
              beribadah bersama kamu.
            </p>
          </div>

          <Link to="/contact" className="btn btn-primary shrink-0">
            Plan Your Visit
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </>
  )
}

export default AboutPage
