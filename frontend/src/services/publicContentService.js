import { apiRequest } from './api'
import { ENDPOINTS } from './endpoints'

export async function getChurchSettings() {
  const response = await apiRequest(ENDPOINTS.churchSettings.public)

  return response?.data ?? null
}

export async function getHomepageSettings() {
  const response = await apiRequest(ENDPOINTS.homepageSettings.public)

  return response?.data ?? null
}

export async function getCurrentTheme() {
  const response = await apiRequest(ENDPOINTS.themes.current)

  return response?.data ?? null
}

export async function getServiceSchedules() {
  const response = await apiRequest(ENDPOINTS.serviceSchedules.public)

  return Array.isArray(response?.data) ? response.data : []
}

export async function getSpeakerFlyers({ signal } = {}) {
  const response = await apiRequest(ENDPOINTS.speakerFlyers.public, {
    signal,
  })

  return Array.isArray(response?.data) ? response.data : []
}

export async function getDevotionals({ signal } = {}) {
  const response = await apiRequest(ENDPOINTS.devotionals.list, {
    signal,
  })

  return Array.isArray(response?.data) ? response.data : []
}

export async function getDevotionalBySlug(slug, { signal } = {}) {
  const response = await apiRequest(
    `${ENDPOINTS.devotionals.list}/${encodeURIComponent(slug)}`,
    { signal },
  )

  return response?.data ?? null
}

export async function getSermons({ signal } = {}) {
  const response = await apiRequest(ENDPOINTS.sermons.public, {
    signal,
  })

  return Array.isArray(response?.data) ? response.data : []
}

export async function getSermonBySlug(slug, { signal } = {}) {
  const response = await apiRequest(
    `${ENDPOINTS.sermons.public}/${encodeURIComponent(slug)}`,
    { signal },
  )

  return response?.data ?? null
}


export async function getAnnouncements({ signal } = {}) {
  const response = await apiRequest(ENDPOINTS.announcements.public, {
    signal,
  })

  return Array.isArray(response?.data) ? response.data : []
}


export async function getAnnouncementBySlug(slug, { signal } = {}) {
  const response = await apiRequest(
    `${ENDPOINTS.announcements.public}/${encodeURIComponent(slug)}`,
    { signal },
  )

  return response?.data ?? null
}


export async function getChurchDocuments({ signal } = {}) {
  const response = await apiRequest(ENDPOINTS.churchDocuments.public, { signal })
  return Array.isArray(response?.data) ? response.data : []
}

export async function getGalleryAlbums({ signal } = {}) {
  const response = await apiRequest(ENDPOINTS.gallery.public, { signal })
  return Array.isArray(response?.data) ? response.data : []
}

export async function getGalleryAlbumBySlug(slug, { signal } = {}) {
  const response = await apiRequest(
    `${ENDPOINTS.gallery.public}/${encodeURIComponent(slug)}`,
    { signal },
  )
  return response?.data ?? null
}
