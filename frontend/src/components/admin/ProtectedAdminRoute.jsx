import { Navigate, Outlet, useLocation } from 'react-router'
import { useAdminAuth } from '../../contexts/useAdminAuth'

function ProtectedAdminRoute() {
  const { status, isAuthenticated } = useAdminAuth()
  const location = useLocation()

  if (status === 'loading') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-black px-6">
        <p className="text-sm tracking-wide text-silver">
          Memeriksa sesi Admin...
        </p>
      </main>
    )
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: location }}
      />
    )
  }

  return <Outlet />
}

export default ProtectedAdminRoute
