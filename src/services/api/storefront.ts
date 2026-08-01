import type { StoreConfig } from '../../types/domain'
import { apiClient } from './client'

type ApiEnvelope<T> = {
  success: true
  message: string
  data: T
  meta: { requestId: string }
}

export type BackendStoreConfig = {
  id: string
  slug: string
  status: 'PENDING' | 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'
  name: string
  logoText?: string | null
  description: string | null
  logoUrl: string | null
  faviconUrl: string | null
  email: string | null
  supportPhone: string | null
  currency: string
  country: string
  language: string
  timezone: string
  address: unknown
  socialLinks: unknown
  maintenanceMode: boolean
}

function recordOfStrings(value: unknown): Record<string, string> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  return Object.fromEntries(
    Object.entries(value).filter((entry): entry is [string, string] => typeof entry[1] === 'string'),
  )
}

function formatAddress(value: unknown) {
  if (typeof value === 'string') return value
  const address = recordOfStrings(value)
  return [address.line1, address.line2, address.city, address.state, address.postalCode, address.country]
    .filter(Boolean)
    .join(', ')
}

export function mapBackendStoreConfig(config: BackendStoreConfig): StoreConfig {
  return {
    id: config.id,
    slug: config.slug,
    name: config.name,
    description: config.description ?? '',
    logoText: config.logoText ?? config.name.toUpperCase(),
    ...(config.logoUrl ? { logoUrl: config.logoUrl } : {}),
    ...(config.faviconUrl ? { faviconUrl: config.faviconUrl } : {}),
    contactEmail: config.email ?? '',
    supportPhone: config.supportPhone ?? '',
    address: formatAddress(config.address),
    currency: config.currency,
    language: config.language,
    timezone: config.timezone,
    country: config.country,
    socialLinks: recordOfStrings(config.socialLinks),
    status: config.status === 'ACTIVE' ? 'open' : 'closed',
    maintenanceMode: config.maintenanceMode,
  }
}

export const storefrontApi = {
  async getStoreConfig(slug: string) {
    const response = await apiClient.get<ApiEnvelope<BackendStoreConfig>>(
      `/storefront/${encodeURIComponent(slug)}/config/store`,
    )
    return mapBackendStoreConfig(response.data.data)
  },
}
