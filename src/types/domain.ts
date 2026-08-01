export type ID = string
export type Money = { amount: number; currency: string }
export type EntityStatus = 'draft' | 'active' | 'archived'

export interface ApiResponse<T> {
  data: T
  message?: string
  meta?: { page: number; pageSize: number; total: number }
}

export interface ApiError {
  code: 'VALIDATION' | 'NOT_FOUND' | 'SERVER' | 'UNAUTHORIZED'
  message: string
  fieldErrors?: Record<string, string>
}

export interface StoreConfig {
  id: ID
  slug: string
  name: string
  description: string
  logoText: string
  logoUrl?: string
  faviconUrl?: string
  contactEmail: string
  supportPhone: string
  address: string
  currency: string
  language: string
  timezone: string
  country: string
  socialLinks: Record<string, string>
  status: 'open' | 'closed'
  maintenanceMode: boolean
}

export type ThemePresetId = 'timeless' | 'premium' | 'warm' | 'elegant' | 'modern' | 'minimal'

export interface ThemeConfig {
  primary: string
  secondary: string
  accent: string
  sage: string
  navy: string
  terracotta: string
  warmGray: string
  background: string
  surface: string
  textPrimary: string
  textMuted: string
  border: string
  success: string
  warning: string
  error: string
  headingFont: string
  bodyFont: string
  fontScale: number
  buttonStyle: 'solid' | 'outline'
  buttonRadius: number
  cardRadius: number
  inputRadius: number
  shadowLevel: 'none' | 'soft' | 'medium'
  containerWidth: number
  productCardStyle: 'minimal' | 'bordered' | 'elevated'
  headerStyle: 'classic' | 'centered' | 'compact'
  footerStyle: 'columns' | 'minimal'
}

export interface ThemePreset {
  id: ThemePresetId
  name: string
  description: string
  config: ThemeConfig
}

export type LinkType = 'home' | 'category' | 'collection' | 'product' | 'page' | 'external'

export interface NavigationItem {
  id: ID
  label: string
  linkType: LinkType
  href: string
  enabled: boolean
  children?: NavigationItem[]
}

export interface NavigationMenu {
  id: ID
  name: string
  location: 'header' | 'footer'
  items: NavigationItem[]
}

export type HomepageSectionType =
  | 'hero'
  | 'category-grid'
  | 'featured-products'
  | 'new-arrivals'
  | 'promotional-banner'
  | 'image-with-text'
  | 'text'
  | 'brands'
  | 'testimonials'
  | 'newsletter'
  | 'custom'

export interface HomepageSection {
  id: ID
  type: HomepageSectionType
  title: string
  subtitle?: string
  description?: string
  image?: string
  link?: string
  linkLabel?: string
  productIds?: ID[]
  categoryIds?: ID[]
  background?: 'default' | 'surface' | 'dark' | 'accent'
  alignment?: 'left' | 'center'
  columns?: 2 | 3 | 4 | 5
  visible: boolean
  sortOrder: number
}

export interface ProductImage {
  id: ID
  url: string
  alt: string
  primary?: boolean
}

export interface ProductOption {
  code: string
  name: string
  values: string[]
  required: boolean
}

export interface ProductAttribute {
  code: string
  name: string
  value: string | number | boolean | string[]
}

export interface ProductVariant {
  id: ID
  sku: string
  optionValues: Record<string, string>
  price: number
  stock: number
}

export type AttributeInputType =
  | 'text'
  | 'number'
  | 'dropdown'
  | 'multi-select'
  | 'colour'
  | 'boolean'
  | 'date'

export interface AttributeDefinition {
  id: ID
  name: string
  code: string
  inputType: AttributeInputType
  required: boolean
  createsVariants: boolean
  filterable: boolean
  visibleOnProduct: boolean
  allowedValues: string[]
  sortOrder: number
}

export interface Product {
  id: ID
  slug: string
  name: string
  sku: string
  shortDescription: string
  description: string
  brand: string
  categoryId: ID
  collectionIds: ID[]
  images: ProductImage[]
  price: number
  compareAtPrice?: number
  costPrice?: number
  taxStatus: 'taxable' | 'exempt'
  stock: number
  lowStockThreshold: number
  rating: number
  reviewCount: number
  badge?: string
  tags: string[]
  options: ProductOption[]
  variants: ProductVariant[]
  attributes: ProductAttribute[]
  weight?: number
  dimensions?: string
  seoTitle: string
  seoDescription: string
  status: EntityStatus
  featured: boolean
  createdAt: string
  sales: number
}

export interface Category {
  id: ID
  slug: string
  name: string
  description: string
  image: string
  banner?: string
  parentId?: ID
  active: boolean
  sortOrder: number
}

export interface Collection {
  id: ID
  slug: string
  name: string
  description: string
  image: string
  type: 'manual' | 'rule-based'
  productIds: ID[]
  active: boolean
  banner?: string
  seoTitle?: string
  seoDescription?: string
  ruleDescription?: string
}

export interface CartItem {
  id: ID
  productId: ID
  variantId?: ID
  name: string
  image: string
  price: number
  quantity: number
  selectedOptions: Record<string, string>
}

export interface Cart {
  items: CartItem[]
  couponCode?: string
}

export interface Address {
  id: ID
  label: string
  firstName: string
  lastName: string
  line1: string
  line2?: string
  city: string
  region: string
  postalCode: string
  country: string
  phone: string
  isDefault?: boolean
}

export interface Customer {
  id: ID
  name: string
  email: string
  phone: string
  status: 'active' | 'blocked'
  addresses: Address[]
  tags: string[]
  totalSpent: number
  joinedAt: string
}

export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'returned'

export interface OrderItem {
  id: ID
  productId: ID
  name: string
  image: string
  quantity: number
  unitPrice: number
  selectedOptions: Record<string, string>
}

export interface Order {
  id: ID
  customerId: ID
  customerName: string
  email: string
  items: OrderItem[]
  shippingAddress: Address
  status: OrderStatus
  paymentStatus: 'pending' | 'paid' | 'refunded' | 'failed'
  paymentMethod: string
  subtotal: number
  discount: number
  shipping: number
  tax: number
  total: number
  createdAt: string
  estimatedDelivery: string
  internalNotes?: string
}

export interface PaymentMethod {
  id: ID
  type: 'upi' | 'card' | 'net-banking' | 'wallet' | 'cod' | 'emi'
  name: string
  description: string
  enabled: boolean
  sortOrder: number
  testMode: boolean
}

export interface ShippingMethod {
  id: ID
  name: string
  description: string
  charge: number
  freeThreshold?: number
  estimatedDays: string
  enabled: boolean
}

export interface Discount {
  id: ID
  code: string
  type: 'percentage' | 'fixed' | 'free-shipping' | 'bogo'
  value: number
  minimumPurchase: number
  startsAt: string
  endsAt: string
  usageLimit?: number
  perCustomerLimit?: number
  active: boolean
  appliesTo?: 'all' | 'products' | 'categories' | 'collections'
  targetIds?: ID[]
}

export interface StaticPage {
  id: ID
  title: string
  slug: string
  content: string
  seoTitle: string
  seoDescription: string
  published: boolean
}

export interface FAQ {
  id: ID
  question: string
  answer: string
}

export interface Testimonial {
  id: ID
  name: string
  role: string
  quote: string
  rating: number
}

export interface AdminUser {
  id: ID
  name: string
  email: string
  role: 'owner' | 'manager' | 'editor'
}
