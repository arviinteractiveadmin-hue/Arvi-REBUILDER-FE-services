# ARVI Configurable Commerce Frontend

ARVI is a reusable multi-tenant ecommerce frontend with a customer storefront and an
admin configuration console in one React application. A store can change its identity,
complete colour system, navigation, homepage, catalog, content, fulfilment, and checkout
options without source changes.

## Stack

- React 19, TypeScript, Vite, React Router
- Tailwind CSS with semantic CSS custom properties
- Zustand persistence for local configuration and commerce state
- TanStack Query and a typed promise-based mock API boundary
- React Hook Form and Zod
- Lucide React
- Vitest, React Testing Library, ESLint, Prettier

## Run locally

```bash
npm install
npm run dev
```

Quality commands:

```bash
npm run typecheck
npm run lint
npm run test
npm run build
npm run visual
```

## Render deployment

Deploy as a Static Site with `npm ci && npm run build` and publish `dist`. Client-side routes
require a rewrite from `/*` to `/index.html`; the repository `render.yaml` includes this rule.

The default **Timeless & Classic** storefront theme uses emerald, muted gold, warm white,
charcoal, sage, navy, terracotta, and warm-grey tokens. Admin users can switch between six
storefront presets or edit every semantic colour under `/admin/theme`; publishing updates
the storefront immediately. The **ARVI INTERACTIVE** console separately uses the supplied
black, vivid-orange, warm-white, bold-sans reference theme and is never restyled by
storefront theme publishing.

## Mock credentials

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@example.com` | `Admin@123` |
| Customer | `customer@example.com` | `Customer@123` |

These credentials provide development-only simulated authentication. They do not offer
production security.

## Architecture

```text
src/
  app/                 providers, router, guards, error boundary
  components/ui/       reusable accessible controls and feedback
  config/              default tenant, theme, menu, homepage
  features/            cart, homepage, navigation, products
  layouts/             storefront and admin shells
  mocks/               multi-industry seed data
  pages/               route-level storefront, auth, and admin views
  services/mock/       typed async mock service boundary
  stores/              persisted auth, config, catalog, cart, checkout
  styles/              Tailwind and semantic design tokens
  types/               domain models independent from component props
  utils/               commerce rules, theme tokens, Zod schemas
docs/
  architecture.md
  backend-api-contracts.md
  component-guidelines.md
  configuration-schema.md
```

The published theme, navigation, and homepage configurations are separate from their
admin drafts. Publishing replaces the active persisted version, so the storefront
immediately consumes the same schema the editor modifies.

## Routes

Storefront routes include `/`, `/products`, `/products/:slug`, `/categories`,
`/categories/:slug`, `/collections/:slug`, `/search`, `/cart`, `/checkout`,
`/order-success/:orderId`, authentication, account pages, contact, FAQs, and policy pages.

Admin routes include `/admin/dashboard`, `/admin/store`, `/admin/theme`,
`/admin/navigation`, `/admin/homepage`, catalog/product editing, product attributes,
orders, customers, discounts, content, payment, shipping, settings, and preview.

## Mock data and API

The seed layer includes 30 products across fashion, home, technology, beauty, pantry,
and gifting; 6 categories; 4 collections; 10 orders; 8 customers; discounts; payment
and shipping methods; FAQs; testimonials; and static pages. Their admin pages provide
persisted browser-local CRUD, ordering, status, and publishing workflows.
`src/services/mock/api.ts` returns typed promises and is the intended replacement point
for backend adapters.

## Quality safeguards

- Route-level code splitting keeps the main production bundle bounded.
- Page titles, route announcements, skip navigation, and main-content focus are handled
  centrally.
- Shared drawers and modals contain keyboard focus, close with Escape, lock background
  scrolling, and restore trigger focus.
- An offline notice reports connectivity loss without hiding browser-local data.
- Mock card numbers ending in `0000` exercise the declined-payment error path.
- `npm run visual` checks key pages at 375, 768, 1024, and 1440 pixels and completes a
  product-to-order browser flow.

## Backend integration

The live integration slices are active in development. `ApiBootstrap` loads the seeded
`fashion-store` identity from the Express/Prisma backend through typed Axios adapters and
TanStack Query. Admin/customer sign-in and Store Management use credentialed cookie sessions and
the backend's CSRF contract. Store Management includes server-side search, status filtering,
sorting, pagination, creation, complete editing, and maintenance patches. Vite proxies `/api` to
`http://127.0.0.1:3000`, avoiding a development-only CORS exception. Configure the mode through
`.env.local` or `.env.example`.

Catalog, customer registration/recovery, checkout, orders, and admin mutations remain on the
explicit mock boundary because the backend has not implemented their complete route groups yet. See
[backend-integration-status.md](docs/backend-integration-status.md) for the endpoint gap and
sequencing. Raw card data must never enter this frontend or the application API.

## Known limitations

- Data and authentication are browser-local. Image uploads persist as data URLs rather
  than using production object storage.
- Checkout, payment, invoice, refund, rule-based collections, and analytics are simulated.
- Content uses structured fields rather than a full rich-text document editor.
- Product seed cards reuse crops from a single project-local generated retail asset.
- Local persistence is not a multi-user concurrency or audit solution.

The next development phase should add a real tenant-aware API, media storage, server-side
authorization, audit/version history for published configuration, inventory reservations,
and payment/shipping provider adapters.
