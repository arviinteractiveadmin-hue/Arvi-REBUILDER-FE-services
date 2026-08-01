import { AxiosError } from 'axios'
import { apiClient, apiMutation, resetCsrfToken, storeSlug } from './client'

type ApiEnvelope<T> = {
  data: T
  message?: string
}

export type AuthSession = {
  id: string
  type: 'ADMIN' | 'CUSTOMER'
  storeId: string | null
  email: string
  firstName: string
  lastName: string
  roles: string[]
  permissions: string[]
}

async function postWithCsrf<T>(path: string, body: unknown) {
  const response = await apiMutation<ApiEnvelope<T>>('post', path, body)
  return response.data.data
}

export function isAuthApiUnavailable(error: unknown) {
  return error instanceof AxiosError && (!error.response || error.response.status === 404)
}

export const authApi = {
  async loginAdmin(email: string, password: string) {
    const data = await postWithCsrf<{ session: AuthSession }>('/auth/admin/login', {
      email,
      password,
      storeSlug,
    })
    resetCsrfToken()
    return data.session
  },

  async loginCustomer(email: string, password: string) {
    const data = await postWithCsrf<{ session: AuthSession }>('/auth/customer/login', {
      email,
      password,
      storeSlug,
    })
    resetCsrfToken()
    return data.session
  },

  async restoreSession(): Promise<AuthSession | null | undefined> {
    try {
      const response = await apiClient.get<ApiEnvelope<{ session: AuthSession }>>('/auth/session')
      return response.data.data.session
    } catch (error: unknown) {
      if (error instanceof AxiosError && error.response?.status === 401) return null
      if (isAuthApiUnavailable(error)) return undefined
      throw error
    }
  },

  async logout() {
    try {
      await postWithCsrf<Record<string, never>>('/auth/logout', {})
    } finally {
      resetCsrfToken()
    }
  },
}
