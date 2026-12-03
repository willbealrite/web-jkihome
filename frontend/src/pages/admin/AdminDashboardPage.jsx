import { useCallback, useEffect, useState } from 'react'
import { apiRequest } from '../../services/api'
import { ENDPOINTS } from '../../services/endpoints'
import { useAdminAuth } from '../../contexts/useAdminAuth'

const numberFormatter = new Intl.NumberFormat('id-ID')

const contentLabels = {
  DEVOTIONAL: 'Renungan Harian',
  SERVICE_SCHEDULE: 'Jadwal Ibadah',
  SERMON: 'Khotbah',
  GALLERY_ALBUM: 'Album Galeri',
  ANNOUNCEMENT: 'Pengumuman',
}

const statusItems = [
  { key: 'draft', label: 'Draft' },
  { key: 'scheduled', label: 'Scheduled' },
  { key: 'published', label: 'Published' },
  { key: 'archived', label: 'Archived' },
]

function formatDate(value) {
  if (!value) return '-'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '-'

  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

function SummaryCard({ label, total, detail }) {
  return (
    <article className="surface-card p-5">
      <p className="text-sm text-silver">{label}</p>
      <p className="mt-3 font-heading text-3xl font-bold text-warm-white">
        {numberFormatter.format(total ?? 0)}
      </p>
      {detail && <p className="mt-2 text-xs text-muted">{detail}</p>}
    </article>
  )
}

function StatusBreakdown({ title, data, includeArchived = true }) {
  const items = includeArchived
    ? statusItems
    : statusItems.filter((item) => item.key !== 'archived')

  return (
    <article className="surface-card p-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold text-warm-white">{title}</h3>
        <span className="text-lg font-bold text-gold">
          {numberFormatter.format(data?.total ?? 0)}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        {items.map((item) => (
          <div key={item.key} className="rounded-lg bg-white/3 px-3 py-3">
            <p className="text-xs text-muted">{item.label}</p>
            <p className="mt-1 text-lg font-semibold text-warm-white">
              {numberFormatter.format(data?.[item.key] ?? 0)}
            </p>
          </div>
        ))}
      </div>
    </article>
  )
}

function SpeakersBreakdown({ data }) {
  const items = [
    { key: 'active', label: 'Active' },
    { key: 'archived', label: 'Archived' },
  ]

  return (
    <article className="surface-card p-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold text-warm-white">Speakers</h3>
        <span className="text-lg font-bold text-gold">
          {numberFormatter.format(data?.total ?? 0)}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        {items.map((item) => (
          <div key={item.key} className="rounded-lg bg-white/3 px-3 py-3">
            <p className="text-xs text-muted">{item.label}</p>
            <p className="mt-1 text-lg font-semibold text-warm-white">
              {numberFormatter.format(data?.[item.key] ?? 0)}
            </p>
          </div>
        ))}
      </div>
    </article>
  )
}

function AdminDashboardPage() {
  const { accessToken } = useAdminAuth()
  const [dashboard, setDashboard] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const loadDashboard = useCallback(async (signal) => {
    setIsLoading(true)
    setError('')

    try {
      const response = await apiRequest(ENDPOINTS.dashboard.admin, {
        token: accessToken,
        signal,
      })

      if (!response?.data?.overview) {
        throw new Error('Format data Dashboard dari server tidak valid.')
      }

      setDashboard(response.data)
    } catch (requestError) {
      if (requestError.name !== 'AbortError') {
        setError(requestError.message || 'Gagal memuat Dashboard.')
      }
    } finally {
      if (!signal.aborted) {
        setIsLoading(false)
      }
    }
  }, [accessToken])

  useEffect(() => {
    const controller = new AbortController()

    Promise.resolve().then(() => {
      if (!controller.signal.aborted) {
        loadDashboard(controller.signal)
      }
    })

    return () => controller.abort()
  }, [loadDashboard, reloadKey])

  const overview = dashboard?.overview

  const summaryCards = overview
    ? [
        {
          label: 'Annual Themes',
          total: overview.annualThemes?.total,
          detail: 'Tema tahunan',
        },
        {
          label: 'Monthly Themes',
          total: overview.monthlyThemes?.total,
          detail: 'Tema bulanan',
        },
        {
          label: 'Devotionals',
          total: overview.devotionals?.total,
          detail: 'Renungan harian',
        },
        {
          label: 'Speakers',
          total: overview.speakers?.total,
          detail: `${numberFormatter.format(overview.speakers?.active ?? 0)} aktif`,
        },
        {
          label: 'Service Schedules',
          total: overview.serviceSchedules?.total,
          detail: 'Jadwal ibadah',
        },
        {
          label: 'Sermons',
          total: overview.sermons?.total,
          detail: 'Khotbah',
        },
        {
          label: 'Gallery Albums',
          total: overview.galleryAlbums?.total,
          detail: 'Album galeri',
        },
        {
          label: 'Announcements',
          total: overview.announcements?.total,
          detail: 'Pengumuman',
        },
      ]
    : []

  const statusGroups = overview
    ? [
        { title: 'Devotionals', data: overview.devotionals },
        { title: 'Service Schedules', data: overview.serviceSchedules },
        { title: 'Sermons', data: overview.sermons },
        { title: 'Gallery Albums', data: overview.galleryAlbums },
        { title: 'Announcements', data: overview.announcements },
      ]
    : []

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="section-label">OVERVIEW</p>
          <h2 className="mt-4 font-heading text-3xl font-bold text-warm-white">
            Dashboard
          </h2>
          <p className="mt-3 text-sm leading-7 text-silver">
            Ringkasan aktivitas dan pengelolaan konten JKI Home Church.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setReloadKey((value) => value + 1)}
          disabled={isLoading}
          className="rounded-lg border border-white/10 px-4 py-2.5 text-sm font-medium text-silver transition hover:border-gold/50 hover:text-gold disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? 'Memuat...' : '↻ Refresh Data'}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-400/20 bg-red-400/10 p-4"
        >
          <p className="text-sm text-red-300">{error}</p>
          <button
            type="button"
            onClick={() => setReloadKey((value) => value + 1)}
            className="text-sm font-semibold text-red-200 hover:text-white"
          >
            Coba lagi
          </button>
        </div>
      )}

      {isLoading && !dashboard && (
        <div className="surface-card mt-7 p-8 text-center">
          <p className="text-sm text-silver">Memuat data Dashboard...</p>
        </div>
      )}

      {dashboard && (
        <>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {summaryCards.map((card) => (
              <SummaryCard key={card.label} {...card} />
            ))}
          </div>

          <div className="mt-10">
            <div className="mb-5">
              <p className="section-label">CONTENT OVERVIEW</p>
              <h3 className="mt-2 font-heading text-xl font-bold text-warm-white">
                Content Status
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {statusGroups.map((group) => (
                <StatusBreakdown
                  key={group.title}
                  title={group.title}
                  data={group.data}
                />
              ))}

              <SpeakersBreakdown data={overview.speakers} />
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 2xl:grid-cols-2">
            <article className="surface-card p-5 sm:p-6">
              <p className="section-label">SCHEDULED CONTENT</p>
              <h3 className="mt-2 font-heading text-xl font-bold text-warm-white">
                Upcoming Content
              </h3>

              {dashboard.upcomingContent?.length > 0 ? (
                <div className="mt-5 divide-y divide-white/10">
                  {dashboard.upcomingContent.map((item) => (
                    <div
                      key={`${item.content_type}-${item.id}`}
                      className="flex flex-wrap items-start justify-between gap-3 py-4 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-warm-white">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          {contentLabels[item.content_type] || item.content_type}
                        </p>
                      </div>
                      <p className="shrink-0 text-xs text-gold">
                        {formatDate(item.scheduled_at)}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-5 text-sm text-muted">
                  Belum ada konten terjadwal.
                </p>
              )}
            </article>

            <article className="surface-card p-5 sm:p-6">
              <p className="section-label">ADMIN ACTIVITY</p>
              <h3 className="mt-2 font-heading text-xl font-bold text-warm-white">
                Recent Activities
              </h3>

              {dashboard.recentActivities?.length > 0 ? (
                <div className="mt-5 divide-y divide-white/10">
                  {dashboard.recentActivities.map((activity) => (
                    <div
                      key={activity.id}
                      className="py-4 first:pt-0 last:pb-0"
                    >
                      <p className="text-sm font-medium text-warm-white">
                        {activity.description || activity.action}
                      </p>
                      <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-muted">
                        <span>
                          {activity.admin_name || 'Admin'} · {activity.module || activity.entity_type || '-'}
                        </span>
                        <span>{formatDate(activity.created_at)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-5 text-sm text-muted">
                  Belum ada aktivitas Admin.
                </p>
              )}
            </article>
          </div>
        </>
      )}
    </section>
  )
}

export default AdminDashboardPage
