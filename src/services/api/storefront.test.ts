import { describe, expect, it } from 'vitest'
import { mapBackendStoreConfig, type BackendStoreConfig } from './storefront'

const backendStore: BackendStoreConfig = {
  id: 'store-id',
  slug: 'fashion-store',
  status: 'ACTIVE',
  name: 'ARVI Fashion',
  description: 'Development fashion storefront',
  logoUrl: null,
  faviconUrl: null,
  email: 'fashion@example.com',
  supportPhone: '+91-9000000001',
  currency: 'INR',
  country: 'IN',
  language: 'en',
  timezone: 'Asia/Kolkata',
  address: { city: 'Chennai', state: 'Tamil Nadu', country: 'IN' },
  socialLinks: { instagram: 'https://instagram.com/arvi' },
  maintenanceMode: false,
}

describe('storefront API mapping', () => {
  it('maps the backend tenant response into the existing frontend model', () => {
    expect(mapBackendStoreConfig(backendStore)).toMatchObject({
      id: 'store-id',
      name: 'ARVI Fashion',
      logoText: 'ARVI FASHION',
      contactEmail: 'fashion@example.com',
      address: 'Chennai, Tamil Nadu, IN',
      status: 'open',
      socialLinks: { instagram: 'https://instagram.com/arvi' },
    })
  })

  it('closes non-active stores and safely normalizes nullable JSON fields', () => {
    expect(
      mapBackendStoreConfig({
        ...backendStore,
        status: 'SUSPENDED',
        address: null,
        socialLinks: ['invalid'],
      }),
    ).toMatchObject({ status: 'closed', address: '', socialLinks: {} })
  })
})
