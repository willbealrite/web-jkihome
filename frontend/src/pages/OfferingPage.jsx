import { demoVisuals } from '../assets/jki_home_demo_visuals'

function OfferingPage() {
  return (
    <>
      {/* HERO + PARALLAX BACKGROUND */}
      <div className="relative isolate overflow-clip">
        <div className="pointer-events-none sticky top-20 z-0 -mb-[calc(100svh-5rem)] h-[calc(100svh-5rem)] overflow-hidden">
          <img
            src={demoVisuals.offering}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-black/75" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_45%,rgba(197,164,109,0.18),transparent_48%)]" />
        </div>

        <section className="relative z-10 flex min-h-[calc(100svh-5rem)] items-center overflow-hidden bg-transparent">
          <div className="container-shell py-24 text-center sm:py-32">
          <p className="section-label">JKI HOME CHURCH</p>

          <h1 className="section-title mt-6 text-5xl sm:text-6xl lg:text-7xl">
            Giving made
            <span className="block text-gold">easier.</span>
          </h1>

          <p className="section-description mx-auto mt-7 max-w-2xl">
            Dukungan dan kemurahan hati jemaat menjadi bagian dari
            pelayanan dan pekerjaan Tuhan melalui JKI Home Church.
          </p>
          </div>
        </section>

        {/* GENERAL GIVING */}
        <section className="relative z-20 section-spacing bg-charcoal">
        <div className="container-wide">
          <div className="mx-auto max-w-3xl text-center">
            <p className="section-label">GIVE WITH A JOYFUL HEART</p>

            <h2 className="section-title mt-5">
              Persembahan, Persepuluhan
              <span className="block text-gold">& Diakonia.</span>
            </h2>

            <p className="section-description mx-auto mt-5">
              Gunakan QRIS atau transfer melalui rekening resmi
              JKI Home Church untuk menyampaikan persembahan.
            </p>
          </div>

          <div className="mx-auto mt-14 grid max-w-5xl gap-6 lg:grid-cols-2 lg:items-center">
            <div className="surface-card flex flex-col items-center p-7 text-center sm:p-10">
              <p className="section-label">SCAN TO GIVE</p>

              <div className="mt-7 w-full max-w-sm rounded-xl bg-white p-4 sm:p-6">
                <img
                  src="/images/offering-qris-clean.png"
                  alt="QRIS resmi JKI Home Church"
                  className="mx-auto h-auto w-full object-contain"
                  loading="eager"
                />
              </div>

              <p className="mt-5 text-sm font-semibold text-warm-white">
                Satu QRIS untuk semua
              </p>
              <p className="mt-2 text-xs leading-6 text-silver">
                Pindai menggunakan aplikasi pembayaran yang mendukung QRIS.
              </p>
            </div>

            <div className="surface-card p-7 sm:p-10">
              <p className="section-label">BANK TRANSFER</p>

              <h3 className="mt-5 font-heading text-2xl font-bold text-warm-white sm:text-3xl">
                BCA KCU Gunung Sahari
              </h3>

              <p className="mt-8 text-xs font-semibold tracking-widest text-silver">
                NOMOR REKENING
              </p>

              <p className="mt-2 font-heading text-3xl font-bold tracking-wide text-gold sm:text-4xl">
                003 099 0595
              </p>

              <div className="mt-8 border-t border-white/10 pt-6">
                <p className="text-xs font-semibold tracking-widest text-silver">
                  ATAS NAMA
                </p>
                <p className="mt-2 text-lg font-semibold text-warm-white">
                  JKI HOME CHURCH
                </p>
              </div>
            </div>
          </div>
        </div>
        </section>
      </div>

      {/* BUILDING FUND */}
      <section className="section-spacing bg-black">
        <div className="container-wide">
          <div className="mx-auto max-w-3xl text-center">
            <p className="section-label">BUILDING FUND</p>

            <h2 className="section-title mt-5">
              Persembahan
              <span className="block text-gold">Pembangunan Gereja.</span>
            </h2>

            <p className="section-description mx-auto mt-5">
              Dukungan untuk pembangunan rumah Tuhan dapat disalurkan
              melalui rekening khusus berikut.
            </p>
          </div>

          <div className="surface-card mx-auto mt-14 max-w-4xl overflow-hidden">
            <div className="border-b border-white/10 bg-white/3 px-7 py-6 sm:px-10">
              <p className="section-label">BANK ACCOUNT</p>
              <h3 className="mt-3 font-heading text-2xl font-bold text-warm-white sm:text-3xl">
                BCA Digital
              </h3>
            </div>

            <div className="grid gap-8 p-7 sm:grid-cols-2 sm:p-10">
              <div>
                <p className="text-xs font-semibold tracking-widest text-silver">
                  NOMOR REKENING
                </p>
                <p className="mt-3 font-heading text-3xl font-bold tracking-wide text-gold sm:text-4xl">
                  0013 3738 4917
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold tracking-widest text-silver">
                  ATAS NAMA
                </p>
                <p className="mt-3 font-heading text-xl font-bold text-warm-white sm:text-2xl">
                  WANDA MAYORIE
                </p>
              </div>
            </div>

            <div className="border-t border-white/10 px-7 py-7 sm:px-10 sm:py-9">
              <p className="section-label">TRANSFER GUIDE</p>

              <h4 className="mt-3 font-heading text-lg font-bold text-warm-white">
                Cara transfer antarbank
              </h4>

              <ol className="mt-6 grid gap-4 sm:grid-cols-2">
                {[
                  'Pilih menu Transfer Antar Bank.',
                  'Pilih bank tujuan BCA Digital.',
                  'Masukkan nomor rekening tujuan.',
                  'Pilih layanan transfer BI-FAST.',
                ].map((step, index) => (
                  <li key={step} className="flex items-start gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold/40 text-sm font-bold text-gold">
                      {index + 1}
                    </span>
                    <span className="pt-1 text-sm leading-7 text-silver">
                      {step}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* CLOSING */}
      <section className="relative isolate overflow-hidden bg-charcoal">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_100%,rgba(197,164,109,0.13),transparent_55%)]" />

        <div className="container-shell py-20 text-center sm:py-24">
          <p className="section-label">THANK YOU FOR GIVING</p>

          <h2 className="section-title mx-auto mt-5 max-w-3xl">
            Your Giving
            <span className="block text-gold">Makes a Difference.</span>
          </h2>

          <p className="section-description mx-auto mt-6">
            Terima kasih telah mengambil bagian dalam pelayanan
            dan pertumbuhan JKI Home Church.
          </p>
        </div>
      </section>
    </>
  )
}

export default OfferingPage
