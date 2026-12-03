import { useCallback, useEffect, useState } from 'react'
import { apiRequest } from '../../services/api'
import { ENDPOINTS } from '../../services/endpoints'
import { useAdminAuth } from '../../contexts/useAdminAuth'

const inputClass = 'w-full rounded-md border border-white/10 bg-black/20 px-4 py-3 text-sm text-warm-white outline-none transition focus:border-gold'
const buttonClass = 'rounded-md bg-gold px-4 py-2.5 text-sm font-bold text-charcoal transition hover:bg-gold/90 disabled:cursor-not-allowed disabled:opacity-50'
const secondaryButtonClass = 'rounded-md border border-white/15 px-4 py-2.5 text-sm font-semibold text-silver transition hover:border-gold/50 hover:text-warm-white disabled:cursor-not-allowed disabled:opacity-50'

function formatDate(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'

  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function StatusLabel({ active }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${
      active
        ? 'bg-emerald-400/10 text-emerald-300'
        : 'bg-white/10 text-silver'
    }`}>
      {active ? 'ACTIVE' : 'INACTIVE'}
    </span>
  )
}

function AdminSpeakersFlyersPage() {
  const { accessToken } = useAdminAuth()

  const [flyers, setFlyers] = useState([])
  const [media, setMedia] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isMediaLoading, setIsMediaLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [search, setSearch] = useState('')
  const [selectedMediaId, setSelectedMediaId] = useState('')
  const [uploadFile, setUploadFile] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [busyFlyerId, setBusyFlyerId] = useState(null)

  const loadFlyers = useCallback(async (signal) => {
    setIsLoading(true)
    setError('')

    try {
      const response = await apiRequest(ENDPOINTS.speakerFlyers.admin, {
        token: accessToken,
        signal,
      })

      if (!Array.isArray(response?.data)) {
        throw new Error('Format daftar Speaker Flyers dari server tidak valid.')
      }

      setFlyers(response.data)
    } catch (requestError) {
      if (requestError.name !== 'AbortError') {
        setError(requestError.message || 'Gagal memuat Speaker Flyers.')
      }
    } finally {
      if (!signal?.aborted) setIsLoading(false)
    }
  }, [accessToken])

  const loadMedia = useCallback(async () => {
    setIsMediaLoading(true)
    setError('')

    try {
      const params = new URLSearchParams({
        page: '1',
        limit: '100',
        resource_type: 'IMAGE',
        status: 'ACTIVE',
        sort_by: 'created_at',
        order: 'desc',
      })

      if (search.trim()) params.set('search', search.trim())

      const response = await apiRequest(
        `${ENDPOINTS.media.admin}?${params.toString()}`,
        { token: accessToken },
      )

      if (!Array.isArray(response?.data?.items)) {
        throw new Error('Format Media Library dari server tidak valid.')
      }

      setMedia(response.data.items)
    } catch (requestError) {
      setError(requestError.message || 'Gagal memuat Media Library.')
    } finally {
      setIsMediaLoading(false)
    }
  }, [accessToken, search])

  useEffect(() => {
    const controller = new AbortController()
    Promise.resolve().then(() => {
      if (!controller.signal.aborted) loadFlyers(controller.signal)
    })
    return () => controller.abort()
  }, [loadFlyers])

  useEffect(() => {
    Promise.resolve().then(() => loadMedia())
  }, [loadMedia])

  async function addFlyer(mediaId) {
    if (!mediaId) {
      setError('Pilih gambar terlebih dahulu.')
      return
    }

    setIsSaving(true)
    setError('')
    setMessage('')

    try {
      await apiRequest(ENDPOINTS.speakerFlyers.admin, {
        method: 'POST',
        token: accessToken,
        body: { media_id: mediaId },
      })

      setSelectedMediaId('')
      setMessage('E-Flyer berhasil ditambahkan.')
      await loadFlyers()
    } catch (requestError) {
      setError(requestError.message || 'Gagal menambahkan E-Flyer.')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleUpload(event) {
    event.preventDefault()

    if (!uploadFile) {
      setError('Pilih file gambar terlebih dahulu.')
      return
    }

    const formData = new FormData()
    formData.append('image', uploadFile)
    formData.append('alt_text', `E-Flyer JKI Home Church - ${uploadFile.name}`)

    setIsSaving(true)
    setError('')
    setMessage('')

    try {
      const uploadResponse = await apiRequest(ENDPOINTS.media.upload, {
        method: 'POST',
        token: accessToken,
        body: formData,
      })

      const mediaId = uploadResponse?.data?.id
      if (!mediaId) {
        throw new Error('Upload berhasil, tetapi ID media tidak ditemukan.')
      }

      await apiRequest(ENDPOINTS.speakerFlyers.admin, {
        method: 'POST',
        token: accessToken,
        body: { media_id: mediaId },
      })

      setUploadFile(null)
      event.target.reset()
      setMessage('E-Flyer berhasil diunggah dan ditambahkan.')
      await Promise.all([loadFlyers(), loadMedia()])
    } catch (requestError) {
      setError(requestError.message || 'Gagal mengunggah E-Flyer.')
      await loadMedia()
    } finally {
      setIsSaving(false)
    }
  }

  async function toggleFlyer(flyer) {
    const nextActive = !flyer.is_active
    setBusyFlyerId(flyer.id)
    setError('')
    setMessage('')

    try {
      await apiRequest(`${ENDPOINTS.speakerFlyers.admin}/${flyer.id}`, {
        method: 'PATCH',
        token: accessToken,
        body: { is_active: nextActive },
      })

      setMessage(nextActive
        ? 'E-Flyer berhasil diaktifkan.'
        : 'E-Flyer berhasil dinonaktifkan.')
      await loadFlyers()
    } catch (requestError) {
      setError(requestError.message || 'Gagal mengubah status E-Flyer.')
    } finally {
      setBusyFlyerId(null)
    }
  }

  async function deleteFlyer(flyer) {
    const confirmed = window.confirm(
      'Hapus E-Flyer ini dari daftar Speaker Flyers? File asli di Media Library tidak akan dihapus.',
    )
    if (!confirmed) return

    setBusyFlyerId(flyer.id)
    setError('')
    setMessage('')

    try {
      await apiRequest(`${ENDPOINTS.speakerFlyers.admin}/${flyer.id}`, {
        method: 'DELETE',
        token: accessToken,
      })

      setMessage('E-Flyer berhasil dihapus dari daftar.')
      await loadFlyers()
    } catch (requestError) {
      setError(requestError.message || 'Gagal menghapus E-Flyer.')
    } finally {
      setBusyFlyerId(null)
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold tracking-[0.2em] text-gold">CONTENT MANAGEMENT</p>
        <h1 className="mt-2 font-heading text-3xl font-bold text-warm-white">
          Speakers & Flyers
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-silver">
          Kelola E-Flyer ibadah yang ditampilkan pada halaman Speakers dan Homepage.
          Informasi pembicara, tanggal, tema, serta ayat tetap mengikuti desain flyer asli.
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

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-lg border border-white/10 bg-white/[0.03] p-5">
          <h2 className="font-heading text-lg font-bold text-warm-white">
            Upload E-Flyer Baru
          </h2>
          <p className="mt-2 text-sm leading-6 text-silver">
            Upload gambar langsung ke Media Library, lalu otomatis daftarkan sebagai E-Flyer.
          </p>

          <form onSubmit={handleUpload} className="mt-5 space-y-4">
            <div>
              <label htmlFor="flyer-upload" className="mb-2 block text-xs font-semibold text-silver">
                File gambar
              </label>
              <input
                id="flyer-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => setUploadFile(event.target.files?.[0] || null)}
                className="block w-full text-sm text-silver file:mr-4 file:rounded-md file:border-0 file:bg-gold file:px-4 file:py-2.5 file:text-sm file:font-bold file:text-charcoal hover:file:bg-gold/90"
              />
              <p className="mt-2 text-xs text-muted">
                JPG, PNG, atau WebP. Maksimal 5 MB.
              </p>
            </div>

            {uploadFile && (
              <p className="text-xs text-silver">
                File dipilih: <span className="text-warm-white">{uploadFile.name}</span>
              </p>
            )}

            <button type="submit" disabled={isSaving || !uploadFile} className={buttonClass}>
              {isSaving ? 'Memproses...' : 'Upload & Tambahkan Flyer'}
            </button>
          </form>
        </section>

        <section className="rounded-lg border border-white/10 bg-white/[0.03] p-5">
          <h2 className="font-heading text-lg font-bold text-warm-white">
            Pilih dari Media Library
          </h2>
          <p className="mt-2 text-sm leading-6 text-silver">
            Gunakan gambar yang sudah pernah diunggah tanpa membuat duplikat file.
          </p>

          <div className="mt-5 space-y-3">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nama file..."
              className={inputClass}
            />

            {isMediaLoading ? (
              <p className="text-sm text-silver">Memuat Media Library...</p>
            ) : (
              <>
                <div className="grid max-h-64 grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3">
                  {media.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedMediaId(item.id)}
                      className={`overflow-hidden rounded-md border text-left transition ${
                        selectedMediaId === item.id
                          ? 'border-gold bg-gold/10'
                          : 'border-white/10 hover:border-white/30'
                      }`}
                    >
                      <div className="flex aspect-square items-center justify-center bg-black/30 p-2">
                        <img
                          src={item.asset_url}
                          alt={item.alt_text || item.file_name}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                      <p className="truncate px-2 py-2 text-[11px] text-silver">
                        {item.file_name}
                      </p>
                    </button>
                  ))}
                </div>

                {media.length === 0 && (
                  <p className="text-sm text-muted">Tidak ada gambar aktif yang ditemukan.</p>
                )}

                <button
                  type="button"
                  disabled={isSaving || !selectedMediaId}
                  onClick={() => addFlyer(selectedMediaId)}
                  className={buttonClass}
                >
                  {isSaving ? 'Memproses...' : 'Tambahkan Gambar Terpilih'}
                </button>
              </>
            )}
          </div>
        </section>
      </div>

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-heading text-xl font-bold text-warm-white">
              Daftar Speaker Flyers
            </h2>
            <p className="mt-1 text-sm text-silver">
              {flyers.length} flyer terdaftar. Flyer aktif terbaru akan digunakan di Homepage.
            </p>
          </div>
          <button
            type="button"
            onClick={() => loadFlyers()}
            disabled={isLoading}
            className={secondaryButtonClass}
          >
            {isLoading ? 'Memuat...' : 'Refresh Daftar'}
          </button>
        </div>

        {isLoading ? (
          <div className="rounded-lg border border-white/10 p-8 text-center text-sm text-silver">
            Memuat daftar E-Flyer...
          </div>
        ) : flyers.length === 0 ? (
          <div className="rounded-lg border border-dashed border-white/15 p-10 text-center">
            <p className="font-semibold text-warm-white">Belum ada E-Flyer</p>
            <p className="mt-2 text-sm text-silver">
              Upload flyer baru atau pilih gambar dari Media Library.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {flyers.map((flyer) => (
              <article key={flyer.id} className="overflow-hidden rounded-lg border border-white/10 bg-white/[0.03]">
                <div className="flex min-h-56 max-h-[460px] items-center justify-center bg-black/30 p-3">
                  <img
                    src={flyer.asset_url}
                    alt={flyer.alt_text || flyer.file_name || 'E-Flyer JKI Home Church'}
                    className="max-h-[430px] max-w-full object-contain"
                    loading="lazy"
                  />
                </div>

                <div className="space-y-3 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <StatusLabel active={flyer.is_active} />
                    <span className="text-[10px] text-muted">
                      {formatDate(flyer.created_at)}
                    </span>
                  </div>

                  <p className="truncate text-xs text-silver" title={flyer.file_name}>
                    {flyer.file_name || 'E-Flyer'}
                  </p>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={busyFlyerId === flyer.id}
                      onClick={() => toggleFlyer(flyer)}
                      className={secondaryButtonClass}
                    >
                      {busyFlyerId === flyer.id
                        ? 'Memproses...'
                        : flyer.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>
                    <button
                      type="button"
                      disabled={busyFlyerId === flyer.id}
                      onClick={() => deleteFlyer(flyer)}
                      className="rounded-md border border-red-400/20 px-3 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-400/10 disabled:opacity-50"
                    >
                      Hapus dari daftar
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default AdminSpeakersFlyersPage
