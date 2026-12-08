import { Navigate, Route, Routes, useLocation } from 'react-router'
import { useLayoutEffect } from 'react'
import PublicLayout from './layouts/PublicLayout'
import AdminLoginPage from './pages/admin/AdminLoginPage'
import AdminLayout from './layouts/AdminLayout'
import AdminDashboardPage from './pages/admin/AdminDashboardPage'
import AdminProfilePage from './pages/admin/AdminProfilePage'
import AdminSecurityPage from './pages/admin/AdminSecurityPage'
import AdminThemesPage from './pages/admin/AdminThemesPage'
import AdminDevotionalsPage from './pages/admin/AdminDevotionalsPage'
import AdminSpeakersFlyersPage from './pages/admin/AdminSpeakersFlyersPage'
import AdminServiceSchedulesPage from './pages/admin/AdminServiceSchedulesPage'
import AdminSermonsPage from './pages/admin/AdminSermonsPage'
import AdminGalleryPage from './pages/admin/AdminGalleryPage'
import AdminAnnouncementsPage from './pages/admin/AdminAnnouncementsPage'
import AdminHomepageSettingsPage from './pages/admin/AdminHomepageSettingsPage'
import AdminChurchSettingsPage from './pages/admin/AdminChurchSettingsPage'
import AdminChurchDocumentsPage from './pages/admin/AdminChurchDocumentsPage'
import AdminMediaLibraryPage from './pages/admin/AdminMediaLibraryPage'
import ProtectedAdminRoute from './components/admin/ProtectedAdminRoute'
import { AdminAuthProvider } from './contexts/AdminAuthContext.jsx'
import HomePage from './pages/HomePage'
import AboutPage from './pages/AboutPage'
import ServicesPage from './pages/ServicesPage'
import DevotionalPage from './pages/DevotionalPage'
import DevotionalDetailPage from './pages/DevotionalDetailPage'
import SermonsPage from './pages/SermonsPage'
import SermonDetailPage from './pages/SermonDetailPage'
import GalleryPage from './pages/GalleryPage'
import GalleryDetailPage from './pages/GalleryDetailPage'
import AnnouncementsPage from './pages/AnnouncementsPage'
import AnnouncementDetailPage from './pages/AnnouncementDetailPage'
import ContactPage from './pages/ContactPage'
import DocumentsPage from './pages/DocumentsPage'
import OfferingPage from './pages/OfferingPage'
import PlaceholderPage from './pages/PlaceholderPage'

function ScrollToTop() {
  const { pathname } = useLocation()

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0
  }, [pathname])

  return null
}

function App() {
  return (
    <AdminAuthProvider>
      <ScrollToTop />
      <Routes>
      <Route path="admin/login" element={<AdminLoginPage />} />

      <Route element={<ProtectedAdminRoute />}>
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="profile" element={<AdminProfilePage />} />
          <Route path="security" element={<AdminSecurityPage />} />
          <Route path="themes" element={<AdminThemesPage />} />
          <Route path="devotionals" element={<AdminDevotionalsPage />} />
          <Route path="speaker-flyers" element={<AdminSpeakersFlyersPage />} />
          <Route path="service-schedules" element={<AdminServiceSchedulesPage />} />
          <Route path="sermons" element={<AdminSermonsPage />} />
          <Route path="gallery" element={<AdminGalleryPage />} />
          <Route path="announcements" element={<AdminAnnouncementsPage />} />
          <Route path="homepage-settings" element={<AdminHomepageSettingsPage />} />
          <Route path="church-settings" element={<AdminChurchSettingsPage />} />
          <Route path="church-documents" element={<AdminChurchDocumentsPage />} />
          <Route path="media-library" element={<AdminMediaLibraryPage />} />
        </Route>
      </Route>

      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />

        <Route
          path="about"
          element={<AboutPage />}
        />

        <Route
          path="services"
          element={<ServicesPage />}
        />

        <Route path="devotional" element={<DevotionalPage />} />
        <Route path="devotional/:slug" element={<DevotionalDetailPage />} />

        <Route path="sermons" element={<SermonsPage />} />
        <Route path="sermons/:slug" element={<SermonDetailPage />} />

        <Route path="gallery" element={<GalleryPage />} />
        <Route path="gallery/:slug" element={<GalleryDetailPage />} />

        <Route path="announcements" element={<AnnouncementsPage />} />
        <Route path="announcements/:slug" element={<AnnouncementDetailPage />} />

        <Route path="contact" element={<ContactPage />} />
        <Route path="documents" element={<DocumentsPage />} />
        <Route path="offering" element={<OfferingPage />} />

        <Route
          path="worship"
          element={<Navigate to="/services" replace />}
        />

        <Route
          path="*"
          element={<PlaceholderPage title="404 - Page Not Found" />}
        />
      </Route>
      </Routes>
    </AdminAuthProvider>
  )
}

export default App
