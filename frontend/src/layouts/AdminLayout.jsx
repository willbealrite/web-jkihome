import { Outlet } from 'react-router'
import AdminSidebar from '../components/admin/AdminSidebar'
import AdminHeader from '../components/admin/AdminHeader'

function AdminLayout() {
  return (
    <div className="min-h-screen bg-black text-warm-white lg:flex">
      <AdminSidebar />

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <AdminHeader />

        <main className="flex-1 px-6 py-8 sm:px-9">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
