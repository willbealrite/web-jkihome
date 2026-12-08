import { apiRequest } from './api'
import { ENDPOINTS } from './endpoints'

const ADMIN_ENDPOINT = ENDPOINTS.churchDocuments.admin

export async function getAdminChurchDocuments({ token, signal } = {}) {
  return apiRequest(ADMIN_ENDPOINT, { token, signal })
}

export async function createChurchDocument({ token, formData } = {}) {
  return apiRequest(ADMIN_ENDPOINT, {
    method: 'POST',
    token,
    body: formData,
  })
}

export async function updateChurchDocument({
  id,
  token,
  formData,
} = {}) {
  return apiRequest(`${ADMIN_ENDPOINT}/${id}`, {
    method: 'PATCH',
    token,
    body: formData,
  })
}

export async function deleteChurchDocument({ id, token } = {}) {
  return apiRequest(`${ADMIN_ENDPOINT}/${id}`, {
    method: 'DELETE',
    token,
  })
}
