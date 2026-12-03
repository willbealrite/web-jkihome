import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { useAdminAuth } from '../../contexts/useAdminAuth'

function AdminLoginPage() {
  const { login, status, isAuthenticated } = useAdminAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (status === 'loading') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-black px-6">
        <p className="text-sm text-silver">Memeriksa sesi Admin...</p>
      </main>
    )
  }

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      await login({ email: email.trim(), password })
      const destination = location.state?.from?.pathname || '/admin'
      navigate(destination, { replace: true })
    } catch (requestError) {
      setError(requestError.message || 'Login gagal. Silakan coba lagi.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-6 py-16">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(197,164,109,0.16),transparent_55%)]" />

      <section className="relative w-full max-w-md">
        <div className="flex flex-col items-center text-center">
          <img
            src="/images/jki-home-logo.jpg"
            alt="Logo JKI Home Church"
            className="mb-5 h-24 w-24 rounded-full object-cover"
          />
          <h2 className="font-heading text-2xl font-extrabold tracking-wide text-warm-white">
            JKI Home Church
          </h2>
        </div>

        <div className="surface-card mt-10 p-8 sm:p-10">
          <div className="text-center">
            <p className="section-label">ADMINISTRATION</p>
            <h1 className="mt-4 font-heading text-3xl font-bold text-warm-white">
              Admin Sign In
            </h1>
            <p className="mt-3 text-sm leading-7 text-silver">
              Masuk untuk mengelola konten dan pengaturan website JKI Home Church.
            </p>
          </div>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <div>
              <label
                htmlFor="admin-email"
                className="mb-2 block text-sm font-medium text-warm-white"
              >
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                required
                maxLength={255}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-warm-white outline-none transition placeholder:text-muted focus:border-gold"
                placeholder="admin@example.com"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-2 block text-sm font-medium text-warm-white"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                maxLength={72}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-warm-white outline-none transition placeholder:text-muted focus:border-gold"
                placeholder="Masukkan password"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-gold px-5 py-3 text-sm font-semibold text-black transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Memproses...' : 'Sign In'}
            </button>
          </form>
        </div>

        <p className="mt-8 text-center text-xs text-muted">
          © {new Date().getFullYear()} JKI Home Church
        </p>
      </section>
    </main>
  )
}

export default AdminLoginPage
