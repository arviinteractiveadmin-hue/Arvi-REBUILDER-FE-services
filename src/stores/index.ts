import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { defaultHomepageSections, defaultNavigation, defaultStoreConfig, defaultStoreConfigs, defaultTheme } from '../config/defaults'
import { adminIdentity } from '../config/admin'
import {
  attributeDefinitions as seedAttributeDefinitions,
  categories as seedCategories,
  collections as seedCollections,
  customers as seedCustomers,
  discounts as seedDiscounts,
  faqs as seedFaqs,
  orders as seedOrders,
  paymentMethods as seedPaymentMethods,
  products as seedProducts,
  shippingMethods as seedShippingMethods,
  staticPages as seedStaticPages,
  testimonials as seedTestimonials,
} from '../mocks/data'
import type {
  Address,
  AttributeDefinition,
  Category,
  Collection,
  Customer,
  Discount,
  FAQ,
  CartItem,
  HomepageSection,
  NavigationMenu,
  Order,
  Product,
  PaymentMethod,
  ShippingMethod,
  StaticPage,
  StoreConfig,
  Testimonial,
  ThemeConfig,
} from '../types/domain'

const storage = createJSONStorage(() => localStorage)

interface AuthState {
  customer: { id: string; name: string; email: string } | null
  admin: { id: string; name: string; email: string; storeId: string | null; roles: string[]; permissions: string[] } | null
  sessionExpiresAt: number | null
  setRemoteSession: (session: { id: string; type: 'ADMIN' | 'CUSTOMER'; storeId: string | null; email: string; firstName: string; lastName: string; roles: string[]; permissions: string[] } | null) => void
  loginCustomer: (email: string, password: string) => boolean
  registerCustomer: (name: string, email: string, password: string) => boolean
  requestPasswordReset: (email: string) => boolean
  updateCustomerProfile: (patch: { name?: string; email?: string }) => void
  changeCustomerPassword: (currentPassword: string, newPassword: string) => boolean
  loginAdmin: (email: string, password: string) => boolean
  logoutCustomer: () => void
  logoutAdmin: () => void
  registeredCustomer?: { name: string; email: string; password: string }
  customerPassword?: string
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      customer: null,
      admin: null,
      sessionExpiresAt: null,
      setRemoteSession: (session) => {
        if (!session) {
          set({ admin: null, customer: null, sessionExpiresAt: 0 })
          return
        }
        if (session.type === 'ADMIN') {
          set({
            admin: {
              id: session.id,
              name: adminIdentity.name,
              email: session.email,
              storeId: session.storeId ?? null,
              roles: session.roles ?? [],
              permissions: session.permissions ?? [],
            },
            customer: null,
            sessionExpiresAt: Date.now() + 30 * 60 * 1_000,
          })
          return
        }
        set({
          customer: {
            id: session.id,
            name: `${session.firstName} ${session.lastName}`.trim() || session.email,
            email: session.email,
          },
          admin: null,
          sessionExpiresAt: Date.now() + 30 * 60 * 1_000,
        })
      },
      loginCustomer: (email, password) => {
        const registered = useAuthStore.getState().registeredCustomer
        const isDemo = email.toLowerCase() === 'customer@example.com' && password === (useAuthStore.getState().customerPassword ?? 'Customer@123')
        const isRegistered = registered?.email.toLowerCase() === email.toLowerCase() && registered.password === password
        if (!isDemo && !isRegistered) return false
        set({ customer: { id: isDemo ? 'customer-1' : 'customer-local', name: isDemo ? 'Maya Iyer' : registered!.name, email }, sessionExpiresAt: Date.now() + 30 * 60 * 1_000 })
        return true
      },
      registerCustomer: (name, email, password) => {
        if (!name.trim() || !email.includes('@') || password.length < 8) return false
        set({ registeredCustomer: { name: name.trim(), email: email.trim(), password }, customer: { id: 'customer-local', name: name.trim(), email: email.trim() }, sessionExpiresAt: Date.now() + 30 * 60 * 1_000 })
        return true
      },
      requestPasswordReset: (email) => email.includes('@'),
      updateCustomerProfile: (patch) => set((state) => ({ customer: state.customer ? { ...state.customer, ...patch } : null })),
      changeCustomerPassword: (currentPassword, newPassword) => {
        const state = useAuthStore.getState()
        const validCurrent = state.customer?.id === 'customer-1'
          ? currentPassword === (state.customerPassword ?? 'Customer@123')
          : currentPassword === state.registeredCustomer?.password
        if (!validCurrent || newPassword.length < 8) return false
        if (state.customer?.id === 'customer-1') set({ customerPassword: newPassword })
        else if (state.registeredCustomer) set({ registeredCustomer: { ...state.registeredCustomer, password: newPassword } })
        return true
      },
      loginAdmin: (email, password) => {
        if (email.toLowerCase() !== 'admin@example.com' || password !== 'Admin@123') return false
        set({ admin: { id: 'admin-1', name: adminIdentity.name, email, storeId: 'store-1', roles: ['SUPER_ADMIN'], permissions: ['*'] }, sessionExpiresAt: Date.now() + 30 * 60 * 1_000 })
        return true
      },
      logoutCustomer: () => set({ customer: null, sessionExpiresAt: 0 }),
      logoutAdmin: () => set({ admin: null, sessionExpiresAt: 0 }),
    }),
    {
      name: 'arvi-auth',
      storage,
      version: 3,
      migrate: (persistedState) => {
        const state = persistedState as AuthState
        return state.admin
          ? { ...state, sessionExpiresAt: state.sessionExpiresAt ?? null, admin: { ...state.admin, name: adminIdentity.name, storeId: state.admin.storeId ?? null, roles: state.admin.roles ?? [], permissions: state.admin.permissions ?? [] } }
          : { ...state, sessionExpiresAt: state.sessionExpiresAt ?? null }
      },
    },
  ),
)

