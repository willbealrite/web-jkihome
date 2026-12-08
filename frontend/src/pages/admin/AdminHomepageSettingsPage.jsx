import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../../services/api'
import { ENDPOINTS } from '../../services/endpoints'
import { useAdminAuth } from '../../contexts/useAdminAuth'

const SECTIONS = [
  ['hero', 'Hero Section', 'Bagian utama halaman depan'],
  ['annualTheme', 'Annual Theme', 'Tema tahunan gereja'],
  ['serviceSchedule', 'Service Schedule', 'Jadwal ibadah dan kegiatan'],
  ['dailyDevotional', 'Daily Devotional', 'Renungan harian'],
  ['featuredSermon', 'Featured Sermon', 'Khotbah pilihan'],
  ['gallery', 'Gallery', 'Galeri foto gereja'],
  ['announcements', 'Announcements', 'Berita dan pengumuman'],
  ['aboutChurch', 'About Church', 'Tentang gereja'],
  ['contactLocation', 'Contact & Location', 'Informasi kontak dan lokasi'],
]

const DEFAULT_VISIBILITY = Object.fromEntries(SECTIONS.map(([key]) => [key, true]))
const INPUT = 'w-full rounded-md border border-white/10 bg-black/20 px-4 py-3 text-sm text-warm-white outline-none focus:border-gold [color-scheme:dark]'
const PRIMARY = 'rounded-md bg-gold px-5 py-3 text-sm font-bold text-charcoal hover:bg-gold/90 disabled:opacity-50'
const SECONDARY = 'rounded-md border border-white/15 px-4 py-2.5 text-sm font-semibold text-silver hover:border-gold/50 hover:text-warm-white'

function Field({ label, htmlFor, children }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-2 block text-xs font-semibold text-silver">{label}</label>
      {children}
    </div>
  )
}

