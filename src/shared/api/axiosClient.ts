import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'

let accessToken: string | null = null

export const setAccessToken = (token: string | null) => {
  accessToken = token
}

function attachAccessToken(config: InternalAxiosRequestConfig) {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  headers: { 'Content-Type': 'application/json' },
})

export const authApiClient = axios.create({
  baseURL: import.meta.env.VITE_AUTH_API_URL ?? 'http://localhost:8080/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

apiClient.interceptors.request.use(attachAccessToken)
authApiClient.interceptors.request.use(attachAccessToken)

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      setAccessToken(null)
    }
    return Promise.reject(error)
  },
)

let refreshAccessTokenPromise: Promise<string | null> | null = null

async function refreshAccessToken(): Promise<string | null> {
  if (!refreshAccessTokenPromise) {
    refreshAccessTokenPromise = authApiClient
      .post<{ accessToken: string }>('/auth/refresh')
      .then((res) => {
        setAccessToken(res.data.accessToken)
        return res.data.accessToken
      })
      .catch(() => {
        setAccessToken(null)
        return null
      })
      .finally(() => {
        refreshAccessTokenPromise = null
      })
  }
  return refreshAccessTokenPromise
}

authApiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<{ message?: string }>) => {
    const originalRequest = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined
    const status = error.response?.status
    const url = originalRequest?.url ?? ''
    const hasBackendMessage = Boolean(error.response?.data?.message)

    // Spring Security returns 403/401 with an empty body when the 15m JWT expires.
    const isAuthEndpoint =
      url.includes('/auth/login') ||
      url.includes('/auth/refresh') ||
      url.includes('/auth/logout')

    if (
      originalRequest &&
      !originalRequest._retry &&
      !isAuthEndpoint &&
      (status === 401 || status === 403) &&
      !hasBackendMessage
    ) {
      originalRequest._retry = true
      const newToken = await refreshAccessToken()
      if (newToken) {
        originalRequest.headers.Authorization = `Bearer ${newToken}`
        return authApiClient(originalRequest)
      }
    }

    return Promise.reject(error)
  },
)
