import { Outlet } from 'react-router'
import Navbar from '../components/public/Navbar'
import Footer from '../components/public/Footer'

function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-black text-warm-white">
      <Navbar />

      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />
    </div>
  )
}

export default PublicLayout
