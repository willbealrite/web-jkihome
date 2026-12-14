import { Outlet } from 'react-router'
import Navbar from '../components/public/Navbar'
import Footer from '../components/public/Footer'
import AnnualThemeBar from '../components/public/AnnualThemeBar'

function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-black pb-14 text-warm-white">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <AnnualThemeBar />
    </div>
  )
}

export default PublicLayout
