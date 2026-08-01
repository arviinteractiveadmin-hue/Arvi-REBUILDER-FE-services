# Backend API Contracts

All responses should use:

```ts
type ApiResponse<T> = {
  data: T
  message?: string
  meta?: { page: number; pageSize: number; total: number }
}

type ApiError = {
  code: 'VALIDATION' | 'NOT_FOUND' | 'SERVER' | 'UNAUTHORIZED'
  message: string
  fieldErrors?: Record<string, string>
}
```

## Public storefront

```text
GET    /api/v1/storefront/:storeSlug/config/store
GET    /api/v1/storefront/:storeSlug/config/navigation
GET    /api/v1/storefront/:storeSlug/homepage
GET    /api/v1/storefront/:storeSlug/products
GET    /api/v1/storefront/:storeSlug/products/:slug
GET    /api/v1/storefront/:storeSlug/categories
GET    /api/v1/storefront/:storeSlug/categories/:slug
GET    /api/v1/storefront/:storeSlug/collections/:slug
POST   /api/v1/storefront/:storeSlug/checkout/quote
POST   /api/v1/storefront/:storeSlug/orders
GET    /api/v1/storefront/:storeSlug/orders/:id
```

Product listing accepts pagination, search, category, collection, brand, price, rating,
availability, discount, attribute, and sort query parameters.

## Authentication and accounts

```text
POST   /api/v1/storefront/:storeSlug/auth/login
POST   /api/v1/admin/auth/login
POST   /api/v1/auth/logout
POST   /api/v1/auth/password/reset
GET    /api/v1/storefront/:storeSlug/account
PATCH  /api/v1/storefront/:storeSlug/account/profile
GET    /api/v1/storefront/:storeSlug/account/orders
GET    /api/v1/storefront/:storeSlug/account/orders/:id
CRUD   /api/v1/storefront/:storeSlug/account/addresses
```

Use secure, HTTP-only session cookies with CSRF protection or an equivalent reviewed
session design. Tenant and role authorization must be enforced on the server.

## Admin

Provide CRUD plus explicit publish/unpublish operations for products, categories,
collections, discounts, content, payment methods, and shipping methods.

Configuration resources need:

```text
GET    /v1/admin/config/:resource/draft
PUT    /v1/admin/config/:resource/draft
POST   /v1/admin/config/:resource/publish
GET    /v1/admin/config/:resource/versions
POST   /v1/admin/config/:resource/rollback/:versionId
```

Use ETags or revision numbers to prevent accidental concurrent overwrite.

## Payments

The order API should create a gateway session and return gateway-safe client parameters.
Raw card numbers and CVV values must never enter this application API. Webhooks, not the
browser redirect alone, should drive final payment status.
