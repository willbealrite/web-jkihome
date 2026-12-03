import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../../services/api'
import { ENDPOINTS } from '../../services/endpoints'

const PAGE_SIZE = 24

const buttonClass =
  'rounded-md border border-white/15 px-4 py-2.5 text-sm font-semibold text-silver transition hover:border-gold/50 hover:text-warm-white disabled:cursor-not-allowed disabled:opacity-50'

function formatBytes(value) {
  const bytes = Number(value) || 0

  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function GalleryPhotosManager({ accessToken, albums }) {
  const [scope, setScope] = useState('all')
  const [searchInput, setSearchInput] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')
  const [page, setPage] = useState(1)
  const [items, setItems] = useState([])
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total_items: 0,
    total_pages: 0,
  })
  const [selectedIds, setSelectedIds] = useState([])
  const [selectedAlbumId, setSelectedAlbumId] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isUploading, setIsUploading] = useState(false)
  const [isAssigning, setIsAssigning] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [uploadProgress, setUploadProgress] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const selectedItems = useMemo(
    () => items.filter((item) => selectedIds.includes(item.id)),
    [items, selectedIds],
  )

  const loadPhotos = useCallback(async () => {
    setIsLoading(true)
    setError('')

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_SIZE),
      })

      if (appliedSearch) params.set('search', appliedSearch)

      const endpoint = scope === 'unassigned'
        ? ENDPOINTS.gallery.adminUnassignedPhotos
        : ENDPOINTS.gallery.adminPhotos

      const response = await apiRequest(`${endpoint}?${params.toString()}`, {
        token: accessToken,
      })

      if (!Array.isArray(response?.data?.items)) {
        throw new Error('Format daftar foto Gallery dari server tidak valid.')
      }

      setItems(response.data.items)
      setPagination(response.data.pagination || {
        page,
        limit: PAGE_SIZE,
        total_items: response.data.items.length,
        total_pages: 1,
      })
    } catch (requestError) {
      setError(requestError.message || 'Gagal memuat foto Gallery.')
    } finally {
      setIsLoading(false)
    }
  }, [accessToken, appliedSearch, page, scope])

  useEffect(() => {
    Promise.resolve().then(() => loadPhotos())
  }, [loadPhotos])

  const effectiveAlbumId = selectedAlbumId || albums[0]?.id || ''

  function changeScope(nextScope) {
    setScope(nextScope)
    setPage(1)
    setSelectedIds([])
    setMessage('')
    setError('')
  }

  function handleSearch(event) {
    event.preventDefault()
    setAppliedSearch(searchInput.trim())
    setPage(1)
    setSelectedIds([])
  }

  function toggleSelection(id) {
    setSelectedIds((current) => (
      current.includes(id)
        ? current.filter((itemId) => itemId !== id)
        : [...current, id]
    ))
  }

  function toggleAllVisible() {
    const allSelected = items.length > 0 &&
      items.every((item) => selectedIds.includes(item.id))

    setSelectedIds((current) => (
      allSelected
        ? current.filter((id) => !items.some((item) => item.id === id))
        : [...new Set([...current, ...items.map((item) => item.id)])]
    ))
  }

  async function handleUpload(event) {
    const input = event.currentTarget
    const files = Array.from(input.files || [])

    if (files.length === 0) return

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    const validFiles = []
    const invalidFiles = []

    files.forEach((file) => {
      if (!allowedTypes.includes(file.type)) {
        invalidFiles.push(`${file.name}: format harus JPG, PNG, atau WebP`)
      } else if (file.size > 5 * 1024 * 1024) {
        invalidFiles.push(`${file.name}: ukuran maksimal 5 MB`)
      } else {
        validFiles.push(file)
      }
    })

    if (validFiles.length === 0) {
      setError(invalidFiles.join('\n'))
      input.value = ''
      return
    }

    setIsUploading(true)
    setError(invalidFiles.length ? invalidFiles.join('\n') : '')
    setMessage('')
    let uploaded = 0
    const failed = [...invalidFiles]

    try {
      for (let index = 0; index < validFiles.length; index += 1) {
        const file = validFiles[index]
        const formData = new FormData()
        formData.append('image', file)

        setUploadProgress(
          `Mengunggah ${index + 1} dari ${validFiles.length}: ${file.name}`,
        )

        try {
          await apiRequest(ENDPOINTS.media.upload, {
            method: 'POST',
            token: accessToken,
            body: formData,
          })
          uploaded += 1
        } catch (uploadError) {
          failed.push(`${file.name}: ${uploadError.message}`)
        }
      }

      setMessage(
        `${uploaded} gambar berhasil diunggah.` +
        (failed.length ? ` ${failed.length} gambar gagal diunggah.` : ''),
      )

      if (failed.length) setError(failed.join('\n'))

      setPage(1)
      setSelectedIds([])
      await loadPhotos()
    } finally {
      setIsUploading(false)
      setUploadProgress('')
      input.value = ''
    }
  }

  async function handleAssignToAlbum() {
    if (!effectiveAlbumId || selectedItems.length === 0) return

    const targetAlbum = albums.find((album) => album.id === effectiveAlbumId)

    if (!targetAlbum) {
      setError('Album tujuan tidak ditemukan.')
      return
    }

    const mediaIds = selectedItems
      .filter((item) => !item.gallery_albums?.some(
        (album) => album.id === effectiveAlbumId,
      ))
      .map((item) => item.id)

    if (mediaIds.length === 0) {
      setMessage('Semua foto yang dipilih sudah berada di album tersebut.')
      return
    }

    setIsAssigning(true)
    setError('')
    setMessage('')

    try {
      await apiRequest(
        `${ENDPOINTS.gallery.adminAlbums}/${effectiveAlbumId}/media`,
        {
          method: 'POST',
          token: accessToken,
          body: { media_ids: mediaIds },
        },
      )

      setMessage(`${mediaIds.length} foto berhasil ditambahkan ke album "${targetAlbum.title}".`)
      setSelectedIds([])
      await loadPhotos()
    } catch (requestError) {
      setError(requestError.message || 'Gagal memasukkan foto ke album.')
    } finally {
      setIsAssigning(false)
    }
  }

  async function handleDeleteSelected() {
    if (selectedItems.length === 0) return

    const affectedAlbums = [
      ...new Map(
        selectedItems
          .flatMap((item) => item.gallery_albums || [])
          .map((album) => [album.id, album]),
      ).values(),
    ]

    const hasGalleryReferences = affectedAlbums.length > 0

    const confirmationMessage = hasGalleryReferences
      ? [
          `Kamu akan meminta penghapusan ${selectedItems.length} gambar.`,
          '',
          'Gambar berikut juga akan dilepas dari album Gallery:',
          ...affectedAlbums.map((album) => `- ${album.title}`),
          '',
          'File media akan dijadwalkan untuk dihapus dari penyimpanan.',
          'Tindakan ini tidak dapat dibatalkan. Lanjutkan?',
        ].join('\n')
      : [
          `Kamu akan meminta penghapusan ${selectedItems.length} gambar.`,
          '',
          'File media akan dijadwalkan untuk dihapus dari penyimpanan.',
          'Tindakan ini tidak dapat dibatalkan. Lanjutkan?',
        ].join('\n')

    if (!window.confirm(confirmationMessage)) return

    setIsDeleting(true)
    setError('')
    setMessage('')

    let deleted = 0
    const failed = []

    try {
      for (const item of selectedItems) {
        const hasReferences = (item.album_count || 0) > 0

        try {
          await apiRequest(`${ENDPOINTS.media.admin}/${item.id}`, {
            method: 'DELETE',
            token: accessToken,
            ...(hasReferences
              ? { body: { remove_gallery_references: true } }
              : {}),
          })
          deleted += 1
        } catch (deleteError) {
          failed.push(`${item.file_name}: ${deleteError.message}`)
        }
      }

      setSelectedIds([])
      setMessage(
        `${deleted} gambar berhasil dijadwalkan untuk dihapus.` +
        (failed.length ? ` ${failed.length} gambar gagal diproses.` : ''),
      )

      if (failed.length) setError(failed.join('\n'))

      await loadPhotos()
    } finally {
      setIsDeleting(false)
    }
  }

  const allVisibleSelected = items.length > 0 &&
    items.every((item) => selectedIds.includes(item.id))

  return (
    <section className="space-y-4 rounded-xl border border-white/10 bg-white/3 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] text-gold">
            MEDIA LIBRARY
          </p>
          <h2 className="mt-2 font-heading text-xl font-bold text-warm-white">
            Pengelolaan Semua Foto
          </h2>
          <p className="mt-1 text-sm leading-6 text-silver">
            Kelola seluruh foto, masukkan foto ke album, unggah gambar baru,
            atau ajukan penghapusan media.
          </p>
        </div>

        <button
          type="button"
          onClick={loadPhotos}
          disabled={isLoading || isUploading || isDeleting}
          className={buttonClass}
        >
          Refresh Foto
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="whitespace-pre-line rounded-md border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300"
        >
          {error}
        </div>
      )}

      {message && (
        <div
          role="status"
          className="rounded-md border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-300"
        >
          {message}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => changeScope('all')}
          className={scope === 'all'
            ? 'rounded-md bg-gold px-4 py-2 text-sm font-bold text-charcoal'
            : buttonClass}
        >
          Semua Foto
        </button>
        <button
          type="button"
          onClick={() => changeScope('unassigned')}
          className={scope === 'unassigned'
            ? 'rounded-md bg-gold px-4 py-2 text-sm font-bold text-charcoal'
            : buttonClass}
        >
          Belum Masuk Album
        </button>
      </div>

      <form onSubmit={handleSearch} className="flex flex-col gap-2 sm:flex-row">
        <input
          type="search"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder="Cari nama file atau alt text..."
          aria-label="Cari foto Media Library"
          className="min-w-0 flex-1 rounded-md border border-white/10 bg-black/20 px-4 py-2.5 text-sm text-warm-white outline-none focus:border-gold"
        />
        <button type="submit" className={buttonClass}>
          Cari Foto
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-white/10 py-3">
        <div className="text-sm text-silver">
          <span className="font-semibold text-warm-white">
            {pagination.total_items || 0}
          </span>{' '}
          foto ditemukan
          <span className="mx-2 text-white/20">|</span>
          {selectedIds.length} dipilih
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-sm text-silver">
          <input
            type="checkbox"
            checked={allVisibleSelected}
            onChange={toggleAllVisible}
            disabled={items.length === 0 || isLoading}
            className="h-4 w-4 accent-yellow-500"
          />
          Pilih semua di halaman ini
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label className="inline-flex cursor-pointer items-center rounded-md bg-gold px-4 py-2.5 text-sm font-bold text-charcoal transition hover:bg-gold/90">
          {isUploading ? 'Mengunggah...' : '+ Upload Foto'}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleUpload}
            disabled={isUploading}
            className="sr-only"
          />
        </label>

        <span className="text-xs text-silver">
          JPG, PNG, WebP · Maksimal 5 MB per gambar
        </span>
      </div>

      {uploadProgress && (
        <p role="status" className="text-sm text-gold">
          {uploadProgress}
        </p>
      )}

      {selectedIds.length > 0 && (
        <div className="flex flex-col gap-3 rounded-lg border border-gold/20 bg-gold/5 p-4">
          <p className="text-sm font-semibold text-warm-white">
            Aksi untuk {selectedIds.length} foto terpilih
          </p>

          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              value={effectiveAlbumId}
              onChange={(event) => setSelectedAlbumId(event.target.value)}
              aria-label="Pilih album tujuan"
              className="min-w-0 flex-1 rounded-md border border-white/10 bg-charcoal px-3 py-2.5 text-sm text-warm-white outline-none focus:border-gold"
            >
              <option value="">Pilih album tujuan...</option>
              {albums.map((album) => (
                <option key={album.id} value={album.id}>
                  {album.title}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleAssignToAlbum}
              disabled={!effectiveAlbumId || isAssigning || isDeleting}
              className={buttonClass}
            >
              {isAssigning ? 'Memasukkan...' : 'Masukkan ke Album'}
            </button>

            <button
              type="button"
              onClick={handleDeleteSelected}
              disabled={isDeleting || isAssigning || isUploading}
              className="rounded-md border border-red-400/30 px-4 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-400/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isDeleting ? 'Memproses...' : 'Hapus Foto'}
            </button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="rounded-lg border border-white/10 p-10 text-center text-sm text-silver">
          Memuat Media Library...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-white/15 p-10 text-center">
          <p className="font-semibold text-warm-white">Belum ada foto</p>
          <p className="mt-2 text-sm text-silver">
            {appliedSearch
              ? 'Tidak ada foto yang cocok dengan pencarian.'
              : 'Foto yang diunggah akan tampil di sini.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {items.map((item) => {
            const selected = selectedIds.includes(item.id)

            return (
              <label
                key={item.id}
                className={`cursor-pointer overflow-hidden rounded-lg border transition ${
                  selected
                    ? 'border-gold bg-gold/10'
                    : 'border-white/10 bg-black/20 hover:border-white/30'
                }`}
              >
                <div className="relative flex aspect-square items-center justify-center bg-black/30 p-2">
                  <img
                    src={item.asset_url}
                    alt={item.alt_text || item.file_name}
                    loading="lazy"
                    className="max-h-full max-w-full object-contain"
                  />
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => toggleSelection(item.id)}
                    className="absolute right-2 top-2 h-4 w-4 accent-yellow-500"
                    aria-label={`Pilih ${item.file_name}`}
                  />
                </div>

                <div className="space-y-1 p-3">
                  <p className="truncate text-xs font-semibold text-warm-white">
                    {item.file_name}
                  </p>
                  <p className="text-[10px] text-silver">
                    {formatBytes(item.file_size)}
                  </p>
                  <p className="text-[10px] text-gold">
                    {item.album_count > 0
                      ? `${item.album_count} album`
                      : 'Belum masuk album'}
                  </p>
                  {item.gallery_albums?.length > 0 && (
                    <p className="line-clamp-2 text-[10px] leading-4 text-silver">
                      {item.gallery_albums.map((album) => album.title).join(', ')}
                    </p>
                  )}
                </div>
              </label>
            )
          })}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
        <p className="text-xs text-silver">
          Halaman {pagination.page || page} dari {Math.max(1, pagination.total_pages || 1)}
        </p>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            disabled={page <= 1 || isLoading}
            className={buttonClass}
          >
            Sebelumnya
          </button>
          <button
            type="button"
            onClick={() => setPage((current) => (
              Math.min(pagination.total_pages || 1, current + 1)
            ))}
            disabled={page >= (pagination.total_pages || 1) || isLoading}
            className={buttonClass}
          >
            Berikutnya
          </button>
        </div>
      </div>
    </section>
  )
}

export default GalleryPhotosManager