interface ConfigState {
  store: StoreConfig
  stores: StoreConfig[]
  theme: ThemeConfig
  themeDraft: ThemeConfig
  navigation: NavigationMenu[]
  navigationDraft: NavigationMenu[]
  homepage: HomepageSection[]
  homepageDraft: HomepageSection[]
  syncStore: (store: StoreConfig) => void
  syncStores: (stores: StoreConfig[]) => void
  selectStore: (id: string) => void
  createStore: (store: StoreConfig) => void
  updateStore: (patch: Partial<StoreConfig>) => void
  updateThemeDraft: (patch: Partial<ThemeConfig>) => void
  resetThemeDraft: () => void
  publishTheme: () => void
  setNavigationDraft: (menus: NavigationMenu[]) => void
  publishNavigation: () => void
  setHomepageDraft: (sections: HomepageSection[]) => void
  publishHomepage: () => void
}

export const useConfigStore = create<ConfigState>()(
  persist(
    (set, get) => ({
      store: defaultStoreConfig,
      stores: defaultStoreConfigs,
      theme: defaultTheme,
      themeDraft: defaultTheme,
      navigation: defaultNavigation,
      navigationDraft: defaultNavigation,
      homepage: defaultHomepageSections,
      homepageDraft: defaultHomepageSections,
      syncStore: (store) => set((state) => {
        const existing = state.stores.find((item) => item.id === store.id || item.slug === store.slug)
        const stores = existing
          ? state.stores.map((item) => item.id === existing.id ? store : item)
          : [store, ...state.stores]
        const activeMatches = state.store.id === existing?.id || state.store.slug === store.slug
        return { stores, ...(activeMatches ? { store } : {}) }
      }),
      syncStores: (incoming) => set((state) => {
        if (incoming.length === 0) return state
        const active = incoming.find((item) => item.id === state.store.id || item.slug === state.store.slug)
        return { stores: incoming, store: active ?? incoming[0] }
      }),
      selectStore: (id) => set((state) => {
        const store = state.stores.find((item) => item.id === id)
        return store ? { store } : state
      }),
      createStore: (store) => set((state) => ({
        store,
        stores: [store, ...state.stores.filter((item) => item.id !== store.id && item.slug !== store.slug)],
      })),
      updateStore: (patch) => set((state) => {
        const store = { ...state.store, ...patch }
        return {
          store,
          stores: state.stores.map((item) => item.id === state.store.id ? store : item),
        }
      }),
      updateThemeDraft: (patch) => set((state) => ({ themeDraft: { ...state.themeDraft, ...patch } })),
      resetThemeDraft: () => set({ themeDraft: get().theme }),
      publishTheme: () => set({ theme: get().themeDraft }),
      setNavigationDraft: (navigationDraft) => set({ navigationDraft }),
      publishNavigation: () => set({ navigation: get().navigationDraft }),
      setHomepageDraft: (homepageDraft) => set({ homepageDraft }),
      publishHomepage: () => set({ homepage: get().homepageDraft }),
    }),
    {
      name: 'arvi-config-v2',
      storage,
      version: 5,
      migrate: (persistedState) => {
        const state = persistedState as Partial<ConfigState>
        const store = { ...defaultStoreConfig, ...state.store }
        const persistedStores = Array.isArray(state.stores) ? state.stores : []
        const stores = persistedStores.length > 0
          ? persistedStores.map((item) => ({ ...defaultStoreConfig, ...item }))
          : [store, ...defaultStoreConfigs.filter((item) => item.slug !== store.slug)]
        return {
          ...state,
          store,
          stores,
          theme: defaultTheme,
          themeDraft: defaultTheme,
        }
      },
    },
  ),
)

