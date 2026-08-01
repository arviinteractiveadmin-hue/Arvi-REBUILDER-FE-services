import { defaultHomepageSections, defaultNavigation, defaultStoreConfig, defaultTheme } from '../../config/defaults'
import { categories, collections, customers, discounts, orders, paymentMethods, products, shippingMethods } from '../../mocks/data'
import type { ApiResponse, HomepageSection, NavigationMenu, StoreConfig, ThemeConfig } from '../../types/domain'

const wait = (delay = 250) => new Promise((resolve) => setTimeout(resolve, delay))

async function respond<T>(data: T, delay?: number): Promise<ApiResponse<T>> {
  await wait(delay)
  return { data }
}

export const mockApi = {
  auth: {
    login: async (email: string) => respond({ token: 'mock-token', email }),
    logout: async () => respond({ success: true }),
  },
  products: {
    list: () => respond(products),
    getById: (id: string) => respond(products.find((item) => item.id === id)),
    create: (payload: (typeof products)[number]) => respond(payload),
    update: (payload: (typeof products)[number]) => respond(payload),
    delete: (id: string) => respond({ id }),
    publish: (id: string) => respond({ id, status: 'active' as const }),
    unpublish: (id: string) => respond({ id, status: 'draft' as const }),
  },
  categories: {
    list: () => respond(categories),
    getById: (id: string) => respond(categories.find((item) => item.id === id)),
    create: (payload: (typeof categories)[number]) => respond(payload),
    update: (payload: (typeof categories)[number]) => respond(payload),
    delete: (id: string) => respond({ id }),
  },
  collections: {
    list: () => respond(collections),
    getById: (id: string) => respond(collections.find((item) => item.id === id)),
    create: (payload: (typeof collections)[number]) => respond(payload),
    update: (payload: (typeof collections)[number]) => respond(payload),
    delete: (id: string) => respond({ id }),
  },
  orders: {
    list: () => respond(orders),
    getById: (id: string) => respond(orders.find((item) => item.id === id)),
    update: (payload: (typeof orders)[number]) => respond(payload),
  },
  customers: {
    list: () => respond(customers),
    getById: (id: string) => respond(customers.find((item) => item.id === id)),
    update: (payload: (typeof customers)[number]) => respond(payload),
  },
  discounts: {
    list: () => respond(discounts),
    create: (payload: (typeof discounts)[number]) => respond(payload),
    update: (payload: (typeof discounts)[number]) => respond(payload),
    delete: (id: string) => respond({ id }),
  },
  storeConfig: {
    get: () => respond(defaultStoreConfig),
    update: (payload: StoreConfig) => respond(payload),
    publish: (payload: StoreConfig) => respond(payload),
  },
  theme: {
    get: () => respond(defaultTheme),
    update: (payload: ThemeConfig) => respond(payload),
    publish: (payload: ThemeConfig) => respond(payload),
  },
  navigation: {
    get: () => respond(defaultNavigation),
    update: (payload: NavigationMenu[]) => respond(payload),
    publish: (payload: NavigationMenu[]) => respond(payload),
  },
  homepage: {
    get: () => respond(defaultHomepageSections),
    update: (payload: HomepageSection[]) => respond(payload),
    publish: (payload: HomepageSection[]) => respond(payload),
  },
  paymentSettings: {
    list: () => respond(paymentMethods),
    update: (payload: (typeof paymentMethods)[number]) => respond(payload),
  },
  shippingSettings: {
    list: () => respond(shippingMethods),
    update: (payload: (typeof shippingMethods)[number]) => respond(payload),
  },
  simulateCheckout: async (shouldFail = false) => {
    await wait(600)
    if (shouldFail) throw new Error('The simulated payment was declined. Try another method.')
    return { data: { success: true } }
  },
}
