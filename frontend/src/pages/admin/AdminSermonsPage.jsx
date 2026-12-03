import { useCallback, useEffect, useState } from 'react'
import { apiRequest } from '../../services/api'
import { ENDPOINTS } from '../../services/endpoints'
import { useAdminAuth } from '../../contexts/useAdminAuth'

const inputClass = 'w-full rounded-md border border-white/10 bg-black/20 px-4 py-3 text-sm text-warm-white outline-none transition focus:border-gold'
const buttonClass = 'rounded-md bg-gold px-4 py-2.5 text-sm font-bold text-charcoal transition hover:bg-gold/90 disabled:cursor-not-allowed disabled:opacity-50'
const secondaryButtonClass = 'rounded-md border border-white/15 px-3 py-2 text-xs font-semibold text-silver transition hover:border-gold/50 hover:text-warm-white disabled:cursor-not-allowed disabled:opacity-40'

function Field({ label, htmlFor, children }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-2 block text-xs font-semibold text-silver">
        {label}
      </label>
      {children}
    </div>
  )
}

function formatDate(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(date)
}

function AdminSermonsPage() {
  const { accessToken } = useAdminAuth()

  const [items, setItems] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [url, setUrl] = useState('')
  const [preachedAt, setPreachedAt] = useState(new Date().toISOString().slice(0, 10))
  const [preview, setPreview] = useState(null)
  const [isPreviewing, setIsPreviewing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadItems = useCallback(async (signal) => {
    setIsLoading(true)
    setError('')

    try {
      const response = await apiRequest(ENDPOINTS.sermons.admin, {
        token: accessToken,
        signal,
      })

      if (!Array.isArray(response?.data)) {
        throw new Error('Format daftar Sermons dari server tidak valid.')
      }

      setItems(response.data)
    } catch (requestError) {
      if (requestError.name !== 'AbortError') {
        setError(requestError.message || 'Gagal memuat daftar Sermons.')
      }
    } finally {
      if (!signal?.aborted) setIsLoading(false)
    }
  }, [accessToken])

  useEffect(() => {
    const controller = new AbortController()
    Promise.resolve().then(() => {
      if (!controller.signal.aborted) loadItems(controller.signal)
    })
    return () => controller.abort()
  }, [loadItems])

  async function handlePreview(event) {
    event.preventDefault()
    setError('')
    setMessage('')
    setPreview(null)

    if (!url.trim()) {
      setError('URL YouTube wajib diisi.')
      return
    }

    setIsPreviewing(true)

    try {
      const response = await apiRequest(`${ENDPOINTS.sermons.admin}/preview`, {
        method: 'POST',
        token: accessToken,
        body: { youtube_url: url.trim() },
      })

      if (
        !response?.data?.title ||
        !response?.data?.thumbnail_url ||
        !response?.data?.youtube_video_id
      ) {
        throw new Error('Metadata video YouTube tidak lengkap.')
      }

      setPreview(response.data)
    } catch (requestError) {
      setError(requestError.message || 'Gagal mengambil metadata YouTube.')
    } finally {
      setIsPreviewing(false)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setMessage('')

    if (!preview) {
      setError('Lakukan Preview Video terlebih dahulu.')
      return
    }

    if (!preachedAt) {
      setError('Tanggal khotbah wajib diisi.')
      return
    }

    setIsSaving(true)

    try {
      await apiRequest(ENDPOINTS.sermons.admin, {
        method: 'POST',
        token: accessToken,
        body: {
          youtube_url: url.trim(),
          preached_at: preachedAt,
        },
      })

      setMessage('Sermon berhasil disimpan dan langsung diterbitkan.')
      setUrl('')
      setPreachedAt(new Date().toISOString().slice(0, 10))
      setPreview(null)
      await loadItems()
    } catch (requestError) {
      setError(requestError.message || 'Gagal menyimpan Sermon.')
    } finally {
      setIsSaving(false)
    }
  }

  async function deleteItem(item) {
    const confirmed = window.confirm(
      `Hapus Sermon "${item.title}"? Tindakan ini tidak dapat dibatalkan.`,
    )
    if (!confirmed) return

    setDeletingId(item.id)
    setError('')
    setMessage('')

    try {
      await apiRequest(`${ENDPOINTS.sermons.admin}/${item.id}`, {
        method: 'DELETE',
        token: accessToken,
      })

      setMessage('Sermon berhasil dihapus.')
      await loadItems()
    } catch (requestError) {
      setError(requestError.message || 'Gagal menghapus Sermon.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold tracking-[0.2em] text-gold">CONTENT MANAGEMENT</p>
        <h1 className="mt-2 font-heading text-3xl font-bold text-warm-white">
          Sermons
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-silver">
          Tambahkan khotbah melalui URL YouTube. Judul dan thumbnail video
          diambil otomatis, lalu Sermon langsung diterbitkan.
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-md border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {message && (
        <div role="status" className="rounded-md border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-300">
          {message}
        </div>
      )}

      <section className="rounded-lg border border-gold/20 bg-white/[0.03] p-5">
        <h2 className="font-heading text-lg font-bold text-warm-white">
          Tambah Sermon
        </h2>
        <p className="mt-1 text-sm text-silver">
          Tempel URL video YouTube untuk mengambil judul dan thumbnail secara otomatis.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <Field label="URL YouTube" htmlFor="sermon-youtube-url">
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                id="sermon-youtube-url"
                type="url"
                value={url}
                onChange={(event) => {
                  setUrl(event.target.value)
                  setPreview(null)
                  setError('')
                }}
                required
                placeholder="https://www.youtube.com/watch?v=..."
                className={inputClass}
              />
              <button
                type="button"
                onClick={handlePreview}
                disabled={isPreviewing || !url.trim()}
                className={secondaryButtonClass}
              >
                {isPreviewing ? 'Mengambil Video...' : 'Preview Video'}
              </button>
            </div>
          </Field>

          {preview && (
            <div className="grid gap-4 rounded-md border border-white/10 bg-black/20 p-4 sm:grid-cols-[220px_1fr]">
              <img
                src={preview.thumbnail_url}
                alt={`Thumbnail ${preview.title}`}
                className="aspect-video w-full rounded-md bg-black object-contain"
              />
              <div className="min-w-0">
                <p className="text-[10px] font-bold tracking-[0.18em] text-emerald-300">
                  YOUTUBE PREVIEW BERHASIL
                </p>
                <h3 className="mt-2 font-semibold leading-6 text-warm-white">
                  {preview.title}
                </h3>
                <p className="mt-2 break-all text-xs text-muted">
                  Video ID: {preview.youtube_video_id}
                </p>
                <a
                  href={`https://www.youtube.com/watch?v=${preview.youtube_video_id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-block text-xs font-semibold text-gold hover:text-warm-white"
                >
                  Buka video YouTube
                </a>
              </div>
            </div>
          )}

          <Field label="Tanggal Khotbah" htmlFor="sermon-preached-at">
            <input
              id="sermon-preached-at"
              type="date"
              value={preachedAt}
              onChange={(event) => setPreachedAt(event.target.value)}
              required
              className={`${inputClass} [color-scheme:dark]`}
            />
          </Field>

          <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
            <button
              type="submit"
              disabled={isSaving || !preview}
              className={buttonClass}
            >
              {isSaving ? 'Menyimpan...' : 'Simpan & Terbitkan'}
            </button>
            <p className="text-xs text-silver">
              Sermon akan langsung berstatus PUBLISHED.
            </p>
          </div>
        </form>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-xl font-bold text-warm-white">
              Daftar Sermons
            </h2>
            <p className="mt-1 text-xs text-silver">
              {items.length} Sermon tersimpan
            </p>
          </div>
          <button
            type="button"
            onClick={() => loadItems()}
            disabled={isLoading}
            className={secondaryButtonClass}
          >
            {isLoading ? 'Memuat...' : 'Refresh Data'}
          </button>
        </div>

        {isLoading ? (
          <div className="rounded-lg border border-white/10 p-8 text-center text-sm text-silver">
            Memuat daftar Sermons...
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-lg border border-white/10 p-8 text-center">
            <p className="font-semibold text-warm-white">Belum ada Sermon</p>
            <p className="mt-2 text-sm text-silver">
              Tambahkan video khotbah pertama melalui form di atas.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <article
                key={item.id}
                className="grid gap-4 rounded-lg border border-white/10 bg-white/[0.02] p-4 sm:grid-cols-[180px_1fr_auto]"
              >
                <a
                  href={`https://www.youtube.com/watch?v=${item.youtube_video_id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="block"
                >
                  <img
                    src={`https://img.youtube.com/vi/${item.youtube_video_id}/hqdefault.jpg`}
                    alt={`Thumbnail ${item.title}`}
                    loading="lazy"
                    className="aspect-video w-full rounded-md bg-black object-contain"
                  />
                </a>

                <div className="min-w-0">
                  <h3 className="font-semibold leading-6 text-warm-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs text-silver">
                    Tanggal khotbah: {formatDate(item.preached_at)}
                  </p>
                  <span className="mt-3 inline-flex rounded-full bg-emerald-400/10 px-2.5 py-1 text-[10px] font-bold text-emerald-300">
                    PUBLISHED
                  </span>
                </div>

                <div className="flex items-start sm:justify-end">
                  <button
                    type="button"
                    onClick={() => deleteItem(item)}
                    disabled={deletingId === item.id}
                    className="rounded-md border border-red-400/20 px-3 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-400/10 disabled:opacity-40"
                  >
                    {deletingId === item.id ? 'Menghapus...' : 'Hapus'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default AdminSermonsPage
