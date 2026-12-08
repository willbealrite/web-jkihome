import { useCallback, useEffect, useState } from 'react'
import {
  createChurchDocument,
  deleteChurchDocument,
  getAdminChurchDocuments,
  updateChurchDocument,
} from '../../services/churchDocumentsService'
import { useAdminAuth } from '../../contexts/useAdminAuth'

const CATEGORIES = [
  {
    value: 'ORGANIZATIONAL_STRUCTURE',
    label: 'Susunan Organisasi Gereja',
    description: 'Dokumen struktur dan susunan organisasi gereja.',
  },
  {
    value: 'CHURCH_LEGALITY',
    label: 'Legalitas Gereja',
    description: 'Dokumen legalitas dan administrasi gereja.',
  },
  {
    value: 'OFFERING_INFORMATION',
    label: 'Informasi Persembahan',
    description: 'Dokumen informasi rekening dan persembahan.',
  },
]

const EMPTY_FORM = {
  id: '',
  title: '',
  description: '',
  status: 'DRAFT',
  scheduled_at: '',
  file: null,
}

const inputClass =
  'mt-1 w-full rounded-lg border border-white/10 bg-dark px-3 py-2.5 text-sm text-warm-white outline-none transition focus:border-gold'

const buttonClass =
  'rounded-lg bg-gold px-4 py-2.5 text-sm font-semibold text-dark transition hover:bg-gold/90 disabled:cursor-not-allowed disabled:opacity-50'

const secondaryButtonClass =
  'rounded-lg border border-white/15 px-4 py-2.5 text-sm text-silver transition hover:bg-white/5 hover:text-warm-white'

