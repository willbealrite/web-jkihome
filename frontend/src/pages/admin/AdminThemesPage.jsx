import { useCallback, useEffect, useState } from 'react'
import { apiRequest } from '../../services/api'
import { ENDPOINTS } from '../../services/endpoints'
import { useAdminAuth } from '../../contexts/useAdminAuth'

const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April',
  'Mei', 'Juni', 'Juli', 'Agustus',
  'September', 'Oktober', 'November', 'Desember',
]

const STATUSES = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'SCHEDULED', label: 'Scheduled' },
  { value: 'PUBLISHED', label: 'Published' },
  { value: 'ARCHIVED', label: 'Archived' },
]

const EMPTY_FORM = {
  year: String(new Date().getFullYear()),
  annual_theme_id: '',
  month: String(new Date().getMonth() + 1),
  title: '',
  description: '',
  bible_verse: '',
  status: 'DRAFT',
  scheduled_at: '',
}

function formatDate(value) {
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

function Field({ label, children }) {
  return (
    <div>
      <label className="mb-2 block text-xs font-semibold text-silver">
        {label}
      </label>
      {children}
    </div>
  )
}

const inputClass = 'w-full rounded-md border border-white/10 bg-black/20 px-4 py-3 text-sm text-warm-white outline-none transition focus:border-gold'
const selectClass = `${inputClass} [color-scheme:dark]`

function AdminThemesPage() {
  const { accessToken } = useAdminAuth()

  const [tab, setTab] = useState('annual')
  const [annualThemes, setAnnualThemes] = useState([])
  const [monthlyThemes, setMonthlyThemes] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingTheme, setEditingTheme] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [isSaving, setIsSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [deletingThemeId, setDeletingThemeId] = useState(null)

  const currentEndpoint = tab === 'annual'
    ? ENDPOINTS.themes.annual
    : ENDPOINTS.themes.monthly

  const themes = tab === 'annual' ? annualThemes : monthlyThemes

  const loadThemes = useCallback(async (signal) => {
    setIsLoading(true)
    setError('')

    try {
      const [annualResponse, monthlyResponse] = await Promise.all([
        apiRequest(ENDPOINTS.themes.annual, { token: accessToken, signal }),
        apiRequest(ENDPOINTS.themes.monthly, { token: accessToken, signal }),
      ])

      if (!Array.isArray(annualResponse?.data) ||
          !Array.isArray(monthlyResponse?.data)) {
        throw new Error('Format data Themes dari server tidak valid.')
      }

      setAnnualThemes(annualResponse.data)
      setMonthlyThemes(monthlyResponse.data)
    } catch (requestError) {
      if (requestError.name !== 'AbortError') {
        setError(requestError.message || 'Gagal memuat Themes.')
      }
    } finally {
      if (!signal.aborted) setIsLoading(false)
    }
  }, [accessToken])

  useEffect(() => {
    const controller = new AbortController()

    Promise.resolve().then(() => {
      if (!controller.signal.aborted) loadThemes(controller.signal)
    })

    return () => controller.abort()
  }, [loadThemes])

  function openCreateForm() {
    setEditingTheme(null)
    setForm({
      ...EMPTY_FORM,
      year: String(new Date().getFullYear()),
      month: String(new Date().getMonth() + 1),
      annual_theme_id: annualThemes.find((item) => item.status !== 'ARCHIVED')?.id || '',
    })
    setFormError('')
    setMessage('')
    setIsFormOpen(true)
  }

  function openEditForm(theme) {
    if (theme.status === 'ARCHIVED') return

    setEditingTheme(theme)
    setForm({
      year: String(theme.year ?? ''),
      annual_theme_id: theme.annual_theme_id || '',
      month: String(theme.month ?? ''),
      title: theme.title || '',
      description: theme.description || '',
      bible_verse: theme.bible_verse || '',
      status: theme.status || 'DRAFT',
      scheduled_at: toLocalDateTime(theme.scheduled_at),
    })
    setFormError('')
    setMessage('')
    setIsFormOpen(true)
  }

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    setMessage('')

    if (!form.title.trim()) {
      setFormError('Judul tema wajib diisi.')
      return
    }

    if (tab === 'annual') {
      const year = Number(form.year)
      if (!Number.isInteger(year) || year < 2000 || year > 9999) {
        setFormError('Tahun harus berupa angka antara 2000 dan 9999.')
        return
      }
    } else {
      if (!form.annual_theme_id) {
        setFormError('Pilih tema tahunan terlebih dahulu.')
        return
      }

      const month = Number(form.month)
      if (!Number.isInteger(month) || month < 1 || month > 12) {
        setFormError('Bulan harus antara Januari dan Desember.')
        return
      }
    }

    if (form.status === 'SCHEDULED' && !form.scheduled_at) {
      setFormError('Tanggal dan waktu publikasi wajib diisi untuk status Scheduled.')
      return
    }

    const scheduledTimestamp = new Date(form.scheduled_at).getTime()
    const previousScheduledTimestamp = editingTheme?.scheduled_at
      ? new Date(editingTheme.scheduled_at).getTime()
      : null

    const isExistingScheduleUnchanged =
      editingTheme?.status === 'SCHEDULED' &&
      previousScheduledTimestamp === scheduledTimestamp

    if (
      form.status === 'SCHEDULED' &&
      scheduledTimestamp <= Date.now() &&
      !isExistingScheduleUnchanged
    ) {
      setFormError('Jadwal publikasi harus berada di masa mendatang.')
      return
    }

    const body = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      bible_verse: form.bible_verse.trim() || null,
      status: form.status,
      scheduled_at: form.status === 'SCHEDULED'
        ? new Date(form.scheduled_at).toISOString()
        : null,
    }

    if (tab === 'annual') {
      body.year = Number(form.year)
    } else {
      body.annual_theme_id = form.annual_theme_id
      body.month = Number(form.month)
    }

    setIsSaving(true)

    try {
      const endpoint = editingTheme
        ? `${currentEndpoint}/${encodeURIComponent(editingTheme.id)}`
        : currentEndpoint

      const response = await apiRequest(endpoint, {
        method: editingTheme ? 'PATCH' : 'POST',
        token: accessToken,
        body,
      })

      if (!response?.data?.id) {
        throw new Error('Respons penyimpanan tema tidak valid.')
      }

      setMessage(editingTheme ? 'Tema berhasil diperbarui.' : 'Tema berhasil dibuat.')
      setIsFormOpen(false)
      setEditingTheme(null)

      const controller = new AbortController()
      await loadThemes(controller.signal)
    } catch (requestError) {
      const details = requestError.data?.errors
      setFormError(
        Array.isArray(details)
          ? `${requestError.message} ${details.join(' ')}`
          : requestError.message || 'Gagal menyimpan tema.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDeleteTheme(theme) {
    const confirmed = window.confirm(
      `Apakah kamu yakin ingin menghapus tema "${theme.title}"?\n\nData yang dihapus tidak dapat dikembalikan.`,
    )

    if (!confirmed) return

    setDeletingThemeId(theme.id)
    setError('')
    setMessage('')

    try {
      await apiRequest(
        `${currentEndpoint}/${encodeURIComponent(theme.id)}`,
        {
          method: 'DELETE',
          token: accessToken,
        },
      )

      setMessage(`Tema "${theme.title}" berhasil dihapus.`)

      const controller = new AbortController()
      await loadThemes(controller.signal)
    } catch (requestError) {
      setError(requestError.message || 'Gagal menghapus tema.')
    } finally {
      setDeletingThemeId(null)
    }
  }

  const filteredThemes = themes.filter((theme) =>
    statusFilter === 'ALL' || theme.status === statusFilter,
  )

  const availableAnnualThemes = annualThemes.filter(
    (theme) => theme.status !== 'ARCHIVED',
  )

  function switchTab(nextTab) {
    setTab(nextTab)
    setStatusFilter('ALL')
    setIsFormOpen(false)
    setEditingTheme(null)
    setError('')
    setMessage('')
  }

  return (
    <section>
      <p className="section-label">CONTENT MANAGEMENT</p>
      <h2 className="mt-4 font-heading text-3xl font-bold text-warm-white">
        Themes
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-silver">
        Kelola tema tahunan dan tema bulanan JKI Home Church.
      </p>

      <div className="mt-8 flex flex-wrap gap-2 border-b border-white/10 pb-4">
        <button
          type="button"
          onClick={() => switchTab('annual')}
          className={`rounded-md px-4 py-2.5 text-sm font-semibold transition ${tab === 'annual' ? 'bg-gold/10 text-gold' : 'text-silver hover:bg-white/5'}`}
        >
          Annual Themes ({annualThemes.length})
        </button>
        <button
          type="button"
          onClick={() => switchTab('monthly')}
          className={`rounded-md px-4 py-2.5 text-sm font-semibold transition ${tab === 'monthly' ? 'bg-gold/10 text-gold' : 'text-silver hover:bg-white/5'}`}
        >
          Monthly Themes ({monthlyThemes.length})
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-5 rounded-md border border-red-400/20 bg-red-400/5 p-3 text-sm text-red-300">
          {error}
        </p>
      )}

      {message && (
        <p role="status" className="mt-5 rounded-md border border-emerald-400/20 bg-emerald-400/5 p-3 text-sm text-emerald-300">
          {message}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-heading text-xl font-bold text-warm-white">
            {tab === 'annual' ? 'Annual Themes' : 'Monthly Themes'}
          </h3>
          <p className="mt-1 text-xs text-muted">
            {filteredThemes.length} tema ditampilkan
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filter status tema"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-md border border-white/10 bg-charcoal px-3 py-2.5 text-xs text-silver outline-none focus:border-gold"
          >
            <option value="ALL">Semua Status</option>
            {STATUSES.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={openCreateForm}
            className="rounded-md bg-gold px-4 py-2.5 text-xs font-bold text-charcoal transition hover:bg-gold/90"
          >
            + Tambah Tema
          </button>
        </div>
      </div>

      {isFormOpen && (
        <article className="surface-card mt-6 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-heading text-xl font-bold text-warm-white">
              {editingTheme ? 'Edit Tema' : 'Tambah Tema'}
            </h3>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="text-sm text-muted hover:text-warm-white"
            >
              Tutup
            </button>
          </div>

          {formError && (
            <p role="alert" className="mt-5 rounded-md border border-red-400/20 bg-red-400/5 p-3 text-sm text-red-300">
              {formError}
            </p>
          )}

          <form onSubmit={handleSubmit} className="mt-6 grid gap-5 sm:grid-cols-2">
            {tab === 'annual' ? (
              <Field label="Tahun">
                <input
                  name="year"
                  type="number"
                  min="2000"
                  max="9999"
                  required
                  value={form.year}
                  onChange={updateField}
                  className={inputClass}
                />
              </Field>
            ) : (
              <>
                <Field label="Tema Tahunan">
                  <select
                    name="annual_theme_id"
                    required
                    value={form.annual_theme_id}
                    onChange={updateField}
                    className={selectClass}
                  >
                    <option value="">Pilih tema tahunan</option>
                    {availableAnnualThemes.map((theme) => (
                      <option key={theme.id} value={theme.id}>
                        {theme.year} — {theme.title}
                      </option>
                    ))}
                  </select>
                  {availableAnnualThemes.length === 0 && (
                    <p className="mt-2 text-xs text-orange-300">
                      Belum ada tema tahunan yang dapat dipilih.
                    </p>
                  )}
                </Field>

                <Field label="Bulan">
                  <select
                    name="month"
                    required
                    value={form.month}
                    onChange={updateField}
                    className={selectClass}
                  >
                    {MONTHS.map((month, index) => (
                      <option key={month} value={index + 1}>{month}</option>
                    ))}
                  </select>
                </Field>
              </>
            )}

            <div className="sm:col-span-2">
              <Field label="Judul Tema">
                <input
                  name="title"
                  type="text"
                  maxLength={200}
                  required
                  value={form.title}
                  onChange={updateField}
                  placeholder="Masukkan judul tema"
                  className={inputClass}
                />
              </Field>
            </div>

            <div className="sm:col-span-2">
              <Field label="Deskripsi">
                <textarea
                  name="description"
                  rows={3}
                  value={form.description}
                  onChange={updateField}
                  placeholder="Deskripsi tema (opsional)"
                  className={inputClass}
                />
              </Field>
            </div>

            <div className="sm:col-span-2">
              <Field label="Ayat Alkitab">
                <input
                  name="bible_verse"
                  type="text"
                  maxLength={255}
                  value={form.bible_verse}
                  onChange={updateField}
                  placeholder="Contoh: Roma 5:3-5"
                  className={inputClass}
                />
              </Field>
            </div>

            <Field label="Status">
              <select
                name="status"
                value={form.status}
                onChange={updateField}
                className={selectClass}
              >
                {STATUSES.filter((status) =>
                  status.value !== 'ARCHIVED' || editingTheme?.status === 'ARCHIVED',
                ).map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </Field>

            {form.status === 'SCHEDULED' && (
              <Field label="Tanggal & Waktu Publikasi">
                <input
                  name="scheduled_at"
                  type="datetime-local"
                  required
                  value={form.scheduled_at}
                  onChange={updateField}
                  className={inputClass}
                />
              </Field>
            )}

            {tab === 'monthly' && form.status === 'SCHEDULED' && (
              <p className="sm:col-span-2 text-xs leading-6 text-orange-300">
                Tema bulanan hanya akan dipublikasikan otomatis jika tema tahunannya sudah Published.
              </p>
            )}

            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <button
                type="submit"
                disabled={isSaving || (tab === 'monthly' && availableAnnualThemes.length === 0)}
                className="rounded-md bg-gold px-5 py-3 text-sm font-bold text-charcoal transition hover:bg-gold/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSaving ? 'Menyimpan...' : editingTheme ? 'Simpan Perubahan' : 'Simpan Tema'}
              </button>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="rounded-md border border-white/10 px-5 py-3 text-sm text-silver hover:bg-white/5"
              >
                Batal
              </button>
            </div>
          </form>
        </article>
      )}

      <div className="mt-6">
        {isLoading ? (
          <article className="surface-card p-8 text-center text-sm text-silver">
            Memuat data Themes...
          </article>
        ) : filteredThemes.length === 0 ? (
          <article className="surface-card p-8 text-center">
            <p className="font-semibold text-warm-white">Belum ada tema</p>
            <p className="mt-2 text-sm text-muted">
              Tidak ada tema yang cocok dengan status yang dipilih.
            </p>
          </article>
        ) : (
          <div className="grid gap-4">
            {filteredThemes.map((theme) => {
              const annual = tab === 'monthly'
                ? annualThemes.find((item) => item.id === theme.annual_theme_id)
                : null

              return (
                <article key={theme.id} className="surface-card p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {tab === 'annual' ? (
                          <span className="text-xs font-bold tracking-wider text-gold">
                            TAHUN {theme.year}
                          </span>
                        ) : (
                          <span className="text-xs font-bold tracking-wider text-gold">
                            {MONTHS[(theme.month || 1) - 1]?.toUpperCase()} {annual?.year || ''}
                          </span>
                        )}
                        <StatusLabel status={theme.status} />
                      </div>

                      <h4 className="mt-3 font-heading text-lg font-bold text-warm-white">
                        {theme.title}
                      </h4>

                      {tab === 'monthly' && annual && (
                        <p className="mt-1 text-xs text-muted">
                          Tema tahunan: {annual.title}
                        </p>
                      )}

                      {theme.bible_verse && (
                        <p className="mt-3 text-sm font-medium text-gold">
                          {theme.bible_verse}
                        </p>
                      )}

                      {theme.description && (
                        <p className="mt-3 whitespace-pre-line text-sm leading-6 text-silver">
                          {theme.description}
                        </p>
                      )}

                      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
                        {theme.scheduled_at && (
                          <span>Jadwal: {formatDate(theme.scheduled_at)}</span>
                        )}
                        {theme.published_at && (
                          <span>Dipublikasikan: {formatDate(theme.published_at)}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={theme.status === 'ARCHIVED'}
                        onClick={() => openEditForm(theme)}
                        className="rounded-md border border-white/10 px-3 py-2 text-xs font-semibold text-silver transition hover:border-gold/40 hover:text-gold disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {theme.status === 'ARCHIVED' ? 'Archived' : 'Edit'}
                      </button>

                      <button
                        type="button"
                        disabled={
                          !['DRAFT', 'SCHEDULED'].includes(theme.status) ||
                          deletingThemeId === theme.id
                        }
                        onClick={() => handleDeleteTheme(theme)}
                        className="rounded-md border border-red-400/20 px-3 py-2 text-xs font-semibold text-red-300 transition hover:border-red-400/50 hover:bg-red-400/5 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {deletingThemeId === theme.id
                          ? 'Menghapus...'
                          : 'Delete'}
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

export default AdminThemesPage
