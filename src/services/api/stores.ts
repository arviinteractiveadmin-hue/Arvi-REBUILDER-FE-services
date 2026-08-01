import type { StoreConfig } from '../../types/domain'
import { apiClient, apiMutation } from './client'

export type StoreStatus = 'PENDING' | 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'
export type StoreSort = 'newest' | 'oldest' | 'name_asc' | 'name_desc'

export type StoreAddress = {
  line1: string
  line2?: string
  city: string
  state: string
  postalCode: string
  country: string
}

export type StoreSocialLinks = Partial<Record<'instagram' | 'facebook' | 'youtube' | 'x' | 'linkedin' | 'tiktok', string>>

export type StorePayload = {
  name: string
  description?: string
  logoText: string
  logoUrl?: string
  faviconUrl?: string
  email?: string
  supportPhone?: string
  address?: StoreAddress
  currency: string
  language: string
  timezone: string
  country: string
  socialLinks?: StoreSocialLinks
  status: StoreStatus
  maintenanceMode: boolean
}

export type AdminStore = {
  id: string
  slug: string
  name: string
  description: string | null
  logoText: string | null
  logoUrl: string | null
  faviconUrl: string | null
  email: string | null
  supportPhone: string | null
  address: StoreAddress | null
  currency: string
  language: string
  timezone: string
  country: string
  socialLinks: StoreSocialLinks | null
  status: StoreStatus
  maintenanceMode: boolean
  customDomain?: string | null
  createdAt?: string
  updatedAt?: string
}

export type StoreListParams = {
  search?: string
  status?: StoreStatus
  sort?: StoreSort
  page?: number
  pageSize?: number
}

type ApiEnvelope<T> = { data: T; message?: string; meta?: { page: number; pageSize: number; total: number } }

function cleanParams(params: StoreListParams) {
  return Object.fromEntries(Object.entries(params).filter(([, value]) => value !== '' && value !== undefined))
}

export function mapAdminStoreToConfig(store: AdminStore): StoreConfig {
  return {
    id: store.id,
    slug: store.slug,
    name: store.name,
    description: store.description ?? '',
    logoText: store.logoText ?? store.name.toUpperCase(),
    ...(store.logoUrl ? { logoUrl: store.logoUrl } : {}),
    ...(store.faviconUrl ? { faviconUrl: store.faviconUrl } : {}),
    contactEmail: store.email ?? '',
    supportPhone: store.supportPhone ?? '',
    address: store.address
      ? [store.address.line1, store.address.line2, store.address.city, store.address.state, store.address.postalCode, store.address.country].filter(Boolean).join(', ')
      : '',
    currency: store.currency,
    language: store.language,
    timezone: store.timezone,
    country: store.country,
    socialLinks: store.socialLinks ?? {},
    status: store.status === 'ACTIVE' ? 'open' : 'closed',
    maintenanceMode: store.maintenanceMode,
  }
}

export const storesApi = {
  async list(params: StoreListParams = {}) {
    const response = await apiClient.get<ApiEnvelope<AdminStore[]>>('/admin/stores', { params: cleanParams(params) })
    return {
      items: response.data.data,
      meta: response.data.meta ?? { page: params.page ?? 1, pageSize: params.pageSize ?? 20, total: response.data.data.length },
    }
  },

  async get(id: string) {
    const response = await apiClient.get<ApiEnvelope<AdminStore>>(`/admin/stores/${encodeURIComponent(id)}`)
    return response.data.data
  },

  async create(data: StorePayload) {
    const response = await apiMutation<ApiEnvelope<AdminStore>>('post', '/admin/stores', { data })
    return response.data.data
  },

  async replace(id: string, data: StorePayload) {
    const response = await apiMutation<ApiEnvelope<AdminStore>>('put', `/admin/stores/${encodeURIComponent(id)}`, { data })
    return response.data.data
  },

  async patch(id: string, data: Partial<StorePayload>) {
    const response = await apiMutation<ApiEnvelope<AdminStore>>('patch', `/admin/stores/${encodeURIComponent(id)}`, { data })
    return response.data.data
  },
}
