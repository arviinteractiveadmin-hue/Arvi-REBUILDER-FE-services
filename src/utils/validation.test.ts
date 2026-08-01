import { describe, expect, it } from 'vitest'
import { checkoutAddressSchema, productFormSchema } from './validation'

describe('form validation', () => {
  it('rejects an incomplete checkout address', () => {
    const result = checkoutAddressSchema.safeParse({ email: 'invalid', firstName: '', lastName: '', line1: '', city: '', region: '', postalCode: '', phone: '' })
    expect(result.success).toBe(false)
  })

  it('accepts a valid generic product and rejects invalid slugs', () => {
    const base = { name: 'Portable Lamp', slug: 'portable-lamp', sku: 'LP-1', brand: 'Form', shortDescription: 'A portable useful lamp.', description: 'A portable useful lamp made for many spaces.', categoryId: 'cat-home', price: 4000, stock: 4, lowStockThreshold: 2, seoTitle: 'Portable Lamp', seoDescription: 'Shop the portable lamp.', status: 'active' as const }
    expect(productFormSchema.safeParse(base).success).toBe(true)
    expect(productFormSchema.safeParse({ ...base, slug: 'Invalid Slug' }).success).toBe(false)
  })
})
