import { describe, expect, it } from 'vitest'
import { discounts, products } from '../mocks/data'
import { filterProducts, getCartTotals, isVariantSelectionComplete } from './commerce'

describe('commerce utilities', () => {
  it('filters and sorts products using industry-neutral fields', () => {
    const result = filterProducts(products, { category: 'cat-tech', availability: 'in-stock', sort: 'price-desc' })
    expect(result.length).toBeGreaterThan(0)
    expect(result.every((product) => product.categoryId === 'cat-tech' && product.stock > 0)).toBe(true)
    expect(result[0].price).toBeGreaterThanOrEqual(result.at(-1)!.price)
  })

  it('requires each required product option', () => {
    expect(isVariantSelectionComplete(products[0], {})).toBe(false)
    expect(isVariantSelectionComplete(products[0], { size: 'M' })).toBe(true)
  })

  it('calculates percentage coupons, shipping, and tax', () => {
    const totals = getCartTotals([{ id: '1', productId: 'p', name: 'Item', image: '', price: 2000, quantity: 2, selectedOptions: {} }], discounts[0])
    expect(totals.subtotal).toBe(4000)
    expect(totals.discount).toBe(400)
    expect(totals.shipping).toBe(199)
    expect(totals.tax).toBe(180)
    expect(totals.total).toBe(3979)
  })
})
