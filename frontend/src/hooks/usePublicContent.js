import { useEffect, useState } from 'react'
import {
  getChurchSettings,
  getHomepageSettings,
  getCurrentTheme,
  getServiceSchedules,
  getSpeakerFlyers,
  getDevotionals,
  getSermons,
  getAnnouncements,
  getGalleryAlbums,
} from '../services/publicContentService'

export function usePublicContent() {
  const [churchSettings, setChurchSettings] = useState(null)
  const [homepageSettings, setHomepageSettings] = useState(null)
  const [currentTheme, setCurrentTheme] = useState(null)
  const [serviceSchedules, setServiceSchedules] = useState([])
  const [speakerFlyers, setSpeakerFlyers] = useState([])
  const [devotionals, setDevotionals] = useState([])
  const [sermons, setSermons] = useState([])
  const [announcements, setAnnouncements] = useState([])
  const [galleryAlbums, setGalleryAlbums] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [devotionalError, setDevotionalError] = useState(null)
  const [sermonError, setSermonError] = useState(null)
  const [announcementError, setAnnouncementError] = useState(null)
  const [galleryError, setGalleryError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadContent() {
      try {
        setLoading(true)
        setError(null)
        setDevotionalError(null)
        setSermonError(null)
        setAnnouncementError(null)
        setGalleryError(null)

        const results = await Promise.allSettled([
          getChurchSettings(),
          getHomepageSettings(),
          getCurrentTheme(),
          getServiceSchedules(),
          getSpeakerFlyers({ signal: controller.signal }),
          getDevotionals({ signal: controller.signal }),
          getSermons({ signal: controller.signal }),
          getAnnouncements({ signal: controller.signal }),
          getGalleryAlbums({ signal: controller.signal }),
        ])

        if (controller.signal.aborted) return

        const [
          churchResult,
          homepageResult,
          themeResult,
          schedulesResult,
          flyersResult,
          devotionalsResult,
          sermonsResult,
          announcementsResult,
          galleryResult,
        ] = results

        if (churchResult.status === 'fulfilled') {
          setChurchSettings(churchResult.value)
        }

        if (homepageResult.status === 'fulfilled') {
          setHomepageSettings(homepageResult.value)
        }

        if (themeResult.status === 'fulfilled') {
          setCurrentTheme(themeResult.value)
        }

        if (schedulesResult.status === 'fulfilled') {
          setServiceSchedules(schedulesResult.value)
        }

        if (flyersResult.status === 'fulfilled') {
          setSpeakerFlyers(flyersResult.value)
        }

        if (devotionalsResult.status === 'fulfilled') {
          setDevotionals(devotionalsResult.value)
        } else {
          setDevotionalError(devotionalsResult.reason)
        }

        if (sermonsResult.status === 'fulfilled') {
          setSermons(sermonsResult.value)
        } else {
          setSermonError(sermonsResult.reason)
        }

        if (announcementsResult.status === 'fulfilled') {
          setAnnouncements(announcementsResult.value)
        } else {
          setAnnouncementError(announcementsResult.reason)
        }

        if (galleryResult.status === 'fulfilled') {
          setGalleryAlbums(galleryResult.value)
        } else {
          setGalleryError(galleryResult.reason)
        }

        const failedResult = results.find(
          (result) => result.status === 'rejected',
        )

        if (failedResult) {
          setError(failedResult.reason)
        }
      } catch (err) {
        if (controller.signal.aborted || err.name === 'AbortError') return
        setError(err)
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadContent()

    return () => controller.abort()
  }, [])

  return {
    churchSettings,
    homepageSettings,
    currentTheme,
    serviceSchedules,
    speakerFlyers,
    devotionals,
    sermons,
    loading,
    error,
    devotionalError,
    sermonError,
    announcements,
    announcementError,
    galleryAlbums,
    galleryError,
  }
}
