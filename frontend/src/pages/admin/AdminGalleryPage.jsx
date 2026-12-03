import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../../services/api'
import { ENDPOINTS } from '../../services/endpoints'
import { useAdminAuth } from '../../contexts/useAdminAuth'
import GalleryPhotosManager from '../../components/admin/GalleryPhotosManager'

const inputClass = 'w-full rounded-md border border-white/10 bg-black/20 px-4 py-3 text-sm text-warm-white outline-none transition focus:border-gold'
const buttonClass = 'rounded-md border border-white/15 px-4 py-2.5 text-sm font-semibold text-silver transition hover:border-gold/50 hover:text-warm-white disabled:cursor-not-allowed disabled:opacity-50'

const STATUS_OPTIONS = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'SCHEDULED', label: 'Scheduled' },
  { value: 'PUBLISHED', label: 'Published' },
  { value: 'ARCHIVED', label: 'Archived' },
]

function formatDate(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'

  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
  }).format(date)
}

function StatusLabel({ status }) {
  const styles = {
    DRAFT: 'bg-white/10 text-silver',
    SCHEDULED: 'bg-amber-400/10 text-amber-300',
    PUBLISHED: 'bg-emerald-400/10 text-emerald-300',
    ARCHIVED: 'bg-red-400/10 text-red-300',
  }

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${styles[status] || styles.DRAFT}`}>
      {status || 'UNKNOWN'}
    </span>
  )
}

function toLocalDateTimeInput(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return localDate.toISOString().slice(0, 16)
}

const EMPTY_ALBUM_FORM = {
  title: '',
  category_id: '',
  description: '',
  event_date: '',
  status: 'DRAFT',
  scheduled_at: '',
}

function AdminGalleryPage() {
  const { accessToken } = useAdminAuth()

  const [albums, setAlbums] = useState([])
  const [categories, setCategories] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingAlbum, setEditingAlbum] = useState(null)
  const [albumForm, setAlbumForm] = useState(EMPTY_ALBUM_FORM)
  const [isSaving, setIsSaving] = useState(false)
  const [busyAlbumId, setBusyAlbumId] = useState(null)
  const [message, setMessage] = useState('')
  const [photoAlbum, setPhotoAlbum] = useState(null)
  const [albumPhotos, setAlbumPhotos] = useState([])
  const [mediaItems, setMediaItems] = useState([])
  const [selectedMediaIds, setSelectedMediaIds] = useState([])
  const [mediaSearch, setMediaSearch] = useState('')
  const [isPhotoLoading, setIsPhotoLoading] = useState(false)
  const [isMediaLoading, setIsMediaLoading] = useState(false)
  const [isAddingPhotos, setIsAddingPhotos] = useState(false)
  const [isSettingCover, setIsSettingCover] = useState(false)
  const [selectedAlbumPhotoIds, setSelectedAlbumPhotoIds] = useState([])
  const [isRemovingPhotos, setIsRemovingPhotos] = useState(false)
  const [isReorderingPhotos, setIsReorderingPhotos] = useState(false)
  const [savingPhotoMetadataId, setSavingPhotoMetadataId] = useState(null)

  const loadGallery = useCallback(async (signal) => {
    setIsLoading(true)
    setError('')

    try {
      const [albumResponse, categoryResponse] = await Promise.all([
        apiRequest(ENDPOINTS.gallery.adminAlbums, {
          token: accessToken,
          signal,
        }),
        apiRequest(ENDPOINTS.gallery.adminCategories, {
          token: accessToken,
          signal,
        }),
      ])

      if (!Array.isArray(albumResponse?.data)) {
        throw new Error('Format daftar album Gallery dari server tidak valid.')
      }

      if (!Array.isArray(categoryResponse?.data)) {
        throw new Error('Format kategori Gallery dari server tidak valid.')
      }

      setAlbums(albumResponse.data)
      setCategories(categoryResponse.data)
    } catch (requestError) {
      if (requestError.name !== 'AbortError') {
        setError(requestError.message || 'Gagal memuat data Gallery.')
      }
    } finally {
      if (!signal?.aborted) setIsLoading(false)
    }
  }, [accessToken])

  useEffect(() => {
    const controller = new AbortController()

    Promise.resolve().then(() => {
      if (!controller.signal.aborted) loadGallery(controller.signal)
    })

    return () => controller.abort()
  }, [loadGallery])

  const filteredAlbums = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    return albums.filter((album) => {
      const matchesSearch = !normalizedSearch ||
        album.title?.toLowerCase().includes(normalizedSearch)

      const matchesCategory = categoryFilter === 'ALL' ||
        album.category_id === categoryFilter

      const matchesStatus = statusFilter === 'ALL' ||
        album.status === statusFilter

      return matchesSearch && matchesCategory && matchesStatus
    })
  }, [albums, search, categoryFilter, statusFilter])

  async function openPhotoManager(album) {
    setPhotoAlbum(album)
    setAlbumPhotos([])
    setMediaItems([])
    setSelectedMediaIds([])
    setSelectedAlbumPhotoIds([])
    setMediaSearch('')
    setError('')
    setMessage('')
    setIsPhotoLoading(true)
    setIsMediaLoading(true)

    try {
      const [detailResponse, mediaResponse] = await Promise.all([
        apiRequest(`${ENDPOINTS.gallery.adminAlbums}/${album.id}`, {
          token: accessToken,
        }),
        apiRequest(`${ENDPOINTS.media.admin}?${new URLSearchParams({
          page: '1',
          limit: '100',
          resource_type: 'IMAGE',
          status: 'ACTIVE',
          sort_by: 'created_at',
          order: 'desc',
        }).toString()}`, {
          token: accessToken,
        }),
      ])

      if (!Array.isArray(detailResponse?.data?.photos)) {
        throw new Error('Format foto album dari server tidak valid.')
      }

      if (!Array.isArray(mediaResponse?.data?.items)) {
        throw new Error('Format Media Library dari server tidak valid.')
      }

      setPhotoAlbum((current) => ({
        ...current,
        cover_photo_id: detailResponse.data.cover_photo_id,
      }))
      setAlbumPhotos(detailResponse.data.photos)
      setMediaItems(mediaResponse.data.items)
    } catch (requestError) {
      setError(requestError.message || 'Gagal memuat foto album atau Media Library.')
    } finally {
      setIsPhotoLoading(false)
      setIsMediaLoading(false)
    }
  }

  async function refreshAlbumPhotos() {
    if (!photoAlbum) return

    const response = await apiRequest(
      `${ENDPOINTS.gallery.adminAlbums}/${photoAlbum.id}`,
      { token: accessToken },
    )

    if (!Array.isArray(response?.data?.photos)) {
      throw new Error('Format foto album dari server tidak valid.')
    }

    setPhotoAlbum((current) => current ? ({
      ...current,
      cover_photo_id: response.data.cover_photo_id,
    }) : current)
    setAlbumPhotos(response.data.photos)
    await loadGallery()
  }

  async function handleReorderAlbumPhoto(photoId, direction) {
    if (!photoAlbum || isReorderingPhotos) return

    const currentIndex = albumPhotos.findIndex((photo) => photo.id === photoId)
    const targetIndex = currentIndex + direction

    if (
      currentIndex < 0 ||
      targetIndex < 0 ||
      targetIndex >= albumPhotos.length
    ) return

    const reorderedPhotos = [...albumPhotos]
    ;[reorderedPhotos[currentIndex], reorderedPhotos[targetIndex]] = [
      reorderedPhotos[targetIndex],
      reorderedPhotos[currentIndex],
    ]

    setIsReorderingPhotos(true)
    setError('')
    setMessage('')
    setAlbumPhotos(reorderedPhotos)

    try {
      await apiRequest(
        `${ENDPOINTS.gallery.adminAlbums}/${photoAlbum.id}/media/order`,
        {
          method: 'PUT',
          token: accessToken,
          body: {
            photo_ids: reorderedPhotos.map((photo) => photo.id),
          },
        },
      )

      setMessage('Urutan foto album berhasil diperbarui.')
      await refreshAlbumPhotos()
    } catch (requestError) {
      setError(requestError.message || 'Gagal mengubah urutan foto.')
      try {
        await refreshAlbumPhotos()
      } catch {
        setAlbumPhotos(albumPhotos)
      }
    } finally {
      setIsReorderingPhotos(false)
    }
  }

  async function handleRemoveAlbumPhotos() {
    if (!photoAlbum || selectedAlbumPhotoIds.length === 0 || isRemovingPhotos) return

    const confirmed = window.confirm(
      `Hapus ${selectedAlbumPhotoIds.length} foto dari album "${photoAlbum.title}"?\n\nFile asli tetap tersimpan di Media Library dan tidak dihapus.`
    )

    if (!confirmed) return

    setIsRemovingPhotos(true)
    setError('')
    setMessage('')

    try {
      const count = selectedAlbumPhotoIds.length

      await apiRequest(
        `${ENDPOINTS.gallery.adminAlbums}/${photoAlbum.id}/media`,
        {
          method: 'DELETE',
          token: accessToken,
          body: { photo_ids: selectedAlbumPhotoIds },
        },
      )

      setSelectedAlbumPhotoIds([])
      setMessage(`${count} foto berhasil dihapus dari album. File tetap tersimpan di Media Library.`)
      await refreshAlbumPhotos()
    } catch (requestError) {
      setError(requestError.message || 'Gagal menghapus foto dari album.')
    } finally {
      setIsRemovingPhotos(false)
    }
  }

  function toggleAlbumPhotoSelection(photoId) {
    setSelectedAlbumPhotoIds((current) => (
      current.includes(photoId)
        ? current.filter((id) => id !== photoId)
        : [...current, photoId]
    ))
  }

  async function handleSavePhotoMetadata(photo) {
    if (!photo?.id || savingPhotoMetadataId) return

    setSavingPhotoMetadataId(photo.id)
    setError('')
    setMessage('')

    try {
      await apiRequest(
        `${ENDPOINTS.gallery.adminPhotos.replace(/\/photos$/, '/media')}/${photo.id}`,
        {
          method: 'PUT',
          token: accessToken,
          body: {
            caption: photo.caption?.trim() || null,
            alt_text: photo.alt_text?.trim() || null,
          },
        },
      )

      setMessage('Caption dan alt text berhasil disimpan.')
      await refreshAlbumPhotos()
    } catch (requestError) {
      setError(requestError.message || 'Gagal menyimpan metadata foto.')
    } finally {
      setSavingPhotoMetadataId(null)
    }
  }

  function updatePhotoMetadata(photoId, field, value) {
    setAlbumPhotos((current) => current.map((photo) => (
      photo.id === photoId ? { ...photo, [field]: value } : photo
    )))
  }

  async function handleSetAlbumCover(photoId) {
    if (!photoAlbum || isSettingCover) return

    setIsSettingCover(true)
    setError('')
    setMessage('')

    try {
      await apiRequest(
        `${ENDPOINTS.gallery.adminAlbums}/${photoAlbum.id}/cover`,
        {
          method: 'PUT',
          token: accessToken,
          body: { cover_photo_id: photoId },
        },
      )

      setMessage('Cover album berhasil diperbarui.')
      await refreshAlbumPhotos()
    } catch (requestError) {
      setError(requestError.message || 'Gagal mengubah cover album.')
    } finally {
      setIsSettingCover(false)
    }
  }

  async function handleAddPhotos() {
    if (!photoAlbum || selectedMediaIds.length === 0) return

    setIsAddingPhotos(true)
    setError('')
    setMessage('')

    try {
      await apiRequest(
        `${ENDPOINTS.gallery.adminAlbums}/${photoAlbum.id}/media`,
        {
          method: 'POST',
          token: accessToken,
          body: { media_ids: selectedMediaIds },
        },
      )

      setSelectedMediaIds([])
      setMessage(`${selectedMediaIds.length} foto berhasil ditambahkan ke album.`)
      await refreshAlbumPhotos()
    } catch (requestError) {
      setError(requestError.message || 'Gagal menambahkan foto ke album.')
    } finally {
      setIsAddingPhotos(false)
    }
  }

  function toggleMediaSelection(mediaId) {
    setSelectedMediaIds((current) => (
      current.includes(mediaId)
        ? current.filter((id) => id !== mediaId)
        : [...current, mediaId]
    ))
  }

  function closePhotoManager() {
    if (isAddingPhotos) return
    setPhotoAlbum(null)
    setAlbumPhotos([])
    setMediaItems([])
    setSelectedMediaIds([])
  }

  function openCreateForm() {
    setEditingAlbum(null)
    setAlbumForm({
      ...EMPTY_ALBUM_FORM,
      category_id: categories[0]?.id || '',
    })
    setError('')
    setMessage('')
    setIsFormOpen(true)
  }

  function openEditForm(album) {
    setEditingAlbum(album)
    setAlbumForm({
      title: album.title || '',
      category_id: album.category_id || '',
      description: album.description || '',
      event_date: album.event_date
        ? String(album.event_date).slice(0, 10)
        : '',
      status: album.status || 'DRAFT',
      scheduled_at: toLocalDateTimeInput(album.scheduled_at),
    })
    setError('')
    setMessage('')
    setIsFormOpen(true)
  }

  function closeForm() {
    if (isSaving) return
    setIsFormOpen(false)
    setEditingAlbum(null)
    setAlbumForm(EMPTY_ALBUM_FORM)
  }

  async function handleAlbumSubmit(event) {
    event.preventDefault()

    if (!albumForm.title.trim()) {
      setError('Judul album wajib diisi.')
      return
    }

    if (!albumForm.category_id) {
      setError('Pilih kategori album terlebih dahulu.')
      return
    }

    if (albumForm.status === 'SCHEDULED' && !albumForm.scheduled_at) {
      setError('Tanggal dan waktu publikasi wajib diisi untuk status Scheduled.')
      return
    }

    const body = {
      title: albumForm.title.trim(),
      category_id: albumForm.category_id,
      description: albumForm.description.trim() || null,
      event_date: albumForm.event_date || null,
      status: albumForm.status,
      scheduled_at: albumForm.status === 'SCHEDULED'
        ? new Date(albumForm.scheduled_at).toISOString()
        : null,
    }

    setIsSaving(true)
    setError('')
    setMessage('')

    try {
      if (editingAlbum) {
        await apiRequest(`${ENDPOINTS.gallery.adminAlbums}/${editingAlbum.id}`, {
          method: 'PUT',
          token: accessToken,
          body,
        })
        setMessage('Album berhasil diperbarui.')
      } else {
        await apiRequest(ENDPOINTS.gallery.adminAlbums, {
          method: 'POST',
          token: accessToken,
          body,
        })
        setMessage('Album berhasil ditambahkan.')
      }

      setIsFormOpen(false)
      setEditingAlbum(null)
      setAlbumForm(EMPTY_ALBUM_FORM)
      await loadGallery()
    } catch (requestError) {
      setError(requestError.message || 'Gagal menyimpan album.')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDeleteAlbum(album) {
    const confirmed = window.confirm(
      `Hapus album "${album.title}" beserta seluruh foto yang terhubung? File asli di Media Library tidak akan dihapus.`,
    )
    if (!confirmed) return

    setBusyAlbumId(album.id)
    setError('')
    setMessage('')

    try {
      await apiRequest(`${ENDPOINTS.gallery.adminAlbums}/${album.id}`, {
        method: 'DELETE',
        token: accessToken,
      })
      setMessage(`Album "${album.title}" berhasil dihapus.`)
      await loadGallery()
    } catch (requestError) {
      setError(requestError.message || 'Gagal menghapus album.')
    } finally {
      setBusyAlbumId(null)
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold tracking-[0.2em] text-gold">
          CONTENT MANAGEMENT
        </p>
        <h1 className="mt-2 font-heading text-3xl font-bold text-warm-white">
          Gallery
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-silver">
          Kelola album dokumentasi kegiatan dan foto JKI Home Church.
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

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-lg border border-white/10 bg-white/3 p-4">
          <p className="text-xs text-silver">Total Album</p>
          <p className="mt-2 font-heading text-2xl font-bold text-warm-white">
            {albums.length}
          </p>
        </div>
        {STATUS_OPTIONS.map((status) => (
          <div key={status.value} className="rounded-lg border border-white/10 bg-white/3 p-4">
            <p className="text-xs text-silver">{status.label}</p>
            <p className="mt-2 font-heading text-2xl font-bold text-warm-white">
              {albums.filter((album) => album.status === status.value).length}
            </p>
          </div>
        ))}
      </section>

      <GalleryPhotosManager accessToken={accessToken} albums={albums} />

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-heading text-xl font-bold text-warm-white">
              Daftar Album
            </h2>
            <p className="mt-1 text-sm text-silver">
              {filteredAlbums.length} dari {albums.length} album
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={openCreateForm}
              disabled={categories.length === 0}
              className="rounded-md bg-gold px-4 py-2.5 text-sm font-bold text-charcoal transition hover:bg-gold/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              + Tambah Album
            </button>

          <button
            type="button"
            onClick={() => loadGallery()}
            disabled={isLoading}
            className={buttonClass}
          >
            {isLoading ? 'Memuat...' : 'Refresh Data'}
          </button>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari judul album..."
            aria-label="Cari judul album"
            className={inputClass}
          />

          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            aria-label="Filter kategori"
            className={inputClass}
          >
            <option value="ALL">Semua Kategori</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter status"
            className={inputClass}
          >
            <option value="ALL">Semua Status</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </div>

        {isLoading ? (
          <div className="rounded-lg border border-white/10 p-10 text-center text-sm text-silver">
            Memuat album Gallery...
          </div>
        ) : filteredAlbums.length === 0 ? (
          <div className="rounded-lg border border-dashed border-white/15 p-10 text-center">
            <p className="font-semibold text-warm-white">
              {albums.length === 0 ? 'Belum ada album Gallery' : 'Album tidak ditemukan'}
            </p>
            <p className="mt-2 text-sm text-silver">
              {albums.length === 0
                ? 'Album dokumentasi yang dibuat akan tampil di sini.'
                : 'Coba ubah kata pencarian atau filter.'}
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredAlbums.map((album) => (
              <article
                key={album.id}
                className="overflow-hidden rounded-lg border border-white/10 bg-white/3"
              >
                <div className="flex aspect-4/3 items-center justify-center bg-black/30 p-3">
                  {album.cover_asset_url ? (
                    <img
                      src={album.cover_asset_url}
                      alt={album.cover_caption || album.title}
                      loading="lazy"
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <div className="text-center text-sm text-muted">
                      Belum ada cover album
                    </div>
                  )}
                </div>

                <div className="space-y-3 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusLabel status={album.status} />
                    <span className="text-[10px] text-muted">
                      {formatDate(album.event_date || album.created_at)}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-semibold leading-6 text-warm-white">
                      {album.title}
                    </h3>
                    <p className="mt-1 text-xs text-gold">
                      {album.category_name || 'Tanpa kategori'}
                    </p>
                  </div>

                  {album.description && (
                    <p className="line-clamp-2 text-xs leading-5 text-silver">
                      {album.description}
                    </p>
                  )}

                  <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs text-silver">
                    <span>{Number(album.photo_count) || 0} foto</span>
                    <span>
                      {album.status === 'SCHEDULED'
                        ? `Terjadwal: ${formatDate(album.scheduled_at)}`
                        : album.status === 'PUBLISHED'
                          ? `Terbit: ${formatDate(album.published_at)}`
                          : 'Belum diterbitkan'}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 border-t border-white/10 pt-3">
                    <button
                      type="button"
                      onClick={() => openPhotoManager(album)}
                      disabled={busyAlbumId === album.id}
                      className="rounded-md border border-gold/30 px-2 py-2 text-xs font-semibold text-gold transition hover:bg-gold/10 disabled:opacity-50"
                    >
                      Manage Photos
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditForm(album)}
                      disabled={busyAlbumId === album.id}
                      className="flex-1 rounded-md border border-white/15 px-3 py-2 text-xs font-semibold text-silver transition hover:border-gold/50 hover:text-warm-white disabled:opacity-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteAlbum(album)}
                      disabled={busyAlbumId === album.id}
                      className="rounded-md border border-red-400/20 px-2 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-400/10 disabled:opacity-50"
                    >
                      {busyAlbumId === album.id ? 'Menghapus...' : 'Delete'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {photoAlbum && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="gallery-photo-manager-title"
            className="my-auto max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-xl border border-white/10 bg-charcoal p-6 shadow-2xl"
          >
            <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold tracking-[0.18em] text-gold">
                  GALLERY PHOTO MANAGEMENT
                </p>
                <h2 id="gallery-photo-manager-title" className="mt-2 font-heading text-2xl font-bold text-warm-white">
                  {photoAlbum.title}
                </h2>
                <p className="mt-1 text-sm text-silver">
                  {albumPhotos.length} foto dalam album
                </p>
              </div>
              <button
                type="button"
                onClick={closePhotoManager}
                disabled={isAddingPhotos || isSettingCover || isRemovingPhotos || isReorderingPhotos}
                className="rounded-md px-2 py-1 text-xl text-silver hover:text-warm-white disabled:opacity-50"
                aria-label="Tutup pengelolaan foto"
              >
                ×
              </button>
            </div>

            {error && (
              <div role="alert" className="mb-4 rounded-md border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300">
                {error}
              </div>
            )}

            {message && (
              <div role="status" className="mb-4 rounded-md border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-300">
                {message}
              </div>
            )}

            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-semibold text-warm-white">Foto dalam Album</h3>
                <button
                  type="button"
                  onClick={refreshAlbumPhotos}
                  disabled={isPhotoLoading}
                  className={buttonClass}
                >
                  Refresh Foto
                </button>
              </div>

              {selectedAlbumPhotoIds.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-400/20 bg-red-400/5 p-3">
                  <p className="text-sm text-silver">
                    {selectedAlbumPhotoIds.length} foto dipilih
                  </p>
                  <button
                    type="button"
                    onClick={handleRemoveAlbumPhotos}
                    disabled={isRemovingPhotos || isAddingPhotos || isSettingCover}
                    className="rounded-md border border-red-400/30 px-3 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-400/10 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isRemovingPhotos ? 'Menghapus...' : 'Hapus dari Album'}
                  </button>
                </div>
              )}

              {isPhotoLoading ? (
                <p className="rounded-lg border border-white/10 p-6 text-center text-sm text-silver">
                  Memuat foto album...
                </p>
              ) : albumPhotos.length === 0 ? (
                <p className="rounded-lg border border-dashed border-white/15 p-6 text-center text-sm text-silver">
                  Belum ada foto dalam album ini.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {albumPhotos.map((photo, index) => (
                    <div key={photo.id} className="overflow-hidden rounded-lg border border-white/10 bg-white/3">
                      <div className="relative flex aspect-square items-center justify-center bg-black/30 p-2">
                        <input
                          type="checkbox"
                          checked={selectedAlbumPhotoIds.includes(photo.id)}
                          onChange={() => toggleAlbumPhotoSelection(photo.id)}
                          disabled={isRemovingPhotos || isAddingPhotos || isSettingCover}
                          aria-label={`Pilih ${photo.caption || photo.file_name}`}
                          className="absolute left-3 top-3 z-10 h-4 w-4 cursor-pointer accent-yellow-500"
                        />
                        <img
                          src={photo.asset_url}
                          alt={photo.alt_text || photo.caption || photo.file_name}
                          loading="lazy"
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                      <div className="space-y-2 px-3 pt-3">
                        <div>
                          <label
                            htmlFor={`gallery-caption-${photo.id}`}
                            className="mb-1 block text-xs font-medium text-silver"
                          >
                            Caption
                          </label>
                          <input
                            id={`gallery-caption-${photo.id}`}
                            type="text"
                            maxLength={255}
                            value={photo.caption ?? ''}
                            onChange={(event) => updatePhotoMetadata(
                              photo.id,
                              'caption',
                              event.target.value,
                            )}
                            placeholder="Masukkan caption foto..."
                            className={inputClass}
                            disabled={savingPhotoMetadataId === photo.id}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor={`gallery-alt-${photo.id}`}
                            className="mb-1 block text-xs font-medium text-silver"
                          >
                            Alt Text
                          </label>
                          <input
                            id={`gallery-alt-${photo.id}`}
                            type="text"
                            maxLength={255}
                            value={photo.alt_text ?? ''}
                            onChange={(event) => updatePhotoMetadata(
                              photo.id,
                              'alt_text',
                              event.target.value,
                            )}
                            placeholder="Deskripsi gambar untuk aksesibilitas..."
                            className={inputClass}
                            disabled={savingPhotoMetadataId === photo.id}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSavePhotoMetadata(photo)}
                          disabled={savingPhotoMetadataId !== null}
                          className="w-full rounded-md border border-emerald-400/30 px-3 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-400/10 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {savingPhotoMetadataId === photo.id
                            ? 'Menyimpan...'
                            : 'Simpan Caption & Alt Text'}
                        </button>
                      </div>
                      <div className="px-3 pb-3 pt-2">
                        {photoAlbum.cover_photo_id === photo.id ? (
                          <span className="inline-flex rounded-md border border-gold/40 bg-gold/10 px-2 py-1 text-[10px] font-bold tracking-wider text-gold">
                            COVER ALBUM
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSetAlbumCover(photo.id)}
                            disabled={isSettingCover || isAddingPhotos}
                            className="rounded-md border border-gold/30 px-2 py-1.5 text-xs font-semibold text-gold transition hover:bg-gold/10 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isSettingCover ? 'Memperbarui...' : 'Jadikan Cover'}
                          </button>
                        )}
                        <div className="mt-3 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleReorderAlbumPhoto(photo.id, -1)}
                            disabled={
                              isReorderingPhotos ||
                              isRemovingPhotos ||
                              isAddingPhotos ||
                              index === 0
                            }
                            aria-label="Pindahkan foto ke atas"
                            className="flex-1 rounded-md border border-white/15 px-2 py-1.5 text-xs font-semibold text-silver transition hover:border-gold/50 hover:text-gold disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            ↑ Naik
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReorderAlbumPhoto(photo.id, 1)}
                            disabled={
                              isReorderingPhotos ||
                              isRemovingPhotos ||
                              isAddingPhotos ||
                              index === albumPhotos.length - 1
                            }
                            aria-label="Pindahkan foto ke bawah"
                            className="flex-1 rounded-md border border-white/15 px-2 py-1.5 text-xs font-semibold text-silver transition hover:border-gold/50 hover:text-gold disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            ↓ Turun
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-8 space-y-4 border-t border-white/10 pt-6">
              <div>
                <h3 className="font-semibold text-warm-white">Tambah dari Media Library</h3>
                <p className="mt-1 text-xs leading-5 text-silver">
                  Pilih gambar aktif yang ingin ditambahkan. File asli tetap tersimpan di Media Library.
                </p>
              </div>

              <input
                type="search"
                value={mediaSearch}
                onChange={(event) => setMediaSearch(event.target.value)}
                placeholder="Cari nama file gambar..."
                aria-label="Cari gambar di Media Library"
                className={inputClass}
              />

              {isMediaLoading ? (
                <p className="rounded-lg border border-white/10 p-6 text-center text-sm text-silver">
                  Memuat Media Library...
                </p>
              ) : (
                <>
                  {(() => {
                    const existingMediaIds = new Set(albumPhotos.map((photo) => photo.media_id))
                    const availableMedia = mediaItems.filter((media) => (
                      !existingMediaIds.has(media.id) &&
                      media.file_name?.toLowerCase().includes(mediaSearch.trim().toLowerCase())
                    ))

                    return availableMedia.length === 0 ? (
                      <p className="rounded-lg border border-dashed border-white/15 p-6 text-center text-sm text-silver">
                        Tidak ada gambar aktif yang tersedia untuk ditambahkan.
                      </p>
                    ) : (
                      <div className="grid max-h-96 grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3 lg:grid-cols-4">
                        {availableMedia.map((media) => {
                          const selected = selectedMediaIds.includes(media.id)

                          return (
                            <label
                              key={media.id}
                              className={`cursor-pointer overflow-hidden rounded-lg border transition ${
                                selected
                                  ? 'border-gold bg-gold/10'
                                  : 'border-white/10 bg-white/3 hover:border-white/30'
                              }`}
                            >
                              <div className="relative flex aspect-square items-center justify-center bg-black/30 p-2">
                                <img
                                  src={media.asset_url}
                                  alt={media.alt_text || media.file_name}
                                  loading="lazy"
                                  className="max-h-full max-w-full object-contain"
                                />
                                <input
                                  type="checkbox"
                                  checked={selected}
                                  onChange={() => toggleMediaSelection(media.id)}
                                  className="absolute right-2 top-2 h-4 w-4 accent-yellow-500"
                                />
                              </div>
                              <p className="truncate px-3 py-2 text-xs text-silver">
                                {media.file_name}
                              </p>
                            </label>
                          )
                        })}
                      </div>
                    )
                  })()}
                </>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                <p className="text-sm text-silver">
                  {selectedMediaIds.length} gambar dipilih
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={closePhotoManager}
                    disabled={isAddingPhotos || isSettingCover}
                    className={buttonClass}
                  >
                    Tutup
                  </button>
                  <button
                    type="button"
                    onClick={handleAddPhotos}
                    disabled={isAddingPhotos || selectedMediaIds.length === 0}
                    className="rounded-md bg-gold px-4 py-2.5 text-sm font-bold text-charcoal transition hover:bg-gold/90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isAddingPhotos ? 'Menambahkan...' : `Tambahkan ${selectedMediaIds.length} Foto`}
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm()
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="gallery-album-form-title"
            className="my-auto w-full max-w-2xl rounded-xl border border-white/10 bg-charcoal p-6 shadow-2xl"
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold tracking-[0.18em] text-gold">
                  GALLERY MANAGEMENT
                </p>
                <h2 id="gallery-album-form-title" className="mt-2 font-heading text-2xl font-bold text-warm-white">
                  {editingAlbum ? 'Edit Album' : 'Tambah Album'}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeForm}
                disabled={isSaving}
                aria-label="Tutup form"
                className="rounded-md px-2 py-1 text-xl text-silver hover:text-warm-white disabled:opacity-50"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleAlbumSubmit} className="space-y-4">
              <div>
                <label htmlFor="gallery-title" className="mb-2 block text-sm font-medium text-silver">
                  Judul Album *
                </label>
                <input
                  id="gallery-title"
                  required
                  maxLength={200}
                  value={albumForm.title}
                  onChange={(event) => setAlbumForm({ ...albumForm, title: event.target.value })}
                  className={inputClass}
                  placeholder="Contoh: Ibadah Natal 2026"
                />
              </div>

              <div>
                <label htmlFor="gallery-category" className="mb-2 block text-sm font-medium text-silver">
                  Kategori *
                </label>
                <select
                  id="gallery-category"
                  required
                  value={albumForm.category_id}
                  onChange={(event) => setAlbumForm({ ...albumForm, category_id: event.target.value })}
                  className={inputClass}
                >
                  <option value="">Pilih kategori</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="gallery-description" className="mb-2 block text-sm font-medium text-silver">
                  Deskripsi
                </label>
                <textarea
                  id="gallery-description"
                  rows={3}
                  maxLength={5000}
                  value={albumForm.description}
                  onChange={(event) => setAlbumForm({ ...albumForm, description: event.target.value })}
                  className={inputClass}
                  placeholder="Keterangan singkat album..."
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="gallery-event-date" className="mb-2 block text-sm font-medium text-silver">
                    Tanggal Kegiatan
                  </label>
                  <input
                    id="gallery-event-date"
                    type="date"
                    value={albumForm.event_date}
                    onChange={(event) => setAlbumForm({ ...albumForm, event_date: event.target.value })}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="gallery-status" className="mb-2 block text-sm font-medium text-silver">
                    Status
                  </label>
                  <select
                    id="gallery-status"
                    value={albumForm.status}
                    onChange={(event) => setAlbumForm({ ...albumForm, status: event.target.value })}
                    className={inputClass}
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {albumForm.status === 'SCHEDULED' && (
                <div>
                  <label htmlFor="gallery-scheduled-at" className="mb-2 block text-sm font-medium text-silver">
                    Jadwal Publikasi *
                  </label>
                  <input
                    id="gallery-scheduled-at"
                    type="datetime-local"
                    required
                    value={albumForm.scheduled_at}
                    onChange={(event) => setAlbumForm({ ...albumForm, scheduled_at: event.target.value })}
                    className={inputClass}
                  />
                  <p className="mt-1 text-xs text-muted">
                    Pilih tanggal dan waktu album dijadwalkan untuk dipublikasikan.
                  </p>
                </div>
              )}

              <div className="flex flex-wrap justify-end gap-2 border-t border-white/10 pt-5">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={isSaving}
                  className={buttonClass}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving || categories.length === 0}
                  className="rounded-md bg-gold px-5 py-2.5 text-sm font-bold text-charcoal transition hover:bg-gold/90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSaving ? 'Menyimpan...' : editingAlbum ? 'Simpan Perubahan' : 'Buat Album'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}

export default AdminGalleryPage
