import { useCallback, useEffect, useState } from 'react'
import {
  getAdminChurchSettings,
  updateChurchSettings,
} from '../../services/churchSettingsService'
import { useAdminAuth } from '../../contexts/useAdminAuth'
import { apiRequest } from '../../services/api'
import { ENDPOINTS } from '../../services/endpoints'

const INPUT = 'w-full rounded-md border border-white/10 bg-black/20 px-4 py-3 text-sm text-warm-white outline-none focus:border-gold [color-scheme:dark]'
const PRIMARY = 'rounded-md bg-gold px-5 py-3 text-sm font-bold text-charcoal hover:bg-gold/90 disabled:opacity-50'
const SECONDARY = 'rounded-md border border-white/15 px-4 py-2.5 text-sm font-semibold text-silver hover:border-gold/50 hover:text-warm-white'

const EMPTY_FORM = {
  churchName: '',
  shortDescription: '',
  history: '',
  vision: '',
  mission: '',
  coreValues: [],
  ministries: [],
  address: '',
  phone: '',
  whatsapp: '',
  email: '',
  googleMapsUrl: '',
  socialMedia: {
    instagram: '',
    facebook: '',
    youtube: '',
    tiktok: '',
    twitter: '',
  },
  affiliationName: '',
  affiliationLogoMediaId: '',
  affiliationDescription: '',
  affiliationWebsite: '',
}

const SOCIAL_FIELDS = [
  ['instagram', 'Instagram'],
  ['facebook', 'Facebook'],
  ['youtube', 'YouTube'],
  ['tiktok', 'TikTok'],
  ['twitter', 'Twitter / X'],
]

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