export default function AdminHomepageSettingsPage() {
  const { accessToken } = useAdminAuth()
  const [visibility, setVisibility] = useState(DEFAULT_VISIBILITY)
  const [hero, setHero] = useState({
    title: '', description: '', backgroundImageMediaId: '',
    cta: { text: '', url: '' },
  })
  const [featuredId, setFeaturedId] = useState('')
  const [media, setMedia] = useState([])
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [updatedAt, setUpdatedAt] = useState(null)

  const loadData = useCallback(async (signal) => {
    try {
      const params = new URLSearchParams({
        page: '1',
        limit: '100',
        status: 'ACTIVE',
        resource_type: 'IMAGE',
        sort_by: 'created_at',
        order: 'desc',
      })

      const [settingsRes, mediaRes, announcementsRes] = await Promise.all([
        apiRequest(ENDPOINTS.homepageSettings.admin, { token: accessToken, signal }),
        apiRequest(`${ENDPOINTS.media.admin}?${params}`, { token: accessToken, signal }),
        apiRequest(ENDPOINTS.announcements.admin, { token: accessToken, signal }),
      ])

      setError('')

      const settings = settingsRes?.data
      if (!settings || typeof settings !== 'object') throw new Error('Format Homepage Settings tidak valid.')
      if (!Array.isArray(mediaRes?.data?.items)) throw new Error('Format Media Library tidak valid.')
      if (!Array.isArray(announcementsRes?.data)) throw new Error('Format Announcement tidak valid.')

      setVisibility({ ...DEFAULT_VISIBILITY, ...(settings.sectionVisibility || {}) })
      setHero({
        title: settings.hero?.title || '',
        description: settings.hero?.description || '',
        backgroundImageMediaId: settings.hero?.backgroundImageMediaId || '',
        cta: {
          text: settings.hero?.cta?.text || '',
          url: settings.hero?.cta?.url || '',
        },
      })
      setFeaturedId(settings.featuredAnnouncementId || '')
      setMedia(mediaRes.data.items)
      setAnnouncements(announcementsRes.data.filter(
        (item) => item.status === 'PUBLISHED' && item.published_at,
      ))
      setUpdatedAt(settings.updatedAt || null)
    } catch (err) {
      if (err.name !== 'AbortError') setError(err.message || 'Gagal memuat Homepage Settings.')
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [accessToken])

  useEffect(() => {
    const controller = new AbortController()
    const timeoutId = window.setTimeout(() => {
      loadData(controller.signal)
    }, 0)

    return () => {
      window.clearTimeout(timeoutId)
      controller.abort()
    }
  }, [loadData])

  const selectedMedia = useMemo(
    () => media.find((item) => item.id === hero.backgroundImageMediaId),
    [media, hero.backgroundImageMediaId],
  )

  function updateHero(field, value) {
    setHero((current) => ({ ...current, [field]: value }))
  }

  function updateCta(field, value) {
    setHero((current) => ({
      ...current,
      cta: { ...current.cta, [field]: value },
    }))
  }

  async function saveSection(payload, successMessage) {
    setSaving(true)
    setError('')
    setMessage('')

    try {
      const response = await apiRequest(ENDPOINTS.homepageSettings.admin, {
        method: 'PATCH',
        token: accessToken,
        body: payload,
      })

      setUpdatedAt(response?.data?.updatedAt || new Date().toISOString())
      setMessage(successMessage)
    } catch (err) {
      setError(err.message || 'Gagal menyimpan Homepage Settings.')
    } finally {
      setSaving(false)
    }
  }

  function handleSaveHero() {
    return saveSection(
      {
        hero: {
          title: hero.title.trim(),
          description: hero.description.trim(),
          backgroundImageMediaId: hero.backgroundImageMediaId || null,
          cta: {
            text: hero.cta.text.trim(),
            url: hero.cta.url.trim(),
          },
        },
      },
      'Hero Section berhasil disimpan.'
    )
  }

  function handleSaveFeaturedAnnouncement() {
    return saveSection(
      { featuredAnnouncementId: featuredId || null },
      'Featured Announcement berhasil disimpan.'
    )
  }

  function handleSaveVisibility() {
    return saveSection(
      { sectionVisibility: visibility },
      'Section Visibility berhasil disimpan.'
    )
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-gold">WEBSITE MANAGEMENT</p>
          <h1 className="mt-2 font-heading text-3xl font-bold text-warm-white">Homepage Settings</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-silver">
            Atur Hero, pengumuman pilihan, dan section yang ditampilkan pada halaman utama.
          </p>
          {updatedAt && (
            <p className="mt-2 text-xs text-muted">
              Terakhir diperbarui: {new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(updatedAt))}
            </p>
          )}
        </div>
        <button type="button" onClick={() => loadData()} disabled={loading || saving} className={SECONDARY}>
          {loading ? 'Memuat...' : 'Muat Ulang'}
        </button>
      </header>

      {error && <div role="alert" className="whitespace-pre-line rounded-md border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300">{error}</div>}
      {message && <div role="status" className="rounded-md border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-300">{message}</div>}

      {loading ? (
        <div className="rounded-xl border border-white/10 p-12 text-center text-sm text-silver">Memuat Homepage Settings...</div>
      ) : (
        <div className="space-y-6">
          <section className="space-y-5 rounded-xl border border-white/10 bg-white/3 p-5 sm:p-6">
            <div>
              <h2 className="font-heading text-xl font-bold text-warm-white">Hero Section</h2>
              <p className="mt-1 text-sm text-silver">Konten utama yang pertama kali dilihat pengunjung.</p>
            </div>

            <Field label="Hero Title" htmlFor="hero-title">
              <input id="hero-title" value={hero.title} maxLength={200} onChange={(e) => updateHero('title', e.target.value)} className={INPUT} />
            </Field>

            <Field label="Hero Description" htmlFor="hero-description">
              <textarea id="hero-description" rows={4} value={hero.description} onChange={(e) => updateHero('description', e.target.value)} className={INPUT} />
            </Field>

            <Field label="Background Image dari Media Library" htmlFor="hero-image">
              <select id="hero-image" value={hero.backgroundImageMediaId} onChange={(e) => updateHero('backgroundImageMediaId', e.target.value)} className={INPUT}>
                <option value="">Tanpa gambar</option>
                {media.map((item) => <option key={item.id} value={item.id}>{item.file_name}</option>)}
              </select>
              {selectedMedia && (
                <div className="mt-3 flex items-center gap-3 rounded-md border border-white/10 bg-black/20 p-3">
                  <img src={selectedMedia.asset_url} alt={selectedMedia.alt_text || selectedMedia.file_name} className="h-24 w-40 rounded object-cover" />
                  <p className="truncate text-xs font-semibold text-warm-white">{selectedMedia.file_name}</p>
                </div>
              )}
              {hero.backgroundImageMediaId && !selectedMedia && (
                <p className="mt-2 text-xs text-orange-300">Gambar tersimpan tidak ditemukan dalam daftar media aktif.</p>
              )}
              <p className="mt-2 text-xs text-muted">Hanya gambar aktif dari Media Library yang dapat dipilih.</p>
            </Field>

            <div className="grid gap-5 border-t border-white/10 pt-5 sm:grid-cols-2">
              <Field label="CTA Text" htmlFor="hero-cta-text">
                <input id="hero-cta-text" maxLength={100} value={hero.cta.text} onChange={(e) => updateCta('text', e.target.value)} className={INPUT} />
              </Field>
              <Field label="CTA URL" htmlFor="hero-cta-url">
                <input id="hero-cta-url" maxLength={2048} value={hero.cta.url} onChange={(e) => updateCta('url', e.target.value)} className={INPUT} placeholder="/about" />
              </Field>
            </div>
            <div className="flex justify-end border-t border-white/10 pt-5">
              <button type="button" onClick={handleSaveHero} disabled={saving} className={PRIMARY}>
                {saving ? 'Menyimpan...' : 'Simpan Hero Section'}
              </button>
            </div>
          </section>

          <section className="space-y-5 rounded-xl border border-white/10 bg-white/3 p-5 sm:p-6">
            <div>
              <h2 className="font-heading text-xl font-bold text-warm-white">Featured Announcement</h2>
              <p className="mt-1 text-sm text-silver">Pilih announcement yang sudah diterbitkan.</p>
            </div>
            <Field label="Announcement Pilihan" htmlFor="featured-announcement">
              <select id="featured-announcement" value={featuredId} onChange={(e) => setFeaturedId(e.target.value)} className={INPUT}>
                <option value="">Tidak ada announcement pilihan</option>
                {announcements.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
              </select>
              {!announcements.length && <p className="mt-2 text-xs text-muted">Belum ada Announcement berstatus Published.</p>}
            </Field>
            <div className="flex justify-end border-t border-white/10 pt-5">
              <button type="button" onClick={handleSaveFeaturedAnnouncement} disabled={saving} className={PRIMARY}>
                {saving ? 'Menyimpan...' : 'Simpan Featured Announcement'}
              </button>
            </div>
          </section>

          <section className="space-y-5 rounded-xl border border-white/10 bg-white/3 p-5 sm:p-6">
            <div>
              <h2 className="font-heading text-xl font-bold text-warm-white">Section Visibility</h2>
              <p className="mt-1 text-sm text-silver">Tentukan bagian yang ditampilkan pada homepage.</p>
            </div>
            <div className="divide-y divide-white/10">
              {SECTIONS.map(([key, label, description]) => (
                <label key={key} className="flex cursor-pointer items-center justify-between gap-4 py-4">
                  <span>
                    <span className="block text-sm font-semibold text-warm-white">{label}</span>
                    <span className="mt-1 block text-xs text-silver">{description}</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={Boolean(visibility[key])}
                    onChange={() => setVisibility((current) => ({ ...current, [key]: !current[key] }))}
                    className="h-5 w-5 shrink-0 cursor-pointer accent-[#c5a15a]"
                    aria-label={`Tampilkan ${label}`}
                  />
                </label>
              ))}
            </div>
            <div className="flex justify-end border-t border-white/10 pt-5">
              <button type="button" onClick={handleSaveVisibility} disabled={saving} className={PRIMARY}>
                {saving ? 'Menyimpan...' : 'Simpan Section Visibility'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
