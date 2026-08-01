import { beforeEach, describe, expect, it } from 'vitest'
import { categories, discounts, faqs, paymentMethods, shippingMethods, staticPages } from '../mocks/data'
import { useAuthStore, useCommerceAdminStore, useContentStore } from '.'

describe('admin-managed frontend state', () => {
  beforeEach(() => {
    useCommerceAdminStore.setState({
      categories,
      collections: [],
      customers: [],
      discounts,
      paymentMethods,
      shippingMethods,
    })
    useContentStore.setState({ pages: staticPages, faqs, testimonials: [], announcement: 'Original', footerColumns: [] })
    useAuthStore.setState({ customer: null, registeredCustomer: undefined, customerPassword: undefined })
  })

  it('creates and updates category and checkout configuration', () => {
    const category = { ...categories[0], id: 'category-new', name: 'New category', slug: 'new-category' }
    useCommerceAdminStore.getState().upsertCategory(category)
    useCommerceAdminStore.getState().updatePaymentMethod('pay-upi', { enabled: false, name: 'UPI temporarily unavailable' })
    expect(useCommerceAdminStore.getState().categories.some((item) => item.id === 'category-new')).toBe(true)
    expect(useCommerceAdminStore.getState().paymentMethods.find((item) => item.id === 'pay-upi')).toMatchObject({ enabled: false, name: 'UPI temporarily unavailable' })
  })

  it('publishes content changes used by the storefront', () => {
    useContentStore.getState().setAnnouncement('New announcement')
    useContentStore.getState().upsertFaq({ id: 'faq-new', question: 'New question?', answer: 'New answer.' })
    expect(useContentStore.getState().announcement).toBe('New announcement')
    expect(useContentStore.getState().faqs.at(-1)?.question).toBe('New question?')
  })

  it('registers a development customer and changes its mock password', () => {
    expect(useAuthStore.getState().registerCustomer('Local Customer', 'local@example.com', 'Password@123')).toBe(true)
    expect(useAuthStore.getState().changeCustomerPassword('Password@123', 'Changed@123')).toBe(true)
    useAuthStore.getState().logoutCustomer()
    expect(useAuthStore.getState().loginCustomer('local@example.com', 'Changed@123')).toBe(true)
  })
})