interface CatalogState {
  products: Product[]
  addProduct: (product: Product) => void
  updateProduct: (id: string, product: Partial<Product>) => void
  removeProduct: (id: string) => void
  duplicateProduct: (id: string) => void
}

export const useCatalogStore = create<CatalogState>()(
  persist(
    (set) => ({
      products: seedProducts,
      addProduct: (product) => set((state) => ({ products: [product, ...state.products] })),
      updateProduct: (id, patch) => set((state) => ({ products: state.products.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
      removeProduct: (id) => set((state) => ({ products: state.products.filter((p) => p.id !== id) })),
      duplicateProduct: (id) => set((state) => {
        const source = state.products.find((p) => p.id === id)
        if (!source) return state
        const copy = { ...source, id: crypto.randomUUID(), slug: `${source.slug}-copy`, name: `${source.name} copy`, status: 'draft' as const }
        return { products: [copy, ...state.products] }
      }),
    }),
    { name: 'arvi-catalog', storage },
  ),
)

interface AttributeState {
  definitions: AttributeDefinition[]
  addDefinition: (definition: AttributeDefinition) => void
  updateDefinition: (definition: AttributeDefinition) => void
  reorderDefinition: (id: string, direction: -1 | 1) => void
  removeDefinition: (id: string) => void
}

export const useAttributeStore = create<AttributeState>()(
  persist(
    (set) => ({
      definitions: seedAttributeDefinitions,
      addDefinition: (definition) => set((state) => ({ definitions: [...state.definitions, definition] })),
      updateDefinition: (definition) => set((state) => ({ definitions: state.definitions.map((item) => item.id === definition.id ? definition : item) })),
      reorderDefinition: (id, direction) => set((state) => {
        const ordered = [...state.definitions].sort((a,b) => a.sortOrder - b.sortOrder)
        const index = ordered.findIndex((item) => item.id === id)
        const target = index + direction
        if (index < 0 || target < 0 || target >= ordered.length) return state
        ;[ordered[index], ordered[target]] = [ordered[target], ordered[index]]
        return { definitions: ordered.map((item, sortOrder) => ({ ...item, sortOrder })) }
      }),
      removeDefinition: (id) => set((state) => ({ definitions: state.definitions.filter((item) => item.id !== id) })),
    }),
    { name: 'arvi-attributes', storage },
  ),
)

interface CartState {
  items: CartItem[]
  couponCode?: string
  addItem: (item: CartItem) => void
  updateQuantity: (id: string, quantity: number) => void
  removeItem: (id: string) => void
  clear: () => void
  applyCoupon: (code: string) => boolean
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item) => set((state) => {
        const existing = state.items.find((current) => current.id === item.id)
        return { items: existing ? state.items.map((current) => current.id === item.id ? { ...current, quantity: current.quantity + item.quantity } : current) : [...state.items, item] }
      }),
      updateQuantity: (id, quantity) => set((state) => ({ items: state.items.map((item) => item.id === id ? { ...item, quantity: Math.max(1, quantity) } : item) })),
      removeItem: (id) => set((state) => ({ items: state.items.filter((item) => item.id !== id) })),
      clear: () => set({ items: [], couponCode: undefined }),
      applyCoupon: (code) => {
        const valid = useCommerceAdminStore.getState().discounts.some((discount) => discount.active && discount.code === code.trim().toUpperCase())
        if (valid) set({ couponCode: code.trim().toUpperCase() })
        return valid
      },
    }),
    { name: 'arvi-cart', storage },
  ),
)

