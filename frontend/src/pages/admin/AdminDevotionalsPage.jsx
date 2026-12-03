import { useCallback, useEffect, useState } from 'react'
import { apiRequest } from '../../services/api'
import { ENDPOINTS } from '../../services/endpoints'
import { useAdminAuth } from '../../contexts/useAdminAuth'

const STATUSES = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'SCHEDULED', label: 'Scheduled' },
  { value: 'PUBLISHED', label: 'Published' },
  { value: 'ARCHIVED', label: 'Archived' },
]

const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
]

const EMPTY_FORM = {
  monthly_theme_id: '',
  title: '',
  date: new Date().toISOString().slice(0, 10),
  bible_verse: '',
  content: '',
  reflection: '',
  prayer: '',
  status: 'DRAFT',
  scheduled_at: '',
}

const inputClass = 'w-full rounded-md border border-white/10 bg-black/20 px-4 py-3 text-sm text-warm-white outline-none transition focus:border-gold'
const selectClass = `${inputClass} [color-scheme:dark]`

function Field({ label, children, className = '' }) {
  return (
    <div className={className}>
      <label className="mb-2 block text-xs font-semibold text-silver">{label}</label>
      {children}
    </div>
  )
}

function StatusLabel({ status }) {
  const styles = {
    DRAFT: 'bg-white/10 text-silver',
    SCHEDULED: 'bg-blue-400/10 text-blue-300',
    PUBLISHED: 'bg-emerald-400/10 text-emerald-300',
    ARCHIVED: 'bg-orange-400/10 text-orange-300',
  }
  const label = STATUSES.find((item) => item.value === status)?.label || status

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${styles[status] || styles.DRAFT}`}>
      {label}
    </span>
  )
}

function formatDate(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(date)
}

function formatDateTime(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function toLocalDateTime(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (number) => String(number).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function themeLabel(theme) {
  const month = MONTHS[(Number(theme.month) || 1) - 1] || ''
  return `${month} — ${theme.title}`
}

function AdminDevotionalsPage() {
  const { accessToken } = useAdminAuth()

  const [items, setItems] = useState([])
  const [themes, setThemes] = useState([])
  const [pagination, setPagination] = useState({
    page: 1, limit: 10, total: 0, totalPages: 0,
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [filters, setFilters] = useState({
    search: '', status: 'ALL', from: '', to: '', monthly_theme_id: 'ALL',
  })

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [detail, setDetail] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)

  const loadThemes = useCallback(async (signal) => {
    const response = await apiRequest(ENDPOINTS.themes.monthly, {
      token: accessToken,
      signal,
    })
    if (!Array.isArray(response?.data)) {
      throw new Error('Format Monthly Themes tidak valid.')
    }
    setThemes(response.data)
  }, [accessToken])

  const loadItems = useCallback(async (page = 1, signal) => {
    setLoading(true)
    setError('')

    const params = new URLSearchParams({
      page: String(page),
      limit: '10',
    })

    Object.entries(filters).forEach(([key, value]) => {
      if (value && value !== 'ALL') params.set(key, value)
    })

    try {
      const response = await apiRequest(
        `${ENDPOINTS.devotionals.admin}?${params.toString()}`,
        { token: accessToken, signal },
      )

      if (!Array.isArray(response?.data) || !response?.pagination) {
        throw new Error('Format data Devotionals tidak valid.')
      }

      setItems(response.data)
      setPagination(response.pagination)
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Gagal memuat Devotionals.')
      }
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [accessToken, filters])

  useEffect(() => {
    const controller = new AbortController()

    Promise.resolve().then(async () => {
      try {
        await loadThemes(controller.signal)
      } catch (err) {
        if (err.name !== 'AbortError') setError(err.message)
      }
      if (!controller.signal.aborted) {
        await loadItems(1, controller.signal)
      }
    })

    return () => controller.abort()
  }, [loadThemes, loadItems])

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  function openCreate() {
    setEditing(null)
    setDetail(null)
    setForm({
      ...EMPTY_FORM,
      monthly_theme_id: themes.find((theme) => theme.status !== 'ARCHIVED')?.id || '',
    })
    setFormError('')
    setMessage('')
    setFormOpen(true)
  }

  async function openEdit(item) {
    setDetail(null)
    setFormOpen(true)
    setEditing(item)
    setFormError('Memuat detail renungan...')
    setForm(EMPTY_FORM)

    try {
      const response = await apiRequest(
        `${ENDPOINTS.devotionals.admin}/${encodeURIComponent(item.id)}`,
        { token: accessToken },
      )
      const data = response?.data
      if (!data?.id) throw new Error('Detail renungan tidak valid.')

      setEditing(data)
      setForm({
        monthly_theme_id: data.monthly_theme_id || '',
        title: data.title || '',
        date: String(data.date || '').slice(0, 10),
        bible_verse: data.bible_verse || '',
        content: data.content || '',
        reflection: data.reflection || '',
        prayer: data.prayer || '',
        status: data.status || 'DRAFT',
        scheduled_at: toLocalDateTime(data.scheduled_at),
      })
      setFormError('')
    } catch (err) {
      setFormError(err.message || 'Gagal memuat detail renungan.')
    }
  }

  async function openDetail(item) {
    setDetailLoading(true)
    setDetail(null)
    setFormOpen(false)

    try {
      const response = await apiRequest(
        `${ENDPOINTS.devotionals.admin}/${encodeURIComponent(item.id)}`,
        { token: accessToken },
      )
      if (!response?.data?.id) throw new Error('Detail renungan tidak valid.')
      setDetail(response.data)
    } catch (err) {
      setError(err.message || 'Gagal memuat detail renungan.')
    } finally {
      setDetailLoading(false)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    setMessage('')

    if (!form.title.trim() || !form.date || !form.bible_verse.trim() || !form.content.trim()) {
      setFormError('Judul, tanggal, ayat Alkitab, dan isi renungan wajib diisi.')
      return
    }

    if (editing && form.status === 'SCHEDULED') {
      if (!form.scheduled_at) {
        setFormError('Tanggal dan waktu publikasi wajib diisi.')
        return
      }

      const timestamp = new Date(form.scheduled_at).getTime()
      const previous = editing.scheduled_at
        ? new Date(editing.scheduled_at).getTime()
        : null
      const unchanged = editing.status === 'SCHEDULED' && timestamp === previous

      if (timestamp <= Date.now() && !unchanged) {
        setFormError('Jadwal publikasi harus berada di masa mendatang.')
        return
      }
    }

    const body = {
      monthly_theme_id: form.monthly_theme_id || null,
      title: form.title.trim(),
      date: form.date,
      bible_verse: form.bible_verse.trim(),
      content: form.content.trim(),
      reflection: form.reflection.trim() || null,
      prayer: form.prayer.trim() || null,
    }

    if (editing) {
      if (
        editing.status === 'PUBLISHED' &&
        form.status === 'ARCHIVED' &&
        !window.confirm('Arsipkan renungan ini? Renungan tidak akan tampil lagi di halaman publik.')
      ) {
        return
      }

      body.status = form.status

      if (form.status === 'SCHEDULED') {
        body.scheduled_at = new Date(form.scheduled_at).toISOString()
      }
    }

    setSaving(true)
    try {
      const endpoint = editing
        ? `${ENDPOINTS.devotionals.admin}/${encodeURIComponent(editing.id)}`
        : ENDPOINTS.devotionals.admin

      const response = await apiRequest(endpoint, {
        method: editing ? 'PATCH' : 'POST',
        token: accessToken,
        body,
      })

      if (!response?.data?.id) throw new Error('Respons penyimpanan tidak valid.')

      setMessage(editing ? 'Renungan berhasil diperbarui.' : 'Renungan berhasil dibuat sebagai Draft.')
      setFormOpen(false)
      setEditing(null)
      await loadItems(1)
    } catch (err) {
      const details = err.data?.errors
      setFormError(Array.isArray(details)
        ? `${err.message} ${details.join(' ')}`
        : err.message || 'Gagal menyimpan renungan.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(item) {
    if (!window.confirm(`Hapus renungan "${item.title}"? Data tidak dapat dikembalikan.`)) return

    setDeletingId(item.id)
    setError('')
    setMessage('')

    try {
      await apiRequest(
        `${ENDPOINTS.devotionals.admin}/${encodeURIComponent(item.id)}`,
        { method: 'DELETE', token: accessToken },
      )
      setMessage(`Renungan "${item.title}" berhasil dihapus.`)
      const nextPage = items.length === 1 && pagination.page > 1
        ? pagination.page - 1
        : pagination.page
      await loadItems(nextPage)
    } catch (err) {
      setError(err.message || 'Gagal menghapus renungan.')
    } finally {
      setDeletingId(null)
    }
  }

  function applySearch(event) {
    event.preventDefault()
    setFilters((current) => ({ ...current, search: searchInput.trim() }))
  }

  function changeFilter(name, value) {
    setFilters((current) => ({ ...current, [name]: value }))
  }

  return (
    <section>
      <p className="section-label">CONTENT MANAGEMENT</p>
      <h2 className="mt-4 font-heading text-3xl font-bold text-warm-white">Devotionals</h2>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-silver">
        Kelola renungan harian JKI Home Church, mulai dari penulisan hingga publikasi.
      </p>

      {error && <p role="alert" className="mt-5 rounded-md border border-red-400/20 bg-red-400/5 p-3 text-sm text-red-300">{error}</p>}
      {message && <p role="status" className="mt-5 rounded-md border border-emerald-400/20 bg-emerald-400/5 p-3 text-sm text-emerald-300">{message}</p>}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-heading text-xl font-bold text-warm-white">Daftar Renungan</h3>
          <p className="mt-1 text-xs text-muted">{pagination.total} renungan tersimpan</p>
        </div>
        <button type="button" onClick={openCreate} className="rounded-md bg-gold px-4 py-2.5 text-xs font-bold text-charcoal hover:bg-gold/90">
          + Tambah Renungan
        </button>
      </div>

      <form onSubmit={applySearch} className="surface-card mt-5 grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">
        <Field label="Cari Judul">
          <input value={searchInput} maxLength={200} onChange={(e) => setSearchInput(e.target.value)} placeholder="Cari renungan..." className={inputClass} />
        </Field>
        <Field label="Status">
          <select value={filters.status} onChange={(e) => changeFilter('status', e.target.value)} className={selectClass}>
            <option value="ALL">Semua Status</option>
            {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </Field>
        <Field label="Monthly Theme">
          <select value={filters.monthly_theme_id} onChange={(e) => changeFilter('monthly_theme_id', e.target.value)} className={selectClass}>
            <option value="ALL">Semua Tema</option>
            {themes.map((theme) => <option key={theme.id} value={theme.id}>{themeLabel(theme)}</option>)}
          </select>
        </Field>
        <Field label="Tanggal Dari">
          <input type="date" value={filters.from} onChange={(e) => changeFilter('from', e.target.value)} className={selectClass} />
        </Field>
        <Field label="Tanggal Sampai">
          <input type="date" value={filters.to} onChange={(e) => changeFilter('to', e.target.value)} className={selectClass} />
        </Field>
        <div className="flex flex-wrap items-end gap-2">
          <button type="submit" className="rounded-md bg-gold px-4 py-3 text-xs font-bold text-charcoal">Terapkan Filter</button>
          <button type="button" onClick={() => {
            setSearchInput('')
            setFilters({ search: '', status: 'ALL', from: '', to: '', monthly_theme_id: 'ALL' })
          }} className="rounded-md border border-white/10 px-4 py-3 text-xs text-silver">Reset</button>
        </div>
      </form>

      {formOpen && (
        <article className="surface-card mt-6 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-heading text-xl font-bold text-warm-white">{editing ? 'Edit Renungan' : 'Tambah Renungan'}</h3>
            <button type="button" onClick={() => { setFormOpen(false); setEditing(null) }} className="text-sm text-muted hover:text-warm-white">Tutup</button>
          </div>

          {formError && <p role="alert" className="mt-5 rounded-md border border-red-400/20 bg-red-400/5 p-3 text-sm text-red-300">{formError}</p>}

          <form onSubmit={handleSubmit} className="mt-6 grid gap-5 sm:grid-cols-2">
            <Field label="Tanggal Renungan">
              <input name="date" type="date" required value={form.date} onChange={updateField} className={selectClass} />
            </Field>
            <Field label="Monthly Theme">
              <select name="monthly_theme_id" value={form.monthly_theme_id} onChange={updateField} className={selectClass}>
                <option value="">Tanpa tema bulanan</option>
                {themes.filter((t) => t.status !== 'ARCHIVED').map((theme) => (
                  <option key={theme.id} value={theme.id}>{themeLabel(theme)}</option>
                ))}
              </select>
            </Field>
            <Field label="Judul Renungan" className="sm:col-span-2">
              <input name="title" maxLength={200} required value={form.title} onChange={updateField} placeholder="Judul renungan" className={inputClass} />
            </Field>
            <Field label="Ayat Alkitab">
              <input name="bible_verse" maxLength={255} required value={form.bible_verse} onChange={updateField} placeholder="Contoh: Roma 8:28" className={inputClass} />
            </Field>
            <Field label="Status">
              <select name="status" value={editing ? form.status : 'DRAFT'} disabled={!editing || editing.status === 'ARCHIVED'} onChange={updateField} className={selectClass}>
                {STATUSES.filter((s) => s.value !== 'ARCHIVED' || ['PUBLISHED', 'ARCHIVED'].includes(editing?.status)).map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
              {!editing && <p className="mt-2 text-xs text-muted">Renungan baru disimpan sebagai Draft.</p>}
            </Field>
            {editing && form.status === 'SCHEDULED' && (
              <Field label="Tanggal & Waktu Publikasi" className="sm:col-span-2">
                <input name="scheduled_at" type="datetime-local" required value={form.scheduled_at} onChange={updateField} className={selectClass} />
              </Field>
            )}
            <Field label="Isi Renungan" className="sm:col-span-2">
              <textarea name="content" rows={8} required value={form.content} onChange={updateField} placeholder="Tuliskan isi renungan..." className={inputClass} />
            </Field>
            <Field label="Refleksi" className="sm:col-span-2">
              <textarea name="reflection" rows={4} value={form.reflection} onChange={updateField} placeholder="Refleksi (opsional)" className={inputClass} />
            </Field>
            <Field label="Doa" className="sm:col-span-2">
              <textarea name="prayer" rows={4} value={form.prayer} onChange={updateField} placeholder="Doa (opsional)" className={inputClass} />
            </Field>
            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <button type="submit" disabled={saving || formError.includes('Memuat')} className="rounded-md bg-gold px-5 py-3 text-sm font-bold text-charcoal disabled:opacity-50">
                {saving ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Simpan Draft'}
              </button>
              <button type="button" onClick={() => { setFormOpen(false); setEditing(null) }} className="rounded-md border border-white/10 px-5 py-3 text-sm text-silver">Batal</button>
            </div>
          </form>
        </article>
      )}

      {detail && (
        <article className="surface-card mt-6 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold tracking-wider text-gold">DETAIL RENUNGAN</p>
              <h3 className="mt-2 font-heading text-xl font-bold text-warm-white">{detail.title}</h3>
              <div className="mt-3 flex items-center gap-2"><StatusLabel status={detail.status} /><span className="text-xs text-muted">{formatDate(detail.date)}</span></div>
            </div>
            <button type="button" onClick={() => setDetail(null)} className="text-sm text-muted">Tutup</button>
          </div>
          <p className="mt-5 text-sm font-semibold text-gold">{detail.bible_verse}</p>
          {[['Isi Renungan', detail.content], ['Refleksi', detail.reflection], ['Doa', detail.prayer]].map(([heading, content]) => content && (
            <div key={heading} className="mt-5 border-t border-white/10 pt-5">
              <h4 className="text-sm font-bold text-warm-white">{heading}</h4>
              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-silver">{content}</p>
            </div>
          ))}
          <div className="mt-5 flex flex-wrap gap-5 border-t border-white/10 pt-4 text-xs text-muted">
            <span>Jadwal: {formatDateTime(detail.scheduled_at)}</span>
            <span>Dipublikasikan: {formatDateTime(detail.published_at)}</span>
          </div>
        </article>
      )}

      {detailLoading && <article className="surface-card mt-6 p-6 text-center text-sm text-silver">Memuat detail renungan...</article>}

      <div className="mt-6">
        {loading ? (
          <article className="surface-card p-8 text-center text-sm text-silver">Memuat data Devotionals...</article>
        ) : items.length === 0 ? (
          <article className="surface-card p-8 text-center">
            <p className="font-semibold text-warm-white">Belum ada renungan</p>
            <p className="mt-2 text-sm text-muted">Tidak ada renungan yang cocok dengan filter.</p>
          </article>
        ) : (
          <div className="grid gap-4">
            {items.map((item) => {
              const theme = themes.find((t) => t.id === item.monthly_theme_id)
              const deletable = ['DRAFT', 'SCHEDULED'].includes(item.status)

              return (
                <article key={item.id} className="surface-card p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold tracking-wider text-gold">{formatDate(item.date)}</span>
                        <StatusLabel status={item.status} />
                      </div>
                      <h4 className="mt-3 font-heading text-lg font-bold text-warm-white">{item.title}</h4>
                      {theme && <p className="mt-1 text-xs text-muted">Tema: {themeLabel(theme)}</p>}
                      <p className="mt-3 text-sm font-medium text-gold">{item.bible_verse}</p>
                      <div className="mt-4 flex flex-wrap gap-5 text-xs text-muted">
                        {item.scheduled_at && <span>Jadwal: {formatDateTime(item.scheduled_at)}</span>}
                        {item.published_at && <span>Dipublikasikan: {formatDateTime(item.published_at)}</span>}
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      <button type="button" onClick={() => openDetail(item)} className="rounded-md border border-white/10 px-3 py-2 text-xs font-semibold text-silver hover:border-gold/40 hover:text-gold">Detail</button>
                      <button type="button" disabled={item.status === 'ARCHIVED'} onClick={() => openEdit(item)} className="rounded-md border border-white/10 px-3 py-2 text-xs font-semibold text-silver hover:border-gold/40 hover:text-gold disabled:opacity-40">{item.status === 'ARCHIVED' ? 'Archived' : 'Edit'}</button>
                      <button type="button" disabled={!deletable || deletingId === item.id} onClick={() => handleDelete(item)} className="rounded-md border border-red-400/20 px-3 py-2 text-xs font-semibold text-red-300 hover:bg-red-400/5 disabled:opacity-40">{deletingId === item.id ? 'Menghapus...' : 'Delete'}</button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>

      {!loading && pagination.totalPages > 1 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted">Halaman {pagination.page} dari {pagination.totalPages} · {pagination.total} renungan</p>
          <div className="flex gap-2">
            <button type="button" disabled={pagination.page <= 1} onClick={() => loadItems(pagination.page - 1)} className="rounded-md border border-white/10 px-4 py-2 text-xs text-silver disabled:opacity-40">Sebelumnya</button>
            <button type="button" disabled={pagination.page >= pagination.totalPages} onClick={() => loadItems(pagination.page + 1)} className="rounded-md border border-white/10 px-4 py-2 text-xs text-silver disabled:opacity-40">Berikutnya</button>
          </div>
        </div>
      )}
    </section>
  )
}

export default AdminDevotionalsPage
