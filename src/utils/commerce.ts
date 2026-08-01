import type { CartItem, Discount, Product } from '../types/domain'

export interface ProductFilters {
  query?: string
  category?: string
  brand?: string[]
  availability?: 'in-stock' | 'out-of-stock'
  minPrice?: number
  maxPrice?: number
  minRating?: number
  discountOnly?: boolean
  attributes?: Record<string, string[]>
  sort?: 'recommended' | 'newest' | 'price-asc' | 'price-desc' | 'rating' | 'best-selling'
}

export function filterProducts(items: Product[], filters: ProductFilters) {
  const query = filters.query?.trim().toLowerCase()
  const filtered = items.filter((product) => {
    if (query && !`${product.name} ${product.brand} ${product.tags.join(' ')}`.toLowerCase().includes(query)) return false
    if (filters.category && product.categoryId !== filters.category) return false
    if (filters.brand?.length && !filters.brand.includes(product.brand)) return false
    if (filters.availability === 'in-stock' && product.stock <= 0) return false
    if (filters.availability === 'out-of-stock' && product.stock > 0) return false
    if (filters.minPrice !== undefined && product.price < filters.minPrice) return false
    if (filters.maxPrice !== undefined && product.price > filters.maxPrice) return false
    if (filters.minRating !== undefined && product.rating < filters.minRating) return false
    if (filters.discountOnly && !product.compareAtPrice) return false
    if (filters.attributes && Object.entries(filters.attributes).some(([code, values]) => {
      if (!values.length) return false
      const option = product.options.find((item) => item.code === code)
      const attribute = product.attributes.find((item) => item.code === code)
      const available = option?.values ?? (Array.isArray(attribute?.value) ? attribute.value.map(String) : [String(attribute?.value ?? '')])
      return !values.some((value) => available.includes(value))
    })) return false
    return true
  })

  return filtered.sort((a, b) => {
    switch (filters.sort) {
      case 'newest': return Date.parse(b.createdAt) - Date.parse(a.createdAt)
      case 'price-asc': return a.price - b.price
      case 'price-desc': return b.price - a.price
      case 'rating': return b.rating - a.rating
      case 'best-selling': return b.sales - a.sales
      default: return Number(b.featured) - Number(a.featured) || b.sales - a.sales
    }
  })
}

export function getCartTotals(items: CartItem[], discount?: Discount, shippingCharge = 199) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const eligible = discount?.active && subtotal >= discount.minimumPurchase
  const discountAmount = eligible
    ? discount.type === 'percentage'
      ? Math.round(subtotal * (discount.value / 100))
      : discount.type === 'fixed'
        ? discount.value
        : 0
    : 0
  const shipping = eligible && discount.type === 'free-shipping' ? 0 : subtotal >= 5000 || subtotal === 0 ? 0 : shippingCharge
  const tax = Math.round((subtotal - discountAmount) * 0.05)
  return { subtotal, discount: discountAmount, shipping, tax, total: subtotal - discountAmount + shipping + tax }
}

export function formatMoney(value: number, currency = 'INR') {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 0 }).format(value)
}

export function isVariantSelectionComplete(product: Product, selection: Record<string, string>) {
  return product.options.filter((option) => option.required).every((option) => Boolean(selection[option.code]))
}
