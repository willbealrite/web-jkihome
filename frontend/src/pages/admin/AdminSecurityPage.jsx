import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { apiRequest } from '../../services/api'
import { ENDPOINTS } from '../../services/endpoints'
import { useAdminAuth } from '../../contexts/useAdminAuth'

function formatDate(value) {
  if (!value) return '-'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'

  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function getBrowserLabel(userAgent) {
  if (!userAgent) return 'Informasi browser tidak tersedia'
  if (/edg\//i.test(userAgent)) return 'Microsoft Edge'
  if (/opr\//i.test(userAgent)) return 'Opera'
  if (/chrome\//i.test(userAgent)) return 'Google Chrome'
  if (/firefox\//i.test(userAgent)) return 'Mozilla Firefox'
  if (/safari\//i.test(userAgent)) return 'Safari'
  return userAgent
}

function SessionCard({ session, onRevoke, isRevoking }) {
  return (
    <article className="rounded-lg border border-white/10 bg-white/[0.02] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="font-semibold text-warm-white">
            {getBrowserLabel(session.user_agent)}
          </h4>

          {session.is_current && (
            <span className="rounded-full bg-gold/10 px-2.5 py-1 text-[10px] font-bold text-gold">
              SESSION SAAT INI
            </span>
          )}
        </div>

        <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
          session.is_active
            ? 'bg-emerald-400/10 text-emerald-300'
            : 'bg-white/10 text-silver'
        }`}>
          {session.is_active ? 'ACTIVE' : 'INACTIVE'}
        </span>
      </div>

      <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <p className="text-xs text-muted">IP Address</p>
          <p className="mt-1 text-silver">{session.ip_address || '-'}</p>
        </div>
        <div>
          <p className="text-xs text-muted">Login sejak</p>
          <p className="mt-1 text-silver">{formatDate(session.created_at)}</p>
        </div>
        <div>
          <p className="text-xs text-muted">Aktivitas terakhir</p>
          <p className="mt-1 text-silver">{formatDate(session.last_used_at)}</p>
        </div>
        <div>
          <p className="text-xs text-muted">Session berakhir</p>
          <p className="mt-1 text-silver">{formatDate(session.expires_at)}</p>
        </div>
      </div>

      {!session.is_current && session.is_active && (
        <div className="mt-5 border-t border-white/10 pt-4">
          <button
            type="button"
            disabled={isRevoking}
            onClick={() => onRevoke(session)}
            className="rounded-md border border-red-400/30 px-3 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-400/10 disabled:opacity-50"
          >
            {isRevoking ? 'Memproses...' : 'Cabut Sesi'}
          </button>
        </div>
      )}
    </article>
  )
}

function AdminSecurityPage() {
  const { accessToken, logout } = useAdminAuth()
  const navigate = useNavigate()

  const [sessions, setSessions] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [sessionError, setSessionError] = useState('')
  const [sessionMessage, setSessionMessage] = useState('')
  const [revokingId, setRevokingId] = useState(null)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [isChangingPassword, setIsChangingPassword] = useState(false)

  const loadSessions = useCallback(async (signal) => {
    setIsLoading(true)
    setSessionError('')

    try {
      const response = await apiRequest(ENDPOINTS.auth.sessions, {
        token: accessToken,
        signal,
      })

      if (!Array.isArray(response?.data?.sessions)) {
        throw new Error('Format data session dari server tidak valid.')
      }

      setSessions(response.data.sessions)
    } catch (error) {
      if (error.name !== 'AbortError') {
        setSessionError(error.message || 'Gagal mengambil daftar sesi.')
      }
    } finally {
      if (!signal.aborted) setIsLoading(false)
    }
  }, [accessToken])

  useEffect(() => {
    const controller = new AbortController()

    Promise.resolve().then(() => {
      if (!controller.signal.aborted) {
        loadSessions(controller.signal)
      }
    })

    return () => controller.abort()
  }, [loadSessions])

  async function handleRevoke(session) {
    const confirmed = window.confirm(
      'Cabut sesi login ini? Perangkat tersebut harus login kembali.',
    )

    if (!confirmed) return

    setRevokingId(session.id)
    setSessionError('')
    setSessionMessage('')

    try {
      await apiRequest(
        `${ENDPOINTS.auth.sessions}/${encodeURIComponent(session.id)}`,
        {
          method: 'DELETE',
          token: accessToken,
        },
      )

      setSessionMessage('Sesi berhasil dicabut.')
      const controller = new AbortController()
      await loadSessions(controller.signal)
    } catch (error) {
      setSessionError(error.message || 'Gagal mencabut sesi.')
    } finally {
      setRevokingId(null)
    }
  }

  async function handleChangePassword(event) {
    event.preventDefault()
    setPasswordError('')
    setPasswordMessage('')

    if ([...newPassword].length < 12) {
      setPasswordError('Password baru minimal 12 karakter.')
      return
    }

    if (new TextEncoder().encode(currentPassword).length > 72 ||
        new TextEncoder().encode(newPassword).length > 72) {
      setPasswordError('Password tidak boleh melebihi 72 byte UTF-8.')
      return
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('Konfirmasi password baru tidak cocok.')
      return
    }

    setIsChangingPassword(true)

    try {
      await apiRequest(ENDPOINTS.auth.changePassword, {
        method: 'POST',
        token: accessToken,
        body: {
          currentPassword,
          newPassword,
          confirmPassword,
        },
      })

      setPasswordMessage('Password berhasil diubah. Mengarahkan ke login...')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')

      try {
        await logout()
      } catch {
        // Backend sudah mencabut seluruh sesi. Bersihkan autentikasi lokal.
      }

      navigate('/admin/login', { replace: true })
    } catch (error) {
      setPasswordError(error.message || 'Gagal mengubah password.')
    } finally {
      setIsChangingPassword(false)
    }
  }

  return (
    <section>
      <p className="section-label">ACCOUNT SECURITY</p>

      <h2 className="mt-4 font-heading text-3xl font-bold text-warm-white">
        Security & Sessions
      </h2>

      <p className="mt-3 max-w-2xl text-sm leading-7 text-silver">
        Kelola sesi login administrator dan keamanan password akun JKI Home Church.
      </p>

      <article className="surface-card mt-8 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-heading text-xl font-bold text-warm-white">
              Login Sessions
            </h3>
            <p className="mt-2 text-xs leading-5 text-muted">
              Maksimal 50 sesi terakhir. Sesi saat ini tidak dapat dicabut dari daftar ini.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              const controller = new AbortController()
              loadSessions(controller.signal)
            }}
            disabled={isLoading}
            className="rounded-md border border-white/10 px-3 py-2 text-xs font-semibold text-silver transition hover:bg-white/5 disabled:opacity-50"
          >
            {isLoading ? 'Memuat...' : 'Refresh'}
          </button>
        </div>

        {sessionError && (
          <p role="alert" className="mt-5 rounded-md border border-red-400/20 bg-red-400/5 p-3 text-sm text-red-300">
            {sessionError}
          </p>
        )}

        {sessionMessage && (
          <p role="status" className="mt-5 rounded-md border border-emerald-400/20 bg-emerald-400/5 p-3 text-sm text-emerald-300">
            {sessionMessage}
          </p>
        )}

        {isLoading ? (
          <p className="py-8 text-sm text-silver">Memuat daftar sesi...</p>
        ) : sessions.length === 0 ? (
          <p className="py-8 text-sm text-silver">Belum ada data sesi login.</p>
        ) : (
          <div className="mt-6 space-y-4">
            {sessions.map((session) => (
              <SessionCard
                key={session.id}
                session={session}
                onRevoke={handleRevoke}
                isRevoking={revokingId === session.id}
              />
            ))}
          </div>
        )}
      </article>

      <article className="surface-card mt-8 max-w-3xl p-5 sm:p-6">
        <h3 className="font-heading text-xl font-bold text-warm-white">
          Change Password
        </h3>
        <p className="mt-2 text-xs leading-6 text-muted">
          Gunakan password baru minimal 12 karakter. Setelah berhasil, seluruh sesi login akan dicabut dan kamu harus login kembali.
        </p>

        {passwordError && (
          <p role="alert" className="mt-5 rounded-md border border-red-400/20 bg-red-400/5 p-3 text-sm text-red-300">
            {passwordError}
          </p>
        )}

        {passwordMessage && (
          <p role="status" className="mt-5 rounded-md border border-emerald-400/20 bg-emerald-400/5 p-3 text-sm text-emerald-300">
            {passwordMessage}
          </p>
        )}

        <form onSubmit={handleChangePassword} className="mt-6 space-y-5">
          <div>
            <label htmlFor="currentPassword" className="mb-2 block text-xs font-semibold text-silver">
              Password Saat Ini
            </label>
            <input
              id="currentPassword"
              type="password"
              autoComplete="current-password"
              required
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              className="w-full rounded-md border border-white/10 bg-black/20 px-4 py-3 text-sm text-warm-white outline-none transition focus:border-gold"
            />
          </div>

          <div>
            <label htmlFor="newPassword" className="mb-2 block text-xs font-semibold text-silver">
              Password Baru
            </label>
            <input
              id="newPassword"
              type="password"
              autoComplete="new-password"
              minLength={12}
              maxLength={72}
              required
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              className="w-full rounded-md border border-white/10 bg-black/20 px-4 py-3 text-sm text-warm-white outline-none transition focus:border-gold"
            />
            <p className="mt-2 text-xs text-muted">Minimal 12 karakter, maksimal 72 byte UTF-8.</p>
          </div>

          <div>
            <label htmlFor="confirmPassword" className="mb-2 block text-xs font-semibold text-silver">
              Konfirmasi Password Baru
            </label>
            <input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="w-full rounded-md border border-white/10 bg-black/20 px-4 py-3 text-sm text-warm-white outline-none transition focus:border-gold"
            />
          </div>

          <button
            type="submit"
            disabled={isChangingPassword}
            className="rounded-md bg-gold px-5 py-3 text-sm font-bold text-charcoal transition hover:bg-gold/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isChangingPassword ? 'Mengubah Password...' : 'Update Password'}
          </button>
        </form>
      </article>
    </section>
  )
}

export default AdminSecurityPage
