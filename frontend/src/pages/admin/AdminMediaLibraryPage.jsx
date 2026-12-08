import { useAdminAuth } from '../../contexts/useAdminAuth'
import GalleryPhotosManager from '../../components/admin/GalleryPhotosManager'

export default function AdminMediaLibraryPage() {
  const { accessToken } = useAdminAuth()

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold tracking-[0.2em] text-gold">
          WEBSITE MANAGEMENT
        </p>
        <h1 className="mt-2 font-heading text-3xl font-bold text-warm-white">
          Media Library
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-silver">
          Kelola seluruh aset media gereja, unggah file baru, cari informasi
          file, dan pantau penggunaannya di Gallery.
        </p>
      </div>

      <GalleryPhotosManager accessToken={accessToken} />
    </div>
  )
}
