import { useAdminAuth } from '../../contexts/useAdminAuth'

function ProfileField({ label, value }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.02] p-4">
      <p className="text-xs font-semibold tracking-wider text-muted">
        {label}
      </p>
      <p className="mt-2 break-all text-sm font-medium text-warm-white">
        {value || '-'}
      </p>
    </div>
  )
}

function AdminProfilePage() {
  const { admin } = useAdminAuth()

  return (
    <section>
      <p className="section-label">ACCOUNT</p>

      <h2 className="mt-4 font-heading text-3xl font-bold text-warm-white">
        Profile
      </h2>

      <p className="mt-3 max-w-2xl text-sm leading-7 text-silver">
        Informasi akun administrator JKI Home Church.
      </p>

      <article className="surface-card mt-8 max-w-3xl p-5 sm:p-7">
        <div className="flex items-center gap-4 border-b border-white/10 pb-6">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gold/10 font-heading text-xl font-bold text-gold">
            {admin?.name?.trim()?.charAt(0)?.toUpperCase() || 'A'}
          </div>

          <div className="min-w-0">
            <h3 className="truncate font-heading text-xl font-bold text-warm-white">
              {admin?.name || 'Administrator'}
            </h3>
            <p className="mt-1 text-sm text-silver">
              Admin Account
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <ProfileField label="NAMA" value={admin?.name} />
          <ProfileField label="EMAIL" value={admin?.email} />
          <div className="sm:col-span-2">
            <ProfileField label="ADMIN ID" value={admin?.id} />
          </div>
        </div>

        <p className="mt-6 text-xs leading-6 text-muted">
          Informasi profil ditampilkan dari data autentikasi administrator.
          Pengubahan nama dan email belum tersedia pada API saat ini.
        </p>
      </article>
    </section>
  )
}

export default AdminProfilePage
