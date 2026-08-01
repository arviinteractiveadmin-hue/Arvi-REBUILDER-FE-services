# Backend Integration Status

## Connected

The frontend is connected to the running Express/Prisma backend at the first available
production-shaped boundary:

```text
GET /api/v1/storefront/:storeSlug/config/store
```

`ApiBootstrap` fetches this resource with TanStack Query and a typed Axios client, maps the
backend tenant schema into `StoreConfig`, and replaces stale browser-local store identity.
The local Vite server proxies `/api` to `http://127.0.0.1:3000`.

The authentication adapter is connected to these backend routes:

```text
GET  /api/v1/auth/csrf
POST /api/v1/auth/admin/login
POST /api/v1/auth/customer/login
GET  /api/v1/auth/session
POST /api/v1/auth/logout
```

It uses credentialed HTTP-only cookie sessions and sends the backend-issued CSRF token on
mutations. Restored admin sessions map to the fixed `ARVI Interactive` identity, so storefront theme
configuration cannot change the admin brand or theme.

Environment variables:

```text
VITE_API_MODE=remote
VITE_API_BASE_URL=https://arvi-rebuilder-be-services.onrender.com/api/v1
VITE_STORE_SLUG=fashion-store
```

When remote mode is disabled, the frontend retains its complete mock implementation. When
remote mode is enabled and the backend is unavailable, a visible status message explains that
browser-local demo data is being shown.

## Multi-store Admin

The admin UI is integrated with the tenant-authorized Store Management API. It provides a header
store selector, server-driven `/admin/stores` management page, search, filtering, sorting,
pagination, SUPER_ADMIN-only creation, complete settings replacement, and immediate maintenance
mode patches:

```text
GET  /api/v1/admin/stores
POST /api/v1/admin/stores
GET  /api/v1/admin/stores/:id
PUT  /api/v1/admin/stores/:id
PATCH /api/v1/admin/stores/:id
```

All mutations use the shared CSRF helper and credentialed cookies. Backend field errors map to
their matching controls; 403 and tenant-safe 404 responses have explicit states. Mock mode keeps
the persisted local directory for offline frontend development only. Switching stores never
changes the fixed ARVI INTERACTIVE identity or theme.

The process currently listening on port `3000` predates the registered admin store router and
returns `404 Store could not be resolved` for `/api/v1/admin/stores`. Restart the backend process
before live browser verification.

## Runtime Note

The backend source, tests, and production build include the authentication routes. The process
currently listening on port `3000` was started before those routes were added and returns `404`
for `/api/v1/auth/csrf`. Restart that process before validating live sign-in in the browser.
Until then, the frontend permits the documented development account through its existing mock
fallback when the auth route is unavailable. Real backend authentication errors never fall back
to mock credentials.

## Backend Gap

These backend phases must be completed before their mock frontend boundaries can be replaced:

1. Remaining authentication screens: registration, password reset/change, and refresh handling.
2. Storefront configuration: theme, navigation, homepage drafts, publishing, and revisions.
3. Catalogue: products, variants, attributes, categories, collections, search, and filters.
4. Customer features: profiles, addresses, wishlists, reviews, and customer administration.
5. Pricing and cart: server pricing, discounts, coupons, taxes, shipping quotes, and cart merge.
6. Checkout and orders: idempotency, inventory reservation, order history, transitions, invoices.
7. Payments: provider sessions, COD, verified webhooks, refunds, and reconciliation.
8. Admin operations: content, fulfilment settings, analytics, uploads, audit, and notifications.

## Integration Sequence

Keep mock services in place per domain until the matching backend resource passes its own tests
and appears in OpenAPI. Replace each domain through `src/services/api`, then move reads and
mutations to TanStack Query without changing page component contracts unnecessarily.
