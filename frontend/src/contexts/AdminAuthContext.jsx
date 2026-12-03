import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { apiRequest } from '../services/api'
import { ENDPOINTS } from '../services/endpoints'

import { AdminAuthContext } from './adminAuthContext'

// Share one refresh request across mounts to prevent refresh-token reuse
// during React StrictMode's development effect cycle.
let refreshRequest = null

function requestRefresh() {
  if (!refreshRequest) {
    refreshRequest = apiRequest(ENDPOINTS.auth.refresh, {
      method: 'POST',
    }).finally(() => {
      refreshRequest = null
    })
  }

  return refreshRequest
}

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null)
  const [accessToken, setAccessToken] = useState(null)
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    let active = true

    requestRefresh()
      .then((response) => {
        const data = response?.data

        if (!data?.admin || !data?.accessToken) {
          throw new Error('Respons refresh session tidak valid.')
        }

        if (active) {
          setAdmin(data.admin)
          setAccessToken(data.accessToken)
          setStatus('authenticated')
        }
      })
      .catch(() => {
        if (active) {
          setAdmin(null)
          setAccessToken(null)
          setStatus('unauthenticated')
        }
      })

    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (credentials) => {
    const response = await apiRequest(ENDPOINTS.auth.login, {
      method: 'POST',
      body: credentials,
    })

    const data = response?.data

    if (!data?.admin || !data?.accessToken) {
      throw new Error('Respons login dari server tidak valid.')
    }

    setAdmin(data.admin)
    setAccessToken(data.accessToken)
    setStatus('authenticated')

    return data.admin
  }, [])

  const logout = useCallback(async () => {
    const token = accessToken

    try {
      if (token) {
        await apiRequest(ENDPOINTS.auth.logout, {
          method: 'POST',
          token,
        })
      }
    } finally {
      setAdmin(null)
      setAccessToken(null)
      setStatus('unauthenticated')
    }
  }, [accessToken])

  const value = useMemo(
    () => ({
      admin,
      accessToken,
      status,
      isAuthenticated: status === 'authenticated',
      login,
      logout,
    }),
    [admin, accessToken, status, login, logout],
  )

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  )
}

