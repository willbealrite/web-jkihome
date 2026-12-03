import { useCallback, useEffect, useState } from 'react'
import { apiRequest } from '../../services/api'
import { ENDPOINTS } from '../../services/endpoints'
import { useAdminAuth } from '../../contexts/useAdminAuth'

const EMPTY_FORM = {
  title: '',
  schedule_info: '',
}

const inputClass = 'w-full rounded-md border border-white/10 bg-black/20 px-4 py-3 text-sm text-warm-white outline-none transition focus:border-gold'
const buttonClass = 'rounded-md bg-gold px-4 py-2.5 text-sm font-bold text-charcoal transition hover:bg-gold/90 disabled:cursor-not-allowed disabled:opacity-50'
const secondaryButtonClass = 'rounded-md border border-white/15 px-3 py-2 text-xs font-semibold text-silver transition hover:border-gold/50 hover:text-warm-white disabled:cursor-not-allowed disabled:opacity-40'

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

function AdminServiceSchedulesPage() {
  const { accessToken } = useAdminAuth()

  const [items, setItems] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingItem, setEditingItem] = useState(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [busyId, setBusyId] = useState(null)
  const [isReordering, setIsReordering] = useState(false)

  const loadItems = useCallback(async (signal) => {
    setIsLoading(true)
    setError('')

    try {
      const response = await apiRequest(ENDPOINTS.serviceSchedules.admin, {
        token: accessToken,
        signal,
      })

      if (!Array.isArray(response?.data)) {
        throw new Error('Format daftar Service Schedules dari server tidak valid.')
      }

      setItems(response.data)
    } catch (requestError) {
      if (requestError.name !== 'AbortError') {
        setError(requestError.message || 'Gagal memuat jadwal ibadah.')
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

  function openCreateForm() {
    setEditingItem(null)
    setForm(EMPTY_FORM)
    setError('')
    setMessage('')
    setIsFormOpen(true)
  }

  function openEditForm(item) {
    setEditingItem(item)
    setForm({
      title: item.title || '',
      schedule_info: item.schedule_info || '',
    })
    setError('')
    setMessage('')
    setIsFormOpen(true)
  }

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setMessage('')

    if (!form.title.trim() || !form.schedule_info.trim()) {
      setError('Judul dan informasi jadwal wajib diisi.')
      return
    }

    setIsSaving(true)

    try {
      if (editingItem) {
        await apiRequest(`${ENDPOINTS.serviceSchedules.admin}/${editingItem.id}`, {
          method: 'PATCH',
          token: accessToken,
          body: {
            title: form.title.trim(),
            schedule_info: form.schedule_info.trim(),
          },
        })
        setMessage('Jadwal ibadah berhasil diperbarui.')
      } else {
        await apiRequest(ENDPOINTS.serviceSchedules.admin, {
          method: 'POST',
          token: accessToken,
          body: {
            title: form.title.trim(),
            schedule_info: form.schedule_info.trim(),
          },
        })
        setMessage('Jadwal ibadah berhasil ditambahkan.')
      }

      setIsFormOpen(false)
      setEditingItem(null)
      setForm(EMPTY_FORM)
      await loadItems()
    } catch (requestError) {
      setError(requestError.message || 'Gagal menyimpan jadwal ibadah.')
    } finally {
      setIsSaving(false)
    }
  }

  async function toggleActive(item) {
    setBusyId(item.id)
    setError('')
    setMessage('')

    try {
      await apiRequest(`${ENDPOINTS.serviceSchedules.admin}/${item.id}`, {
        method: 'PATCH',
        token: accessToken,
        body: { is_active: !item.is_active },
      })

      setMessage(item.is_active
        ? 'Jadwal berhasil dinonaktifkan.'
        : 'Jadwal berhasil diaktifkan.')
      await loadItems()
    } catch (requestError) {
      setError(requestError.message || 'Gagal mengubah status jadwal.')
    } finally {
      setBusyId(null)
    }
  }

  async function deleteItem(item) {
    const confirmed = window.confirm(
      `Hapus jadwal "${item.title}"? Tindakan ini tidak dapat dibatalkan.`,
    )
    if (!confirmed) return

    setBusyId(item.id)
    setError('')
    setMessage('')

    try {
      await apiRequest(`${ENDPOINTS.serviceSchedules.admin}/${item.id}`, {
        method: 'DELETE',
        token: accessToken,
      })

      setMessage('Jadwal ibadah berhasil dihapus.')
      await loadItems()
    } catch (requestError) {
      setError(requestError.message || 'Gagal menghapus jadwal ibadah.')
    } finally {
      setBusyId(null)
    }
  }

  async function moveItem(index, direction) {
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= items.length) return

    const reordered = [...items]
    ;[reordered[index], reordered[targetIndex]] = [
      reordered[targetIndex],
      reordered[index],
    ]

    const payload = reordered.map((item, displayOrder) => ({
      id: item.id,
      display_order: displayOrder,
    }))

    setIsReordering(true)
    setError('')
    setMessage('')

    try {
      const response = await apiRequest(ENDPOINTS.serviceSchedules.reorder, {
        method: 'PATCH',
        token: accessToken,
        body: { items: payload },
      })

      if (!Array.isArray(response?.data)) {
        throw new Error('Respons pengaturan urutan dari server tidak valid.')
      }

      setItems(response.data)
      setMessage('Urutan jadwal berhasil diperbarui.')
    } catch (requestError) {
      setError(requestError.message || 'Gagal mengubah urutan jadwal.')
    } finally {
      setIsReordering(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-gold">CONTENT MANAGEMENT</p>
          <h1 className="mt-2 font-heading text-3xl font-bold text-warm-white">
            Service Schedules
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-silver">
            Kelola informasi jadwal ibadah JKI Home Church. Atur urutan tampil,
            ubah informasi, dan aktifkan atau nonaktifkan jadwal.
          </p>
        </div>

        <button type="button" onClick={openCreateForm} className={buttonClass}>
          + Tambah Jadwal
        </button>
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

      {isFormOpen && (
        <section className="rounded-lg border border-gold/20 bg-white/[0.03] p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-heading text-lg font-bold text-warm-white">
              {editingItem ? 'Edit Jadwal Ibadah' : 'Tambah Jadwal Ibadah'}
            </h2>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="text-sm text-silver hover:text-warm-white"
            >
              Tutup
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <Field label="Nama jadwal" htmlFor="schedule-title">
              <input
                id="schedule-title"
                name="title"
                value={form.title}
                onChange={updateField}
                maxLength={200}
                required
                placeholder="Contoh: Ibadah Minggu"
                className={inputClass}
              />
            </Field>

            <Field label="Informasi jadwal" htmlFor="schedule-info">
              <textarea
                id="schedule-info"
                name="schedule_info"
                value={form.schedule_info}
                onChange={updateField}
                required
                rows={3}
                placeholder="Contoh: Setiap Minggu, pukul 09.00 WIB"
                className={inputClass}
              />
            </Field>

            <div className="flex flex-wrap gap-2">
              <button type="submit" disabled={isSaving} className={buttonClass}>
                {isSaving ? 'Menyimpan...' : editingItem ? 'Simpan Perubahan' : 'Simpan Jadwal'}
              </button>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                disabled={isSaving}
                className={secondaryButtonClass}
              >
                Batal
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-heading text-xl font-bold text-warm-white">
              Daftar Jadwal Ibadah
            </h2>
            <p className="mt-1 text-sm text-silver">
              {items.length} jadwal terdaftar. Gunakan tombol panah untuk mengatur urutan.
            </p>
          </div>

          <button
            type="button"
            onClick={() => loadItems()}
            disabled={isLoading}
            className={secondaryButtonClass}
          >
            {isLoading ? 'Memuat...' : 'Refresh Daftar'}
          </button>
        </div>

        {isLoading ? (
          <div className="rounded-lg border border-white/10 p-8 text-center text-sm text-silver">
            Memuat jadwal ibadah...
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-lg border border-dashed border-white/15 p-10 text-center">
            <p className="font-semibold text-warm-white">Belum ada jadwal ibadah</p>
            <p className="mt-2 text-sm text-silver">
              Tambahkan jadwal ibadah melalui tombol Tambah Jadwal.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item, index) => (
              <article
                key={item.id}
                className="flex flex-col gap-4 rounded-lg border border-white/10 bg-white/[0.03] p-5 md:flex-row md:items-center"
              >
                <div className="flex shrink-0 items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-md bg-white/5 text-sm font-bold text-gold">
                    {index + 1}
                  </span>
                  <div className="flex flex-col gap-1">
                    <button
                      type="button"
                      title="Pindah ke atas"
                      aria-label={`Pindahkan ${item.title} ke atas`}
                      disabled={index === 0 || isReordering}
                      onClick={() => moveItem(index, -1)}
                      className={secondaryButtonClass}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      title="Pindah ke bawah"
                      aria-label={`Pindahkan ${item.title} ke bawah`}
                      disabled={index === items.length - 1 || isReordering}
                      onClick={() => moveItem(index, 1)}
                      className={secondaryButtonClass}
                    >
                      ↓
                    </button>
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-semibold text-warm-white">{item.title}</h3>
                    <StatusLabel active={item.is_active} />
                  </div>
                  <p className="mt-2 whitespace-pre-line text-sm leading-6 text-silver">
                    {item.schedule_info}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 md:justify-end">
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => openEditForm(item)}
                    className={secondaryButtonClass}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => toggleActive(item)}
                    className={secondaryButtonClass}
                  >
                    {busyId === item.id
                      ? 'Memproses...'
                      : item.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => deleteItem(item)}
                    className="rounded-md border border-red-400/20 px-3 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-400/10 disabled:opacity-50"
                  >
                    Hapus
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

export default AdminServiceSchedulesPage
