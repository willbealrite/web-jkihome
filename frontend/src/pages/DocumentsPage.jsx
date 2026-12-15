import { useEffect, useState } from 'react'
import { demoVisuals } from '../assets/jki_home_demo_visuals'
import { Link } from 'react-router'
import { getChurchDocuments } from '../services/publicContentService'

function DocumentsPage() {
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadDocuments() {
      try {
        setLoading(true)
        setError(null)

        const data = await getChurchDocuments({
          signal: controller.signal,
        })

        if (!controller.signal.aborted) {
          setDocuments(data)
        }
      } catch (err) {
        if (controller.signal.aborted || err.name === 'AbortError') {
          return
        }

        setError(err.message || 'Dokumen belum dapat dimuat.')
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadDocuments()

    return () => controller.abort()
  }, [])

  return (
    <>
      {/* HERO + PARALLAX BACKGROUND */}
      <div className="relative isolate overflow-clip">
        <div className="pointer-events-none sticky top-20 z-0 -mb-[calc(100svh-5rem)] h-[calc(100svh-5rem)] overflow-hidden">
          <img
            src={demoVisuals.documents}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-black/75" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_40%,rgba(197,164,109,0.16),transparent_45%)]" />
        </div>

        <section className="relative z-10 flex min-h-[calc(100svh-5rem)] items-center overflow-hidden bg-transparent">
          <div className="container-shell py-24 sm:py-32">
          <p className="section-label">CHURCH INFORMATION</p>

          <h1 className="section-title mt-6 max-w-5xl text-5xl sm:text-6xl lg:text-7xl">
            Church
            <span className="block text-gold">Documents.</span>
          </h1>

          <p className="section-description mt-8 max-w-2xl">
            Informasi, dokumen dan publikasi resmi JKI Home Church
          </p>
          </div>
        </section>

        <section className="relative z-20 section-spacing bg-charcoal">
        <div className="container-wide">
          <div className="max-w-2xl">
            <p className="section-label">PUBLIC DOCUMENTS</p>

            <h2 className="section-title mt-5">
              Church
              <span className="text-gold"> Resources.</span>
            </h2>

            <p className="section-description mt-5">
              Temukan dokumen dan informasi gereja yang tersedia
              untuk jemaat dan pengunjung.
            </p>
          </div>

          {loading ? (
            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-64 animate-pulse rounded-xl border border-white/10 bg-white/5"
                />
              ))}
            </div>
          ) : error ? (
            <div className="surface-card mt-14 px-6 py-16 text-center sm:px-12 sm:py-20">
              <h3 className="font-heading text-2xl font-bold text-warm-white">
                Documents Unavailable.
              </h3>
              <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-silver">
                Dokumen gereja belum dapat dimuat. Silakan coba kembali nanti.
              </p>
            </div>
          ) : documents.length > 0 ? (
            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {documents.map((document) => {
                const isPdf =
                  document.mime_type === 'application/pdf' ||
                  document.format?.toLowerCase() === 'pdf'

                return (
                  <article
                    key={document.id}
                    className="surface-card flex flex-col overflow-hidden"
                  >
                    <div className="flex aspect-video items-center justify-center overflow-hidden border-b border-white/10 bg-black/30">
                      {isPdf ? (
                        <div className="text-center">
                          <span className="font-heading text-5xl font-bold text-gold">
                            PDF
                          </span>
                          <p className="mt-2 text-xs tracking-widest text-silver">
                            DOCUMENT
                          </p>
                        </div>
                      ) : document.asset_url ? (
                        <img
                          src={document.asset_url}
                          alt={document.title}
                          loading="lazy"
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <span className="text-sm text-silver">
                          Document Preview
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-7">
                      <p className="text-xs font-semibold uppercase tracking-widest text-gold">
                        {document.document_type}
                      </p>

                      <h3 className="mt-4 font-heading text-xl font-bold text-warm-white">
                        {document.title}
                      </h3>

                      {document.description && (
                        <p className="mt-3 flex-1 text-sm leading-7 text-silver">
                          {document.description}
                        </p>
                      )}

                      {document.asset_url && (
                        <a
                          href={document.asset_url}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-outline mt-7 w-full"
                        >
                          View Document
                          <span aria-hidden="true">↗</span>
                        </a>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="surface-card mt-14 px-6 py-16 text-center sm:px-12 sm:py-20">
              <span className="text-4xl text-gold" aria-hidden="true">
                ✦
              </span>

              <h3 className="mt-6 font-heading text-2xl font-bold text-warm-white">
                Documents Coming Soon.
              </h3>

              <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-silver">
                Dokumen resmi JKI Home Church akan tersedia di halaman ini.
              </p>
            </div>
          )}
        </div>
        </section>
      </div>

      <section className="relative isolate overflow-hidden bg-black">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_100%,rgba(197,164,109,0.12),transparent_55%)]" />

        <div className="container-shell py-20 text-center sm:py-24">
          <p className="section-label">JKI HOME CHURCH</p>

          <h2 className="section-title mx-auto mt-5 max-w-3xl">
            Growing Together
            <span className="block text-gold">in Christ.</span>
          </h2>

          <Link to="/contact" className="btn btn-primary mt-9">
            Contact Us
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </>
  )
}

export default DocumentsPage
