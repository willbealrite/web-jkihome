import { Navigate, Route, Routes } from 'react-router'
import PublicLayout from './layouts/PublicLayout'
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

function App() {
  return (
    <Routes>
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
  )
}

export default App
