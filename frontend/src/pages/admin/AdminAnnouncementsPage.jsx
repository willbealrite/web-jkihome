import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../../services/api'
import { ENDPOINTS } from '../../services/endpoints'
import { useAdminAuth } from '../../contexts/useAdminAuth'

const STATUSES = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'PUBLISHED', label: 'Published' },
  { value: 'ARCHIVED', label: 'Archived' },
]

const EMPTY_FORM = {
  title: '',
  category_id: '',
  content: '',
  image_media_id: '',
  event_date: '',
  status: 'DRAFT',
}

const inputClass = 'w-full rounded-md border border-white/10 bg-black/20 px-4 py-3 text-sm text-warm-white outline-none transition focus:border-gold [color-scheme:dark]'
const primaryButton = 'rounded-md bg-gold px-4 py-2.5 text-sm font-bold text-charcoal transition hover:bg-gold/90 disabled:opacity-50'
const secondaryButton = 'rounded-md border border-white/15 px-3 py-2 text-xs font-semibold text-silver transition hover:border-gold/50 hover:text-warm-white disabled:opacity-40'

function Field({ label, htmlFor, children, className = '' }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-2 block text-xs font-semibold text-silver">
        {label}
      </label>
      {children}
    </div>
  )
}

function StatusLabel({ status }) {
  const styles = {
    DRAFT: 'bg-white/10 text-silver',
    PUBLISHED: 'bg-emerald-400/10 text-emerald-300',
    ARCHIVED: 'bg-orange-400/10 text-orange-300',
    SCHEDULED: 'bg-blue-400/10 text-blue-300',
  }

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${styles[status] || styles.DRAFT}`}>
      {STATUSES.find((item) => item.value === status)?.label || status}
    </span>
  )
}

function formatDate(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(date)
}

function AdminAnnouncementsPage() {
  const { accessToken } = useAdminAuth()

  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [mediaItems, setMediaItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [searchInput, setSearchInput] = useState('')
  const [filters, setFilters] = useState({
    search: '',
    status: 'ALL',
    category: 'ALL',
  })
  const [page, setPage] = useState(1)

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [detail, setDetail] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)

  const loadItems = useCallback(async (signal) => {
    setLoading(true)
    setError('')

    try {
      const response = await apiRequest(ENDPOINTS.announcements.admin, {
        token: accessToken,
        signal,
      })

      if (!Array.isArray(response?.data)) {
        throw new Error('Format daftar Announcement tidak valid.')
      }

      setItems(response.data)
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Gagal memuat Announcement.')
      }
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [accessToken])

  const loadCategories = useCallback(async (signal) => {
    const response = await apiRequest(ENDPOINTS.announcements.adminCategories, {
      token: accessToken,
      signal,
    })

    if (!Array.isArray(response?.data)) {
      throw new Error('Format kategori Announcement tidak valid.')
    }

    setCategories(response.data.filter((category) => (
      ['church-news', 'services-info'].includes(category.slug)
    )))
  }, [accessToken])

  useEffect(() => {
    const controller = new AbortController()

    const initialize = async () => {
      try {
        await Promise.all([
          loadItems(controller.signal),
          loadCategories(controller.signal),
        ])
      } catch (err) {
        if (err.name !== 'AbortError') setError(err.message)
      }
    }

    initialize()

    return () => controller.abort()
  }, [loadItems, loadCategories])

  const filteredItems = useMemo(() => {
    const query = filters.search.toLowerCase()

    return items.filter((item) => {
      const matchesSearch = !query || [
        item.title,
        item.content,
        item.category_name,
      ].some((value) => String(value || '').toLowerCase().includes(query))

      const matchesStatus = filters.status === 'ALL' || item.status === filters.status
      const matchesCategory = filters.category === 'ALL' || item.category_slug === filters.category

      return matchesSearch && matchesStatus && matchesCategory
    })
  }, [items, filters])

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / 10))
  const visibleItems = filteredItems.slice((page - 1) * 10, page * 10)

  function applySearch(event) {
    event.preventDefault()
    setFilters((current) => ({ ...current, search: searchInput.trim() }))
    setPage(1)
  }

  function changeFilter(name, value) {
    setFilters((current) => ({ ...current, [name]: value }))
    setPage(1)
  }

  async function loadMedia() {
    const params = new URLSearchParams({
      page: '1',
      limit: '100',
      status: 'ACTIVE',
      resource_type: 'IMAGE',
      sort_by: 'created_at',
      order: 'desc',
    })

    const response = await apiRequest(`${ENDPOINTS.media.admin}?${params}`, {
      token: accessToken,
    })

    if (!Array.isArray(response?.data?.items)) {
      throw new Error('Format Media Library tidak valid.')
    }

    setMediaItems(response.data.items)
  }

  async function openCreate() {
    setEditing(null)
    setDetail(null)
    setForm({
      ...EMPTY_FORM,
      category_id: categories[0]?.id || '',
    })
    setFormError('')
    setError('')
    setMessage('')
    setFormOpen(true)

    try {
      await loadMedia()
    } catch (err) {
      setFormError(err.message || 'Gagal memuat Media Library.')
    }
  }

  async function openEdit(item) {
    setFormOpen(true)
    setEditing(item)
    setDetail(null)
    setFormError('Memuat detail Announcement...')
    setForm(EMPTY_FORM)

    try {
      const [response] = await Promise.all([
        apiRequest(`${ENDPOINTS.announcements.admin}/${encodeURIComponent(item.id)}`, {
          token: accessToken,
        }),
        loadMedia(),
      ])

      const data = response?.data
      if (!data?.id) throw new Error('Detail Announcement tidak valid.')

      setEditing(data)
      setForm({
        title: data.title || '',
        category_id: data.category_id || '',
        content: data.content || '',
        image_media_id: data.image_media_id || '',
        event_date: String(data.event_date || '').slice(0, 10),
        status: data.status === 'ARCHIVED'
          ? 'ARCHIVED'
          : data.status === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT',
      })
      setFormError('')
    } catch (err) {
      setFormError(err.message || 'Gagal memuat detail Announcement.')
    }
  }

  async function openDetail(item) {
    setDetailLoading(true)
    setDetail(null)
    setError('')

    try {
      const response = await apiRequest(
        `${ENDPOINTS.announcements.admin}/${encodeURIComponent(item.id)}`,
        { token: accessToken },
      )

      if (!response?.data?.id) throw new Error('Detail Announcement tidak valid.')

      setDetail(response.data)
      setFormOpen(false)
    } catch (err) {
      setError(err.message || 'Gagal memuat detail Announcement.')
    } finally {
      setDetailLoading(false)
    }
  }

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')

    if (!form.title.trim() || !form.category_id || !form.content.trim()) {
      setFormError('Judul, kategori, dan isi Announcement wajib diisi.')
      return
    }

    setSaving(true)
    setError('')
    setMessage('')

    const body = {
      title: form.title.trim(),
      category_id: form.category_id,
      content: form.content.trim(),
      image_media_id: form.image_media_id || null,
      event_date: form.event_date || null,
      status: form.status,
    }

    try {
      if (editing?.id) {
        await apiRequest(
          `${ENDPOINTS.announcements.admin}/${encodeURIComponent(editing.id)}`,
          { method: 'PATCH', token: accessToken, body },
        )
        setMessage('Announcement berhasil diperbarui.')
      } else {
        await apiRequest(ENDPOINTS.announcements.admin, {
          method: 'POST',
          token: accessToken,
          body,
        })
        setMessage(form.status === 'PUBLISHED'
          ? 'Announcement berhasil dibuat dan langsung diterbitkan.'
          : 'Announcement berhasil disimpan.')
      }

      setFormOpen(false)
      setEditing(null)
      await loadItems()
    } catch (err) {
      setFormError(err.message || 'Gagal menyimpan Announcement.')
    } finally {
      setSaving(false)
    }
  }

  async function archiveItem(item) {
    if (item.status === 'ARCHIVED') return

    if (!window.confirm(
      `Arsipkan "${item.title}"? Announcement tidak lagi tampil di halaman publik.`,
    )) return

    setError('')
    setMessage('')

    try {
      await apiRequest(
        `${ENDPOINTS.announcements.admin}/${encodeURIComponent(item.id)}`,
        {
          method: 'PATCH',
          token: accessToken,
          body: { status: 'ARCHIVED' },
        },
      )

      setMessage('Announcement berhasil diarsipkan.')
      if (detail?.id === item.id) setDetail(null)
      await loadItems()
    } catch (err) {
      setError(err.message || 'Gagal mengarsipkan Announcement.')
    }
  }

  async function deleteItem(item) {
    const warning = item.status === 'PUBLISHED'
      ? `PERHATIAN: "${item.title}" sedang PUBLISHED dan akan dihapus permanen. Gambar di Media Library tidak ikut dihapus. Tindakan ini tidak dapat dibatalkan. Lanjutkan?`
      : `Hapus "${item.title}" secara permanen? Gambar di Media Library tidak ikut dihapus.`

    if (!window.confirm(warning)) return

    setDeletingId(item.id)
    setError('')
    setMessage('')

    try {
      await apiRequest(
        `${ENDPOINTS.announcements.admin}/${encodeURIComponent(item.id)}`,
        { method: 'DELETE', token: accessToken },
      )

      setMessage('Announcement berhasil dihapus.')
      if (detail?.id === item.id) setDetail(null)
      await loadItems()
    } catch (err) {
      setError(err.message || 'Gagal menghapus Announcement.')
    } finally {
      setDeletingId(null)
    }
  }

  const selectedMedia = mediaItems.find((media) => media.id === form.image_media_id)

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-gold">CONTENT MANAGEMENT</p>
          <h1 className="mt-2 font-heading text-3xl font-bold text-warm-white">Announcements</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-silver">
            Kelola berita gereja dan informasi ibadah. Simpan sebagai Draft,
            terbitkan langsung, atau pindahkan ke Arsip.
          </p>
        </div>
        <button type="button" onClick={openCreate} className={primaryButton}>
          + Buat Announcement
        </button>
      </header>

      {error && (
        <div role="alert" className="whitespace-pre-line rounded-md border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}
      {message && (
        <div role="status" className="rounded-md border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-300">
          {message}
        </div>
      )}

      <section className="space-y-4 rounded-xl border border-white/10 bg-white/[0.03] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-xl font-bold text-warm-white">Daftar Announcement</h2>
            <p className="mt-1 text-xs text-silver">{filteredItems.length} announcement ditemukan</p>
          </div>
          <button type="button" onClick={() => loadItems()} disabled={loading} className={secondaryButton}>
            {loading ? 'Memuat...' : 'Refresh Data'}
          </button>
        </div>

        <form onSubmit={applySearch} className="flex flex-col gap-2 sm:flex-row">
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Cari judul, isi, atau kategori..."
            className={inputClass}
          />
          <button type="submit" className={secondaryButton}>Cari</button>
        </form>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Filter Status" htmlFor="announcement-filter-status">
            <select
              id="announcement-filter-status"
              value={filters.status}
              onChange={(event) => changeFilter('status', event.target.value)}
              className={inputClass}
            >
              <option value="ALL">Semua Status</option>
              {STATUSES.map((status) => (
                <option key={status.value} value={status.value}>{status.label}</option>
              ))}
            </select>
          </Field>
          <Field label="Filter Kategori" htmlFor="announcement-filter-category">
            <select
              id="announcement-filter-category"
              value={filters.category}
              onChange={(event) => changeFilter('category', event.target.value)}
              className={inputClass}
            >
              <option value="ALL">Semua Kategori</option>
              {categories.map((category) => (
                <option key={category.id} value={category.slug}>{category.name}</option>
              ))}
            </select>
          </Field>
        </div>

        {loading ? (
          <div className="rounded-lg border border-white/10 p-10 text-center text-sm text-silver">
            Memuat Announcement...
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="rounded-lg border border-dashed border-white/15 p-10 text-center">
            <p className="font-semibold text-warm-white">Belum ada Announcement</p>
            <p className="mt-2 text-sm text-silver">Buat Announcement baru atau ubah filter pencarian.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {visibleItems.map((item) => (
              <article key={item.id} className="grid gap-4 rounded-lg border border-white/10 bg-black/10 p-4 sm:grid-cols-[150px_1fr]">
                {item.image_url ? (
                  <img src={item.image_url} alt={item.title} loading="lazy" className="aspect-video w-full rounded-md bg-black/30 object-cover" />
                ) : (
                  <div className="flex aspect-video items-center justify-center rounded-md border border-white/10 bg-black/20 text-xs text-muted">
                    Tanpa Gambar
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusLabel status={item.status} />
                    <span className="text-xs text-gold">{item.category_name}</span>
                    {item.event_date && <span className="text-xs text-muted">Event: {formatDate(item.event_date)}</span>}
                  </div>
                  <h3 className="mt-2 font-heading text-lg font-bold text-warm-white">{item.title}</h3>
                  <p className="mt-2 line-clamp-2 whitespace-pre-line text-sm leading-6 text-silver">{item.content}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" onClick={() => openDetail(item)} className={secondaryButton}>Detail</button>
                    <button type="button" onClick={() => openEdit(item)} className={secondaryButton}>Edit</button>
                    {item.status !== 'ARCHIVED' && (
                      <button type="button" onClick={() => archiveItem(item)} className={secondaryButton}>Archive</button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteItem(item)}
                      disabled={deletingId === item.id}
                      className="rounded-md border border-red-400/20 px-3 py-2 text-xs font-semibold text-red-300 hover:bg-red-400/10 disabled:opacity-40"
                    >
                      {deletingId === item.id ? 'Menghapus...' : 'Delete'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {!loading && filteredItems.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <p className="text-xs text-silver">Halaman {page} dari {totalPages} · {filteredItems.length} announcement</p>
            <div className="flex gap-2">
              <button type="button" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))} className={secondaryButton}>Sebelumnya</button>
              <button type="button" disabled={page >= totalPages} onClick={() => setPage((value) => Math.min(totalPages, value + 1))} className={secondaryButton}>Berikutnya</button>
            </div>
          </div>
        )}
      </section>

      {formOpen && (
        <section className="space-y-5 rounded-xl border border-gold/20 bg-white/[0.04] p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold tracking-[0.18em] text-gold">{editing ? 'EDIT ANNOUNCEMENT' : 'NEW ANNOUNCEMENT'}</p>
              <h2 className="mt-2 font-heading text-xl font-bold text-warm-white">
                {editing ? 'Perbarui Announcement' : 'Buat Announcement Baru'}
              </h2>
            </div>
            <button type="button" onClick={() => { setFormOpen(false); setEditing(null) }} className="text-sm text-silver hover:text-warm-white">
              Tutup
            </button>
          </div>

          {formError && (
            <div role="alert" className="whitespace-pre-line rounded-md border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
            <Field label="Judul Announcement" htmlFor="announcement-title" className="sm:col-span-2">
              <input id="announcement-title" name="title" value={form.title} onChange={updateField} maxLength={200} required placeholder="Masukkan judul announcement..." className={inputClass} />
            </Field>

            <Field label="Kategori" htmlFor="announcement-category">
              <select id="announcement-category" name="category_id" value={form.category_id} onChange={updateField} required className={inputClass}>
                <option value="">Pilih kategori...</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </Field>

            <Field label="Tanggal Event (Opsional)" htmlFor="announcement-event-date">
              <input id="announcement-event-date" name="event_date" type="date" value={form.event_date} onChange={updateField} className={inputClass} />
            </Field>

            <Field label="Status" htmlFor="announcement-status">
              <select id="announcement-status" name="status" value={form.status} onChange={updateField} className={inputClass}>
                {STATUSES.map((status) => (
                  <option key={status.value} value={status.value}>{status.label}</option>
                ))}
              </select>
            </Field>

            <Field label="Gambar dari Media Library (Opsional)" htmlFor="announcement-image" className="sm:col-span-2">
              <select id="announcement-image" name="image_media_id" value={form.image_media_id} onChange={updateField} className={inputClass}>
                <option value="">Tanpa gambar</option>
                {mediaItems.map((media) => (
                  <option key={media.id} value={media.id}>{media.file_name}</option>
                ))}
              </select>

              {selectedMedia && (
                <div className="mt-3 flex items-center gap-3 rounded-md border border-white/10 bg-black/20 p-3">
                  <img src={selectedMedia.asset_url} alt={selectedMedia.alt_text || selectedMedia.file_name} className="h-20 w-28 rounded object-cover" />
                  <p className="truncate text-xs font-semibold text-warm-white">{selectedMedia.file_name}</p>
                </div>
              )}
              <p className="mt-2 text-xs text-muted">Gambar tetap tersimpan di Media Library saat Announcement dihapus.</p>
            </Field>

            <Field label="Isi Announcement" htmlFor="announcement-content" className="sm:col-span-2">
              <textarea id="announcement-content" name="content" rows={10} maxLength={50000} value={form.content} onChange={updateField} required placeholder="Tuliskan informasi Announcement..." className={inputClass} />
              <p className="mt-1 text-right text-[10px] text-muted">{form.content.length.toLocaleString('id-ID')} / 50.000 karakter</p>
            </Field>

            <div className="flex flex-wrap gap-3 border-t border-white/10 pt-4 sm:col-span-2">
              <button type="submit" disabled={saving || formError.includes('Memuat') || categories.length === 0} className={primaryButton}>
                {saving ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : form.status === 'PUBLISHED' ? 'Simpan & Terbitkan' : 'Simpan Announcement'}
              </button>
              <button type="button" onClick={() => { setFormOpen(false); setEditing(null) }} className={secondaryButton}>Batal</button>
              <p className="self-center text-xs text-silver">Tidak ada fitur Schedule. Published akan langsung tampil di halaman publik.</p>
            </div>
          </form>
        </section>
      )}

      {detail && (
        <section className="space-y-5 rounded-xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold tracking-[0.18em] text-gold">ANNOUNCEMENT DETAIL</p>
              <h2 className="mt-2 font-heading text-2xl font-bold text-warm-white">{detail.title}</h2>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <StatusLabel status={detail.status} />
                <span className="text-xs text-silver">{detail.category_name}</span>
                {detail.event_date && <span className="text-xs text-silver">Event: {formatDate(detail.event_date)}</span>}
              </div>
            </div>
            <button type="button" onClick={() => setDetail(null)} className="text-sm text-silver hover:text-warm-white">Tutup Detail</button>
          </div>

          {detail.image_url && (
            <img src={detail.image_url} alt={detail.image_file_name || detail.title} className="max-h-[420px] w-full rounded-lg bg-black/30 object-contain" />
          )}

          <div className="whitespace-pre-line text-sm leading-7 text-silver">{detail.content}</div>

          <div className="flex flex-wrap gap-2 border-t border-white/10 pt-4">
            <button type="button" onClick={() => openEdit(detail)} className={secondaryButton}>Edit</button>
            {detail.status !== 'ARCHIVED' && (
              <button type="button" onClick={() => archiveItem(detail)} className={secondaryButton}>Archive</button>
            )}
            <button type="button" onClick={() => deleteItem(detail)} className="rounded-md border border-red-400/20 px-3 py-2 text-xs font-semibold text-red-300 hover:bg-red-400/10">Delete</button>
          </div>
        </section>
      )}

      {detailLoading && (
        <div className="rounded-lg border border-white/10 p-6 text-center text-sm text-silver">
          Memuat detail Announcement...
        </div>
      )}
    </div>
  )
}

export default AdminAnnouncementsPage
