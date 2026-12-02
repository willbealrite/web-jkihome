const DEFAULT_API_BASE_URL = 'http://localhost:3000/api/v1'

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL
).replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(message, { status = 0, data = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

export async function apiRequest(
  endpoint,
  {
    method = 'GET',
    token,
    body,
    headers = {},
    signal,
    credentials = 'include',
  } = {},
) {
  const requestHeaders = new Headers(headers)

  if (token) {
    requestHeaders.set('Authorization', `Bearer ${token}`)
  }

  let requestBody = body

  if (body !== undefined && body !== null && !(body instanceof FormData)) {
    requestHeaders.set('Content-Type', 'application/json')
    requestBody = JSON.stringify(body)
  }

  let response

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers: requestHeaders,
      body: requestBody,
      credentials,
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error
    }

    throw new ApiError('Tidak dapat terhubung ke server. Periksa koneksi API.', {
      data: error,
    })
  }

  const contentType = response.headers.get('content-type') || ''
  let responseData = null

  if (response.status !== 204) {
    if (contentType.includes('application/json')) {
      responseData = await response.json().catch(() => null)
    } else {
      responseData = await response.text().catch(() => null)
    }
  }

  if (!response.ok) {
    const message =
      responseData?.message ||
      responseData?.error ||
      `Request gagal dengan status ${response.status}.`

    throw new ApiError(message, {
      status: response.status,
      data: responseData,
    })
  }

  return responseData
}

export function buildQuery(params = {}) {
  const searchParams = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value))
    }
  })

  const query = searchParams.toString()

  return query ? `?${query}` : ''
}