interface WishlistState {
  productIds: string[]
  toggle: (id: string) => void
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set) => ({
      productIds: [],
      toggle: (id) => set((state) => ({ productIds: state.productIds.includes(id) ? state.productIds.filter((value) => value !== id) : [...state.productIds, id] })),
    }),
    { name: 'arvi-wishlist', storage },
  ),
)

interface CheckoutState {
  email: string
  address?: Address
  shippingMethodId?: string
  paymentMethodId?: string
  orders: Order[]
  setEmail: (email: string) => void
  setAddress: (address: Address) => void
  setShipping: (id: string) => void
  setPayment: (id: string) => void
  addOrder: (order: Order) => void
  updateOrder: (id: string, patch: Partial<Order>) => void
}

export const useCheckoutStore = create<CheckoutState>()(
  persist(
    (set) => ({
      email: '',
      orders: seedOrders,
      setEmail: (email) => set({ email }),
      setAddress: (address) => set({ address }),
      setShipping: (shippingMethodId) => set({ shippingMethodId }),
      setPayment: (paymentMethodId) => set({ paymentMethodId }),
      addOrder: (order) => set((state) => ({ orders: [order, ...state.orders] })),
      updateOrder: (id, patch) => set((state) => ({ orders: state.orders.map((order) => order.id === id ? { ...order, ...patch } : order) })),
    }),
    { name: 'arvi-checkout', storage },
  ),
)

interface CommerceAdminState {
  categories: Category[]
  collections: Collection[]
  customers: Customer[]
  discounts: Discount[]
  paymentMethods: PaymentMethod[]
  shippingMethods: ShippingMethod[]
  upsertCategory: (category: Category) => void
  removeCategory: (id: string) => void
  reorderCategory: (id: string, direction: -1 | 1) => void
  upsertCollection: (collection: Collection) => void
  removeCollection: (id: string) => void
  updateCustomer: (id: string, patch: Partial<Customer>) => void
  upsertDiscount: (discount: Discount) => void
  removeDiscount: (id: string) => void
  updatePaymentMethod: (id: string, patch: Partial<PaymentMethod>) => void
  upsertShippingMethod: (method: ShippingMethod) => void
  removeShippingMethod: (id: string) => void
}

export const useCommerceAdminStore = create<CommerceAdminState>()(
  persist(
    (set) => ({
      categories: seedCategories,
      collections: seedCollections,
      customers: seedCustomers,
      discounts: seedDiscounts,
      paymentMethods: seedPaymentMethods,
      shippingMethods: seedShippingMethods,
      upsertCategory: (category) => set((state) => ({
        categories: state.categories.some((item) => item.id === category.id)
          ? state.categories.map((item) => item.id === category.id ? category : item)
          : [...state.categories, category],
      })),
      removeCategory: (id) => set((state) => ({ categories: state.categories.filter((item) => item.id !== id) })),
      reorderCategory: (id, direction) => set((state) => {
        const ordered = [...state.categories].sort((a, b) => a.sortOrder - b.sortOrder)
        const index = ordered.findIndex((item) => item.id === id)
        const target = index + direction
        if (index < 0 || target < 0 || target >= ordered.length) return state
        ;[ordered[index], ordered[target]] = [ordered[target], ordered[index]]
        return { categories: ordered.map((item, sortOrder) => ({ ...item, sortOrder })) }
      }),
      upsertCollection: (collection) => set((state) => ({
        collections: state.collections.some((item) => item.id === collection.id)
          ? state.collections.map((item) => item.id === collection.id ? collection : item)
          : [...state.collections, collection],
      })),
      removeCollection: (id) => set((state) => ({ collections: state.collections.filter((item) => item.id !== id) })),
      updateCustomer: (id, patch) => set((state) => ({ customers: state.customers.map((item) => item.id === id ? { ...item, ...patch } : item) })),
      upsertDiscount: (discount) => set((state) => ({
        discounts: state.discounts.some((item) => item.id === discount.id)
          ? state.discounts.map((item) => item.id === discount.id ? discount : item)
          : [discount, ...state.discounts],
      })),
      removeDiscount: (id) => set((state) => ({ discounts: state.discounts.filter((item) => item.id !== id) })),
      updatePaymentMethod: (id, patch) => set((state) => ({ paymentMethods: state.paymentMethods.map((item) => item.id === id ? { ...item, ...patch } : item) })),
      upsertShippingMethod: (method) => set((state) => ({
        shippingMethods: state.shippingMethods.some((item) => item.id === method.id)
          ? state.shippingMethods.map((item) => item.id === method.id ? method : item)
          : [...state.shippingMethods, method],
      })),
      removeShippingMethod: (id) => set((state) => ({ shippingMethods: state.shippingMethods.filter((item) => item.id !== id) })),
    }),
    { name: 'arvi-commerce-admin', storage },
  ),
)

