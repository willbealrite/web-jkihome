function AdminHeader() {
  return (
    <header className="flex min-h-20 items-center justify-between border-b border-white/10 bg-black px-6 sm:px-9">
      <div>
        <p className="text-xs font-semibold tracking-widest text-gold">
          JKI HOME CHURCH
        </p>
        <h1 className="mt-1 font-heading text-lg font-bold text-warm-white">
          Administration
        </h1>
      </div>

      <span className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-silver">
        Admin Panel
      </span>
    </header>
  )
}

export default AdminHeader
