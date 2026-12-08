import { apiRequest } from './api'
import { ENDPOINTS } from './endpoints'

export async function getAdminChurchSettings({ token, signal } = {}) {
  const response = await apiRequest(ENDPOINTS.churchSettings.admin, {
    token,
    signal,
  })

  return response?.data ?? null
}

export async function updateChurchSettings(payload, { token } = {}) {
  const response = await apiRequest(ENDPOINTS.churchSettings.admin, {
    method: 'PATCH',
    token,
    body: payload,
  })

  return response?.data ?? null
}