interface ContentState {
  pages: StaticPage[]
  faqs: FAQ[]
  testimonials: Testimonial[]
  announcement: string
  footerColumns: Array<{ id: string; title: string; links: Array<{ label: string; href: string }> }>
  upsertPage: (page: StaticPage) => void
  removePage: (id: string) => void
  upsertFaq: (faq: FAQ) => void
  removeFaq: (id: string) => void
  upsertTestimonial: (testimonial: Testimonial) => void
  removeTestimonial: (id: string) => void
  setAnnouncement: (announcement: string) => void
  setFooterColumns: (columns: ContentState['footerColumns']) => void
}

export const useContentStore = create<ContentState>()(
  persist(
    (set) => ({
      pages: seedStaticPages,
      faqs: seedFaqs,
      testimonials: seedTestimonials,
      announcement: 'Complimentary standard delivery on orders over ₹5,000',
      footerColumns: [
        { id: 'footer-shop', title: 'Shop', links: [{ label: 'All products', href: '/products' }, { label: 'New & Noted', href: '/collections/new-noted' }] },
        { id: 'footer-help', title: 'Help', links: [{ label: 'Contact', href: '/contact' }, { label: 'Shipping', href: '/shipping-policy' }] },
      ],
      upsertPage: (page) => set((state) => ({ pages: state.pages.some((item) => item.id === page.id) ? state.pages.map((item) => item.id === page.id ? page : item) : [...state.pages, page] })),
      removePage: (id) => set((state) => ({ pages: state.pages.filter((item) => item.id !== id) })),
      upsertFaq: (faq) => set((state) => ({ faqs: state.faqs.some((item) => item.id === faq.id) ? state.faqs.map((item) => item.id === faq.id ? faq : item) : [...state.faqs, faq] })),
      removeFaq: (id) => set((state) => ({ faqs: state.faqs.filter((item) => item.id !== id) })),
      upsertTestimonial: (testimonial) => set((state) => ({ testimonials: state.testimonials.some((item) => item.id === testimonial.id) ? state.testimonials.map((item) => item.id === testimonial.id ? testimonial : item) : [...state.testimonials, testimonial] })),
      removeTestimonial: (id) => set((state) => ({ testimonials: state.testimonials.filter((item) => item.id !== id) })),
      setAnnouncement: (announcement) => set({ announcement }),
      setFooterColumns: (footerColumns) => set({ footerColumns }),
    }),
    { name: 'arvi-content', storage },
  ),
)

interface ReviewState {
  reviews: Array<{ id: string; productId: string; customerId: string; rating: number; title: string; body: string; createdAt: string }>
  addReview: (review: ReviewState['reviews'][number]) => void
}

export const useReviewStore = create<ReviewState>()(
  persist(
    (set) => ({
      reviews: [],
      addReview: (review) => set((state) => ({ reviews: [review, ...state.reviews] })),
    }),
    { name: 'arvi-reviews', storage },
  ),
)

interface ToastState {
  messages: Array<{ id: string; message: string; tone: 'success' | 'error' }>
  show: (message: string, tone?: 'success' | 'error') => void
  dismiss: (id: string) => void
}

export const useToastStore = create<ToastState>((set, get) => ({
  messages: [],
  show: (message, tone = 'success') => {
    const id = crypto.randomUUID()
    set((state) => ({ messages: [...state.messages, { id, message, tone }] }))
    window.setTimeout(() => get().dismiss(id), 3500)
  },
  dismiss: (id) => set((state) => ({
    messages: state.messages.filter((item) => item.id !== id),
  })),
}))
