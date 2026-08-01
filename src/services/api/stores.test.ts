import { describe, expect, it } from 'vitest'
import { adminStoreToForm, storeFormFieldForApiPath, storeFormToPayload } from '../../features/stores/storeForm'
import { mapAdminStoreToConfig, type AdminStore } from './stores'

const store: AdminStore = {
  id: '35d48074-a0d5-42c2-a2a2-d88f389744af',
  slug: 'arvi-fashion',
  name: 'ARVI Fashion',
  description: 'Contemporary fashion and accessories.',
  logoText: 'ARVI FASHION',
  logoUrl: null,
  faviconUrl: null,
  email: 'support@arvifashion.com',
  supportPhone: '+91-9000000001',
  address: { line1: '123 Anna Salai', city: 'Chennai', state: 'Tamil Nadu', postalCode: '600018', country: 'IN' },
  currency: 'INR',
  language: 'en',
  timezone: 'Asia/Kolkata',
  country: 'IN',
  socialLinks: { instagram: 'https://instagram.com/arvifashion' },
  status: 'ACTIVE',
  maintenanceMode: false,
}

describe('admin store API mapping', () => {
  it('maps server stores into the active storefront projection', () => {
    expect(mapAdminStoreToConfig(store)).toMatchObject({
      id: store.id,
      slug: 'arvi-fashion',
      name: 'ARVI Fashion',
      address: '123 Anna Salai, Chennai, Tamil Nadu, 600018, IN',
      status: 'open',
    })
  })

  it('builds a strict wrapped-data-compatible payload without authoritative identifiers', () => {
    const payload = storeFormToPayload(adminStoreToForm(store))
    expect(payload).toMatchObject({
      name: 'ARVI Fashion',
      logoText: 'ARVI FASHION',
      address: { line1: '123 Anna Salai', city: 'Chennai', country: 'IN' },
      status: 'ACTIVE',
    })
    expect(payload).not.toHaveProperty('id')
    expect(payload).not.toHaveProperty('slug')
    expect(payload).not.toHaveProperty('storeId')
  })

  it('maps backend field paths to the corresponding form controls', () => {
    expect(storeFormFieldForApiPath('data.email')).toBe('email')
    expect(storeFormFieldForApiPath('data.address.postalCode')).toBe('postalCode')
    expect(storeFormFieldForApiPath('data.socialLinks.instagram')).toBe('instagram')
  })
})
