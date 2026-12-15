import { Link } from 'react-router'
import { usePublicContent } from '../hooks/usePublicContent'
import { demoVisuals } from '../assets/jki_home_demo_visuals'
import leadPastorImage from '../assets/lead-pastor/lead-pastor.png'

function AboutPage() {
  const { churchSettings } = usePublicContent()
  const values = Array.isArray(churchSettings?.coreValues)
    ? churchSettings.coreValues
    : []

  const affiliation = churchSettings?.affiliation
  const affiliationName = affiliation?.name?.trim() || ''
  const affiliationLogo = affiliation?.logoUrl || ''
  const affiliationDescription = affiliation?.description?.trim() || ''
  const affiliationWebsite = affiliation?.website?.trim() || ''

  return (
    <>
      {/* ABOUT HERO + PARALLAX BACKGROUND */}
      <div className="relative isolate overflow-clip">
        <div className="pointer-events-none sticky top-20 z-0 -mb-[calc(100svh-5rem)] h-[calc(100svh-5rem)] overflow-hidden">
          <img
            src={demoVisuals.about}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-black/75" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_40%,rgba(197,164,109,0.13),transparent_45%)]" />
        </div>

        <section className="relative z-10 flex min-h-[calc(100svh-5rem)] items-center overflow-hidden bg-transparent">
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
        <section className="relative z-20 section-spacing bg-charcoal">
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
              JKI Home Church meyakini bahwa tidak boleh ada seorang anak yang tertolak di "rumah Bapa-nya" sendiri.
            </p>
          </div>
        </div>
        </section>
      </div>

      {/* LEAD PASTOR */}
<section className="relative overflow-hidden bg-charcoal py-20 text-white md:py-28">
  <div className="mx-auto grid max-w-7xl items-start gap-12 px-6 md:px-10 lg:grid-cols-2 lg:gap-20">

    {/* Pastor Image */}
    <div>
      <p className="mb-7 text-2xl font-bold uppercase tracking-[0.22em] text-[#C5A66A] md:text-3xl">
        Lead Pastor
      </p>

      <div className="relative">
        <div className="absolute -left-4 -top-4 h-full w-full border border-[#B99A5B]/40" />
        <div className="relative overflow-hidden">
          <img
            src={leadPastorImage}
            alt="Pdt. Dr. Irwan Setiawan dan Pdm. Wanda Mayorie"
            className="aspect-3/2 w-full object-cover object-center"
          />
        </div>
      </div>
    </div>

    {/* Pastor Information */}
    <div className="relative pt-14">
      <h2 className="max-w-xl text-4xl font-light leading-tight tracking-tight md:text-5xl">
        Leading with Faith.
        <span className="mt-2 block font-serif italic text-[#C5A66A]">
          Serving with Love.
        </span>
      </h2>

      <div className="my-8 h-px w-16 bg-[#C5A66A]" />

      <h3 className="text-xl font-semibold tracking-wide md:text-2xl">
        Pdt. Dr. Irwan Setiawan, M.Pd.
      </h3>
      <p className="mt-2 text-sm uppercase tracking-[0.18em] text-[#C5A66A]">
        Gembala Jemaat
      </p>

      <h3 className="mt-7 text-xl font-semibold tracking-wide md:text-2xl">
        Pdm. Wanda Mayorie, SE.
      </h3>
      <p className="mt-2 text-sm uppercase tracking-[0.18em] text-[#C5A66A]">
        Ibu Gembala
      </p>

      <p className="mt-8 max-w-lg text-sm leading-8 text-white/65 md:text-base">
        Together serving God through JKI Home Church with a humble heart for faith and spiritual growth, building a community that grows in Christ and serves with love.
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

              <p className="mt-5 whitespace-pre-line text-sm leading-8 text-silver">
                {churchSettings?.vision?.trim() || 'Visi resmi JKI Home Church akan ditampilkan di bagian ini.'}
              </p>
            </article>

            <article className="surface-card p-8 sm:p-10">
              <span className="text-xs font-bold tracking-[0.2em] text-gold">
                OUR MISSION
              </span>

              <h3 className="mt-7 font-heading text-3xl font-bold text-warm-white">
                Mission
              </h3>

              <p className="mt-5 whitespace-pre-line text-sm leading-8 text-silver">
                {churchSettings?.mission?.trim() || 'Misi resmi JKI Home Church akan ditampilkan di bagian ini.'}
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
            {values.length === 0 ? (
              <p className="text-sm leading-7 text-silver">
                Core Values akan ditampilkan setelah data diisi melalui Admin Church Settings.
              </p>
            ) : values.map((value, index) => (
              <article
                key={`${index}-${value.title}`}
                className="surface-card flex min-h-64 flex-col p-7 transition duration-300 hover:-translate-y-1 hover:border-gold/50"
              >
                <span className="font-heading text-sm font-bold tracking-widest text-gold">
                  {String(index + 1).padStart(2, '0')}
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

      {/* CHURCH AFFILIATION */}
      {(affiliationName || affiliationLogo || affiliationDescription || affiliationWebsite) && (
        <section className="section-spacing bg-black">
          <div className="container-wide">
            <div className="max-w-2xl">
              <p className="section-label">OUR CHURCH AFFILIATION</p>

              <h2 className="section-title mt-5">
                Connected in
                <span className="block text-gold">Faith and Fellowship.</span>
              </h2>
            </div>

            <div className="surface-card mt-12 grid items-center gap-10 p-8 sm:p-10 lg:grid-cols-[280px_1fr] lg:gap-14">
              {affiliationLogo && (
                <div className="flex min-h-52 items-center justify-center rounded-xl bg-white p-6">
                  <img
                    src={affiliationLogo}
                    alt={affiliationName || 'Logo afiliasi gereja'}
                    className="max-h-56 w-full object-contain"
                  />
                </div>
              )}

              <div>
                <p className="text-xs font-bold tracking-[0.2em] text-gold">
                  CHURCH ORGANIZATION
                </p>

                {affiliationName && (
                  <h3 className="mt-4 font-heading text-2xl font-bold text-warm-white sm:text-3xl">
                    {affiliationName}
                  </h3>
                )}

                {affiliationDescription && (
                  <p className="mt-5 whitespace-pre-line text-sm leading-8 text-silver">
                    {affiliationDescription}
                  </p>
                )}

                <div className="mt-8 flex flex-wrap gap-3">
                  {affiliationWebsite && (
                    <a
                      href={affiliationWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary"
                    >
                      Visit Official Website
                      <span aria-hidden="true">↗</span>
                    </a>
                  )}

                  <a
                    href="https://pgi.or.id/synod/detail?id=89"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-warm-white transition hover:border-gold hover:text-gold"
                  >
                    View PGI Profile
                    <span aria-hidden="true" className="ml-2">↗</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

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
              Kami selalu menantikan kesempatan untuk dapat
              bertemu dan beribadah bersama.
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
