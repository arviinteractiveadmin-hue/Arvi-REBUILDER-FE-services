import axios, { AxiosError } from 'axios'
import { useAuthStore } from '../../stores'

export const apiMode = import.meta.env.MODE !== 'test' && import.meta.env.VITE_API_MODE === 'remote'
  ? 'remote'
  : 'mock'
export const storeSlug = import.meta.env.VITE_STORE_SLUG?.trim() || 'fashion-store'

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL?.trim() || '/api/v1',
  timeout: 10_000,
  withCredentials: true,
  headers: { Accept: 'application/json' },
})

type BackendError = {
  message?: string
  code?: string
  requestId?: string
  fieldErrors?: Record<string, string>
}

let csrfToken: string | null = null

async function getCsrfToken() {
  if (csrfToken) return csrfToken
  const response = await apiClient.get<{ data: { csrfToken: string } }>('/auth/csrf')
  csrfToken = response.data.data.csrfToken
  return csrfToken
}

export function resetCsrfToken() {
  csrfToken = null
}

export async function apiMutation<T>(method: 'post' | 'put' | 'patch' | 'delete', path: string, data?: unknown) {
  const token = await getCsrfToken()
  return apiClient.request<T>({ method, url: path, data, headers: { 'X-CSRF-Token': token } })
}

apiClient.interceptors.response.use(undefined, (error: unknown) => {
  if (error instanceof AxiosError && error.response?.status === 401) {
    const auth = useAuthStore.getState()
    const hadAdmin = Boolean(auth.admin)
    const hadCustomer = Boolean(auth.customer)
    if (hadAdmin || hadCustomer) {
      useAuthStore.setState({ admin: null, customer: null, sessionExpiresAt: 0 })
      const loginPath = hadAdmin || window.location.pathname.startsWith('/admin') ? '/admin/login' : '/login'
      if (window.location.pathname !== loginPath) window.location.assign(loginPath)
    }
  }
  return Promise.reject(error)
})

export function getApiErrorMessage(error: unknown) {
  if (error instanceof AxiosError) {
    const payload = error.response?.data as BackendError | undefined
    return payload?.message || error.message || 'The backend request failed.'
  }
  return error instanceof Error ? error.message : 'The backend request failed.'
}

export function getApiFieldErrors(error: unknown) {
  if (!(error instanceof AxiosError)) return {}
  return ((error.response?.data as BackendError | undefined)?.fieldErrors) ?? {}
}

export function getApiStatus(error: unknown) {
  return error instanceof AxiosError ? error.response?.status : undefined
}