function Section({ title, description, children, onSave, saving }) {
  return (
    <section className="space-y-5 rounded-xl border border-white/10 bg-white/3 p-5 sm:p-6">
      <div>
        <h2 className="font-heading text-xl font-bold text-warm-white">{title}</h2>
        <p className="mt-1 text-sm text-silver">{description}</p>
      </div>
      {children}
      <div className="flex justify-end border-t border-white/10 pt-4">
        <button type="button" onClick={onSave} disabled={saving} className={PRIMARY}>
          {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
        </button>
      </div>
    </section>
  )
}

function mapSettingsToForm(settings) {
  return {
    ...EMPTY_FORM,
    ...settings,
    coreValues: Array.isArray(settings.coreValues) ? settings.coreValues : [],
    ministries: Array.isArray(settings.ministries) ? settings.ministries : [],
    socialMedia: {
      ...EMPTY_FORM.socialMedia,
      ...(settings.socialMedia || {}),
    },
    affiliationName: settings.affiliation?.name || '',
    affiliationLogoMediaId: settings.affiliation?.logoMediaId || '',
    affiliationDescription: settings.affiliation?.description || '',
    affiliationWebsite: settings.affiliation?.website || '',
  }
}

export default function AdminChurchSettingsPage() {
  const { accessToken } = useAdminAuth()
  const [form, setForm] = useState(EMPTY_FORM)
  const [media, setMedia] = useState([])
  const [serviceSchedules, setServiceSchedules] = useState([])
  const [scheduleForm, setScheduleForm] = useState({ title: '', schedule_info: '' })
  const [editingSchedule, setEditingSchedule] = useState(null)
  const [scheduleFormOpen, setScheduleFormOpen] = useState(false)
  const [savingSchedule, setSavingSchedule] = useState(false)
  const [busyScheduleId, setBusyScheduleId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [savingSection, setSavingSection] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [updatedAt, setUpdatedAt] = useState(null)

  const loadData = useCallback(async (signal) => {
    setLoading(true)
    setError('')

    try {
      const [settings, mediaResponse, schedulesResponse] = await Promise.all([
        getAdminChurchSettings({ token: accessToken, signal }),
        (() => {
          const params = new URLSearchParams({
            page: '1',
            limit: '100',
            status: 'ACTIVE',
            resource_type: 'IMAGE',
            sort_by: 'created_at',
            order: 'desc',
          })
          return apiRequest(`${ENDPOINTS.media.admin}?${params}`, {
            token: accessToken,
            signal,
          })
        })(),
        apiRequest(ENDPOINTS.serviceSchedules.admin, {
          token: accessToken,
          signal,
        }),
      ])

      if (!settings || typeof settings !== 'object') {
        throw new Error('Format Church Settings dari server tidak valid.')
      }

      if (!Array.isArray(mediaResponse?.data?.items)) {
        throw new Error('Format Media Library tidak valid.')
      }

      if (!Array.isArray(schedulesResponse?.data)) {
        throw new Error('Format daftar Jadwal Ibadah dari server tidak valid.')
      }

      setForm(mapSettingsToForm(settings))
      setMedia(mediaResponse.data.items)
      setServiceSchedules(schedulesResponse.data)
      setUpdatedAt(settings.updatedAt || null)
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Gagal memuat Church Settings.')
      }
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [accessToken])

  useEffect(() => {
    const controller = new AbortController()

    Promise.resolve().then(() => {
      if (!controller.signal.aborted) loadData(controller.signal)
    })

    return () => controller.abort()
  }, [loadData])

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function updateSocial(field, value) {
    setForm((current) => ({
      ...current,
      socialMedia: { ...current.socialMedia, [field]: value },
    }))
  }

  function updateArrayItem(field, index, key, value) {
    setForm((current) => ({
      ...current,
      [field]: current[field].map((item, itemIndex) =>
        itemIndex === index ? { ...item, [key]: value } : item,
      ),
    }))
  }

  function addArrayItem(field) {
    const item = field === 'coreValues'
      ? { title: '', description: '' }
      : { name: '', description: '' }

    setForm((current) => ({
      ...current,
      [field]: [...current[field], item],
    }))
  }

  function removeArrayItem(field, index) {
    setForm((current) => ({
      ...current,
      [field]: current[field].filter((_, itemIndex) => itemIndex !== index),
    }))
  }

  function openScheduleForm(item = null) {
    setEditingSchedule(item)
    setScheduleForm({
      title: item?.title || '',
      schedule_info: item?.schedule_info || '',
    })
    setScheduleFormOpen(true)
    setError('')
    setMessage('')
  }

  async function handleScheduleSubmit(event) {
    event.preventDefault()
    if (!scheduleForm.title.trim() || !scheduleForm.schedule_info.trim()) {
      setError('Nama dan informasi jadwal ibadah wajib diisi.')
      return
    }

    setSavingSchedule(true)
    setError('')
    setMessage('')

    try {
      const isEditing = Boolean(editingSchedule)

      await apiRequest(
        isEditing
          ? `${ENDPOINTS.serviceSchedules.admin}/${editingSchedule.id}`
          : ENDPOINTS.serviceSchedules.admin,
        {
          method: isEditing ? 'PATCH' : 'POST',
          token: accessToken,
          body: {
            title: scheduleForm.title.trim(),
            schedule_info: scheduleForm.schedule_info.trim(),
          },
        },
      )

      const response = await apiRequest(ENDPOINTS.serviceSchedules.admin, {
        token: accessToken,
      })

      setServiceSchedules(response.data)
      setScheduleFormOpen(false)
      setEditingSchedule(null)
      setScheduleForm({ title: '', schedule_info: '' })
      setMessage(isEditing
        ? 'Jadwal ibadah berhasil diperbarui.'
        : 'Jadwal ibadah berhasil ditambahkan.')
    } catch (err) {
      setError(err.message || 'Gagal menyimpan jadwal ibadah.')
    } finally {
      setSavingSchedule(false)
    }
  }

  async function toggleScheduleActive(item) {
    setBusyScheduleId(item.id)
    setError('')
    setMessage('')

    try {
      await apiRequest(`${ENDPOINTS.serviceSchedules.admin}/${item.id}`, {
        method: 'PATCH',
        token: accessToken,
        body: { is_active: !item.is_active },
      })

      const response = await apiRequest(ENDPOINTS.serviceSchedules.admin, {
        token: accessToken,
      })

      setServiceSchedules(response.data)
      setMessage(item.is_active
        ? 'Jadwal ibadah berhasil dinonaktifkan.'
        : 'Jadwal ibadah berhasil diaktifkan.')
    } catch (err) {
      setError(err.message || 'Gagal mengubah status jadwal.')
    } finally {
      setBusyScheduleId(null)
    }
  }

  async function deleteSchedule(item) {
    const confirmed = window.confirm(
      `Hapus jadwal "${item.title}"? Tindakan ini tidak dapat dibatalkan.`,
    )
    if (!confirmed) return

    setBusyScheduleId(item.id)
    setError('')
    setMessage('')

    try {
      await apiRequest(`${ENDPOINTS.serviceSchedules.admin}/${item.id}`, {
        method: 'DELETE',
        token: accessToken,
      })

      const response = await apiRequest(ENDPOINTS.serviceSchedules.admin, {
        token: accessToken,
      })

      setServiceSchedules(response.data)
      setMessage('Jadwal ibadah berhasil dihapus.')
    } catch (err) {
      setError(err.message || 'Gagal menghapus jadwal ibadah.')
    } finally {
      setBusyScheduleId(null)
    }
  }

  async function handleSave(section) {
    const socialMedia = Object.fromEntries(
      Object.entries(form.socialMedia).filter(([, value]) => (value ?? '').trim()),
    )

    const payloads = {
      identity: {
        churchName: (form.churchName ?? '').trim(),
        shortDescription: (form.shortDescription ?? '').trim() || null,
      },
      profile: {
        history: (form.history ?? '').trim() || null,
        vision: (form.vision ?? '').trim() || null,
        mission: (form.mission ?? '').trim() || null,
      },
      coreValues: { coreValues: form.coreValues },
      ministries: { ministries: form.ministries },
      contact: {
        address: (form.address ?? '').trim() || null,
        phone: (form.phone ?? '').trim() || null,
        whatsapp: (form.whatsapp ?? '').trim() || null,
        email: (form.email ?? '').trim() || null,
        googleMapsUrl: (form.googleMapsUrl ?? '').trim() || null,
      },
      socialMedia: { socialMedia },
      affiliation: {
        affiliationName: (form.affiliationName ?? '').trim() || null,
        affiliationLogoMediaId: form.affiliationLogoMediaId || null,
        affiliationDescription: (form.affiliationDescription ?? '').trim() || null,
        affiliationWebsite: (form.affiliationWebsite ?? '').trim() || null,
      },
    }

    setSavingSection(section)
    setError('')
    setMessage('')

    try {
      const settings = await updateChurchSettings(payloads[section], { token: accessToken })
      setUpdatedAt(settings?.updatedAt || new Date().toISOString())
      setMessage('Perubahan kategori berhasil disimpan.')
    } catch (err) {
      setError(err.message || 'Gagal menyimpan perubahan kategori.')
    } finally {
      setSavingSection('')
    }
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-gold">WEBSITE MANAGEMENT</p>
          <h1 className="mt-2 font-heading text-3xl font-bold text-warm-white">Church Settings</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-silver">
            Kelola identitas, profil, informasi kontak, pelayanan, dan afiliasi gereja.
          </p>
          {updatedAt && (
            <p className="mt-2 text-xs text-muted">
              Terakhir diperbarui: {new Intl.DateTimeFormat('id-ID', {
                dateStyle: 'medium',
                timeStyle: 'short',
              }).format(new Date(updatedAt))}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => loadData()}
          disabled={loading || Boolean(savingSection)}
          className={SECONDARY}
        >
          {loading ? 'Memuat...' : 'Muat Ulang'}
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

      {loading ? (
        <div className="rounded-xl border border-white/10 p-12 text-center text-sm text-silver">
          Memuat Church Settings...
        </div>
      ) : (
        <div className="space-y-6">
          <Section title="Identitas Gereja" description="Informasi dasar dan identitas resmi gereja." onSave={() => handleSave('identity')} saving={savingSection === 'identity'}>
            <Field label="Nama Gereja" htmlFor="church-name">
              <input id="church-name" value={form.churchName} maxLength={200} onChange={(e) => updateField('churchName', e.target.value)} className={INPUT} />
            </Field>
            <Field label="Deskripsi Singkat" htmlFor="church-description">
              <textarea id="church-description" rows={3} value={form.shortDescription ?? ''} onChange={(e) => updateField('shortDescription', e.target.value)} className={INPUT} />
            </Field>
          </Section>

          <Section title="Profil Gereja" description="Sejarah, visi, dan misi JKI Home Church." onSave={() => handleSave('profile')} saving={savingSection === 'profile'}>
            {[
              ['history', 'Sejarah Gereja'],
              ['vision', 'Visi'],
              ['mission', 'Misi'],
            ].map(([field, label]) => (
              <Field key={field} label={label} htmlFor={`church-${field}`}>
                <textarea id={`church-${field}`} rows={4} value={form[field] ?? ''} onChange={(e) => updateField(field, e.target.value)} className={INPUT} />
              </Field>
            ))}
          </Section>

          <Section title="Core Values" description="Nilai-nilai inti yang menjadi dasar kehidupan gereja." onSave={() => handleSave('coreValues')} saving={savingSection === 'coreValues'}>
            {form.coreValues.map((item, index) => (
              <div key={index} className="grid gap-3 rounded-lg border border-white/10 p-4 sm:grid-cols-2">
                <Field label={`Judul Nilai ${index + 1}`} htmlFor={`core-title-${index}`}>
                  <input id={`core-title-${index}`} value={item.title || ''} onChange={(e) => updateArrayItem('coreValues', index, 'title', e.target.value)} className={INPUT} />
                </Field>
                <Field label="Deskripsi" htmlFor={`core-description-${index}`}>
                  <input id={`core-description-${index}`} value={item.description || ''} onChange={(e) => updateArrayItem('coreValues', index, 'description', e.target.value)} className={INPUT} />
                </Field>
                <div className="sm:col-span-2">
                  <button type="button" onClick={() => removeArrayItem('coreValues', index)} className={SECONDARY}>Hapus Nilai</button>
                </div>
              </div>
            ))}
            <button type="button" onClick={() => addArrayItem('coreValues')} className={SECONDARY}>+ Tambah Core Value</button>
          </Section>

          <Section title="Ministries" description="Daftar bidang pelayanan gereja." onSave={() => handleSave('ministries')} saving={savingSection === 'ministries'}>
            {form.ministries.map((item, index) => (
              <div key={index} className="grid gap-3 rounded-lg border border-white/10 p-4 sm:grid-cols-2">
                <Field label={`Nama Pelayanan ${index + 1}`} htmlFor={`ministry-name-${index}`}>
                  <input id={`ministry-name-${index}`} value={item.name || ''} onChange={(e) => updateArrayItem('ministries', index, 'name', e.target.value)} className={INPUT} />
                </Field>
                <Field label="Deskripsi" htmlFor={`ministry-description-${index}`}>
                  <input id={`ministry-description-${index}`} value={item.description || ''} onChange={(e) => updateArrayItem('ministries', index, 'description', e.target.value)} className={INPUT} />
                </Field>
                <div className="sm:col-span-2">
                  <button type="button" onClick={() => removeArrayItem('ministries', index)} className={SECONDARY}>Hapus Pelayanan</button>
                </div>
              </div>
            ))}
            <button type="button" onClick={() => addArrayItem('ministries')} className={SECONDARY}>+ Tambah Pelayanan</button>
          </Section>

          <section className="space-y-5 rounded-xl border border-white/10 bg-white/2 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-white">Jadwal Ibadah</h2>
                <p className="mt-1 text-sm text-silver">
                  Kelola jadwal ibadah yang ditampilkan pada halaman Services.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openScheduleForm()}
                className={PRIMARY}
              >
                + Tambah Jadwal
              </button>
            </div>

            {scheduleFormOpen && (
              <form onSubmit={handleScheduleSubmit} className="space-y-4 rounded-lg border border-white/10 p-4">
                <h3 className="font-semibold text-white">
                  {editingSchedule ? 'Edit Jadwal Ibadah' : 'Tambah Jadwal Ibadah'}
                </h3>

                <Field label="Nama Ibadah" htmlFor="schedule-title">
                  <input
                    id="schedule-title"
                    value={scheduleForm.title}
                    onChange={(e) => setScheduleForm((prev) => ({ ...prev, title: e.target.value }))}
                    className={INPUT}
                    placeholder="Contoh: Ibadah Minggu"
                    maxLength={200}
                    required
                  />
                </Field>

                <Field label="Informasi Jadwal" htmlFor="schedule-info">
                  <textarea
                    id="schedule-info"
                    rows={2}
                    value={scheduleForm.schedule_info}
                    onChange={(e) => setScheduleForm((prev) => ({ ...prev, schedule_info: e.target.value }))}
                    className={INPUT}
                    placeholder="Contoh: Setiap Minggu, pukul 09.00 WIB"
                    required
                  />
                </Field>

                <div className="flex flex-wrap gap-2">
                  <button type="submit" disabled={savingSchedule} className={PRIMARY}>
                    {savingSchedule ? 'Menyimpan...' : editingSchedule ? 'Simpan Perubahan' : 'Tambah Jadwal'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setScheduleFormOpen(false)
                      setEditingSchedule(null)
                      setScheduleForm({ title: '', schedule_info: '' })
                    }}
                    className={SECONDARY}
                  >
                    Batal
                  </button>
                </div>
              </form>
            )}

            {serviceSchedules.length === 0 ? (
              <p className="rounded-lg border border-dashed border-white/15 p-5 text-sm text-silver">
                Belum ada jadwal ibadah. Klik Tambah Jadwal untuk membuat jadwal baru.
              </p>
            ) : (
              <div className="space-y-3">
                {serviceSchedules.map((item) => (
                  <div key={item.id} className="flex flex-col gap-4 rounded-lg border border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-white">{item.title}</h3>
                        <span className={`rounded-full px-2 py-1 text-xs ${item.is_active ? 'bg-green-500/10 text-green-400' : 'bg-white/10 text-silver'}`}>
                          {item.is_active ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-silver">{item.schedule_info}</p>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => openScheduleForm(item)}
                        className={SECONDARY}
                        disabled={busyScheduleId === item.id}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleScheduleActive(item)}
                        className={SECONDARY}
                        disabled={busyScheduleId === item.id}
                      >
                        {busyScheduleId === item.id ? 'Memproses...' : item.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSchedule(item)}
                        className={SECONDARY}
                        disabled={busyScheduleId === item.id}
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <Section title="Kontak & Lokasi" description="Informasi yang digunakan pengunjung untuk menghubungi dan menemukan gereja." onSave={() => handleSave('contact')} saving={savingSection === 'contact'}>
            <Field label="Alamat Gereja" htmlFor="church-address">
              <textarea id="church-address" rows={3} value={form.address ?? ''} onChange={(e) => updateField('address', e.target.value)} className={INPUT} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Nomor Telepon" htmlFor="church-phone">
                <input id="church-phone" value={form.phone} maxLength={30} onChange={(e) => updateField('phone', e.target.value)} className={INPUT} />
              </Field>
              <Field label="WhatsApp" htmlFor="church-whatsapp">
                <input id="church-whatsapp" value={form.whatsapp} maxLength={30} onChange={(e) => updateField('whatsapp', e.target.value)} className={INPUT} />
              </Field>
              <Field label="Email" htmlFor="church-email">
                <input id="church-email" type="email" value={form.email} onChange={(e) => updateField('email', e.target.value)} className={INPUT} />
              </Field>
              <Field label="Google Maps URL" htmlFor="church-maps">
                <input id="church-maps" type="url" value={form.googleMapsUrl} onChange={(e) => updateField('googleMapsUrl', e.target.value)} className={INPUT} />
              </Field>
            </div>
          </Section>

          <Section title="Social Media" description="Tautan akun resmi media sosial gereja." onSave={() => handleSave('socialMedia')} saving={savingSection === 'socialMedia'}>
            <div className="grid gap-5 sm:grid-cols-2">
              {SOCIAL_FIELDS.map(([field, label]) => (
                <Field key={field} label={label} htmlFor={`social-${field}`}>
                  <input id={`social-${field}`} type="url" value={form.socialMedia[field] || ''} onChange={(e) => updateSocial(field, e.target.value)} className={INPUT} placeholder="https://" />
                </Field>
              ))}
            </div>
          </Section>

          <Section title="Afiliasi Gereja" description="Informasi organisasi atau sinode tempat gereja berafiliasi." onSave={() => handleSave('affiliation')} saving={savingSection === 'affiliation'}>
            <Field label="Nama Afiliasi" htmlFor="affiliation-name">
              <input id="affiliation-name" value={form.affiliationName} maxLength={200} onChange={(e) => updateField('affiliationName', e.target.value)} className={INPUT} />
            </Field>
            <Field label="Logo Afiliasi dari Media Library" htmlFor="affiliation-logo">
              <select id="affiliation-logo" value={form.affiliationLogoMediaId} onChange={(e) => updateField('affiliationLogoMediaId', e.target.value)} className={INPUT}>
                <option value="">Tanpa logo</option>
                {media.map((item) => (
                  <option key={item.id} value={item.id}>{item.file_name}</option>
                ))}
              </select>
            </Field>
            <Field label="Deskripsi Afiliasi" htmlFor="affiliation-description">
              <textarea id="affiliation-description" rows={4} value={form.affiliationDescription ?? ''} onChange={(e) => updateField('affiliationDescription', e.target.value)} className={INPUT} />
            </Field>
            <Field label="Website Afiliasi" htmlFor="affiliation-website">
              <input id="affiliation-website" type="url" value={form.affiliationWebsite} onChange={(e) => updateField('affiliationWebsite', e.target.value)} className={INPUT} placeholder="https://" />
            </Field>
          </Section>

          <div className="flex justify-end border-t border-white/10 pt-6">
            <button type="button" onClick={() => loadData()} disabled={Boolean(savingSection)} className={SECONDARY}>
              Batalkan Perubahan
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