function formatDate(value) {
  if (!value) return '-'

  return new Date(value).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

function getErrorMessage(error) {
  return error?.message || 'Terjadi kesalahan. Silakan coba kembali.'
}

export default function AdminChurchDocumentsPage() {
  const { accessToken } = useAdminAuth()

  const [documents, setDocuments] = useState([])
  const [forms, setForms] = useState(() =>
    Object.fromEntries(
      CATEGORIES.map((category) => [category.value, { ...EMPTY_FORM }]),
    ),
  )
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [savingCategory, setSavingCategory] = useState('')
  const [deletingId, setDeletingId] = useState('')
  const [messages, setMessages] = useState({})

  const loadDocuments = useCallback(async (signal) => {
    try {
      setLoadError('')

      const response = await getAdminChurchDocuments({
        token: accessToken,
        signal,
      })

      setDocuments(Array.isArray(response?.data?.data) ? response.data.data : [])
    } catch (error) {
      if (error.name !== 'AbortError') {
        setLoadError(getErrorMessage(error))
      }
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [accessToken])

  useEffect(() => {
    const controller = new AbortController()
    loadDocuments(controller.signal)

    return () => controller.abort()
  }, [loadDocuments])

  function updateForm(category, field, value) {
    setForms((current) => ({
      ...current,
      [category]: {
        ...current[category],
        [field]: value,
      },
    }))

    setMessages((current) => ({
      ...current,
      [category]: '',
    }))
  }

  function resetForm(category) {
    setForms((current) => ({
      ...current,
      [category]: { ...EMPTY_FORM },
    }))

    setMessages((current) => ({
      ...current,
      [category]: '',
    }))
  }

  function editDocument(category, document) {
    setForms((current) => ({
      ...current,
      [category]: {
        id: document.id,
        title: document.title || '',
        description: document.description || '',
        status: document.status || 'DRAFT',
        scheduled_at: document.scheduled_at
          ? new Date(document.scheduled_at).toISOString().slice(0, 16)
          : '',
        file: null,
      },
    }))

    setMessages((current) => ({
      ...current,
      [category]: '',
    }))

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleSave(event, category) {
    event.preventDefault()

    const form = forms[category]

    if (!form.title.trim()) {
      setMessages((current) => ({
        ...current,
        [category]: 'Judul dokumen wajib diisi.',
      }))
      return
    }

    if (!form.id && !form.file) {
      setMessages((current) => ({
        ...current,
        [category]: 'Pilih file dokumen terlebih dahulu.',
      }))
      return
    }

    if (form.status === 'SCHEDULED' && !form.scheduled_at) {
      setMessages((current) => ({
        ...current,
        [category]: 'Tanggal publikasi wajib diisi untuk status terjadwal.',
      }))
      return
    }

    const formData = new FormData()
    formData.append('title', form.title.trim())
    formData.append('document_type', category)
    formData.append('description', form.description)
    formData.append('status', form.status)

    if (form.status === 'SCHEDULED' && form.scheduled_at) {
      formData.append('scheduled_at', new Date(form.scheduled_at).toISOString())
    }

    if (form.file) {
      formData.append('document', form.file)
    }

    setSavingCategory(category)
    setMessages((current) => ({ ...current, [category]: '' }))

    try {
      if (form.id) {
        await updateChurchDocument({
          id: form.id,
          token: accessToken,
          formData,
        })
      } else {
        await createChurchDocument({
          token: accessToken,
          formData,
        })
      }

      resetForm(category)
      await loadDocuments()
      setMessages((current) => ({
        ...current,
        [category]: 'Dokumen berhasil disimpan.',
      }))
    } catch (error) {
      setMessages((current) => ({
        ...current,
        [category]: getErrorMessage(error),
      }))
    } finally {
      setSavingCategory('')
    }
  }

  async function handleDelete(document) {
    const confirmed = window.confirm(
      `Hapus dokumen "${document.title}" secara permanen?`,
    )

    if (!confirmed) return

    setDeletingId(document.id)

    try {
      await deleteChurchDocument({
        id: document.id,
        token: accessToken,
      })

      setDocuments((current) =>
        current.filter((item) => item.id !== document.id),
      )

      const category = document.document_type

      if (forms[category]?.id === document.id) {
        resetForm(category)
      }

      setMessages((current) => ({
        ...current,
        [category]: 'Dokumen berhasil dihapus.',
      }))
    } catch (error) {
      setMessages((current) => ({
        ...current,
        [document.document_type]: getErrorMessage(error),
      }))
    } finally {
      setDeletingId('')
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-warm-white">Church Documents</h1>
        <p className="mt-2 text-sm text-silver">
          Kelola dokumen gereja berdasarkan kategori. Setiap kategori disimpan
          secara independen.
        </p>
      </div>

      {loadError && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {loadError}
          <button
            type="button"
            onClick={() => loadDocuments()}
            className="ml-2 underline"
          >
            Coba lagi
          </button>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-silver">Memuat dokumen...</p>
      ) : (
        <div className="space-y-8">
          {CATEGORIES.map((category) => {
            const categoryDocuments = documents.filter(
              (document) => document.document_type === category.value,
            )

            const form = forms[category.value]
            const isSaving = savingCategory === category.value

            return (
              <section
                key={category.value}
                className="rounded-xl border border-white/10 bg-white/3 p-5 md:p-6"
              >
                <div className="mb-5">
                  <h2 className="text-lg font-semibold text-warm-white">
                    {category.label}
                  </h2>
                  <p className="mt-1 text-sm text-silver">
                    {category.description}
                  </p>
                </div>

                <form
                  onSubmit={(event) => handleSave(event, category.value)}
                  className="space-y-4"
                >
                  <div>
                    <label className="text-sm text-silver">
                      Judul Dokumen
                    </label>
                    <input
                      className={inputClass}
                      type="text"
                      maxLength={200}
                      value={form.title}
                      onChange={(event) =>
                        updateForm(category.value, 'title', event.target.value)
                      }
                      placeholder="Masukkan judul dokumen"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-sm text-silver">
                      Deskripsi
                    </label>
                    <textarea
                      className={inputClass}
                      rows={3}
                      maxLength={5000}
                      value={form.description}
                      onChange={(event) =>
                        updateForm(
                          category.value,
                          'description',
                          event.target.value,
                        )
                      }
                      placeholder="Keterangan atau deskripsi dokumen"
                    />
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="text-sm text-silver">
                        Status Publikasi
                      </label>
                      <select
                        className={inputClass}
                        value={form.status}
                        onChange={(event) =>
                          updateForm(category.value, 'status', event.target.value)
                        }
                      >
                        <option value="DRAFT">Draft</option>
                        <option value="SCHEDULED">Terjadwal</option>
                        <option value="PUBLISHED">Dipublikasikan</option>
                        <option value="ARCHIVED">Diarsipkan</option>
                      </select>
                    </div>

                    {form.status === 'SCHEDULED' && (
                      <div>
                        <label className="text-sm text-silver">
                          Jadwal Publikasi
                        </label>
                        <input
                          className={inputClass}
                          type="datetime-local"
                          value={form.scheduled_at}
                          onChange={(event) =>
                            updateForm(
                              category.value,
                              'scheduled_at',
                              event.target.value,
                            )
                          }
                          required
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="text-sm text-silver">
                      File Dokumen {form.id ? '(Opsional jika tidak diganti)' : ''}
                    </label>
                    <input
                      className={`${inputClass} file:mr-3 file:rounded-md file:border-0 file:bg-gold file:px-3 file:py-2 file:text-xs file:font-semibold file:text-dark`}
                      type="file"
                      accept="application/pdf,image/jpeg,image/png,image/webp"
                      onChange={(event) =>
                        updateForm(
                          category.value,
                          'file',
                          event.target.files?.[0] || null,
                        )
                      }
                      required={!form.id}
                    />
                    <p className="mt-1 text-xs text-silver/70">
                      Format: PDF, JPG, PNG, atau WEBP.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
                    <button
                      type="submit"
                      className={buttonClass}
                      disabled={isSaving}
                    >
                      {isSaving
                        ? 'Menyimpan...'
                        : form.id
                          ? 'Simpan Perubahan'
                          : 'Simpan Dokumen'}
                    </button>

                    {form.id && (
                      <button
                        type="button"
                        className={secondaryButtonClass}
                        onClick={() => resetForm(category.value)}
                        disabled={isSaving}
                      >
                        Batal Edit
                      </button>
                    )}

                    {messages[category.value] && (
                      <p className="text-sm text-silver" role="status">
                        {messages[category.value]}
                      </p>
                    )}
                  </div>
                </form>

                <div className="mt-7 border-t border-white/10 pt-5">
                  <h3 className="mb-4 text-sm font-semibold text-warm-white">
                    Dokumen Tersimpan ({categoryDocuments.length})
                  </h3>

                  {categoryDocuments.length === 0 ? (
                    <p className="text-sm text-silver/70">
                      Belum ada dokumen dalam kategori ini.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {categoryDocuments.map((document) => (
                        <div
                          key={document.id}
                          className="flex flex-col gap-3 rounded-lg border border-white/10 bg-dark/50 p-4 md:flex-row md:items-center md:justify-between"
                        >
                          <div className="min-w-0">
                            <p className="font-medium text-warm-white">
                              {document.title}
                            </p>
                            <p className="mt-1 text-xs text-silver">
                              {document.file_name || 'File dokumen'} ·{' '}
                              {document.status} · Dibuat{' '}
                              {formatDate(document.created_at)}
                            </p>
                            {document.asset_url && (
                              <a
                                href={document.asset_url}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-2 inline-block text-xs text-gold hover:underline"
                              >
                                Lihat dokumen
                              </a>
                            )}
                          </div>

                          <div className="flex shrink-0 gap-2">
                            <button
                              type="button"
                              className={secondaryButtonClass}
                              onClick={() =>
                                editDocument(category.value, document)
                              }
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="rounded-lg border border-red-500/30 px-4 py-2.5 text-sm text-red-300 transition hover:bg-red-500/10 disabled:opacity-50"
                              onClick={() => handleDelete(document)}
                              disabled={deletingId === document.id}
                            >
                              {deletingId === document.id
                                ? 'Menghapus...'
                                : 'Hapus'}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}
