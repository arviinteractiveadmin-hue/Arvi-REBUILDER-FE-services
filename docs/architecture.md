# Architecture

## Runtime boundaries

The application is a single Vite bundle with two route trees:

- `StorefrontLayout` owns public commerce and customer account experiences.
- `AdminLayout` owns store management and configuration.

Both consume the same domain models. This prevents editor fields from drifting from the
storefront renderer.

The two route trees intentionally have different theme scopes. `ThemeProvider` publishes
tenant tokens at the document root for the storefront. `AdminLayout` and the admin login
apply the fixed `adminThemeVariables` from `src/config/admin.ts`, so tenant colour, font,
radius, and surface changes cannot restyle the **ARVI INTERACTIVE** console.

## State ownership

Zustand owns browser-local application state:

- authentication identity
- published and draft tenant configuration
- catalog and attribute definitions
- cart and wishlist
- checkout selections and simulated orders

TanStack Query is installed at the application boundary and is intended for remote server
state. The current mock service is deliberately isolated so queries and mutations can
replace direct store reads without redesigning route components.

Component-local state owns drawers, modals, search input, form drafts, and device preview.

## Publishing

Theme, navigation, and homepage configuration use independent `draft` and `published`
values. An editor updates the draft. A publish action atomically replaces the active
configuration. A production API should add immutable versions, optimistic concurrency,
preview tokens, audit metadata, and rollback.

## Tenant resolution

The demo has one seeded tenant. Production should resolve a tenant from a verified host
mapping at application bootstrap, return a tenant-safe public configuration document, and
scope every authenticated request by server-derived tenant identity. The browser must not
be trusted to supply authorization scope.

## Error handling

The root error boundary handles unexpected render failures. Forms expose field validation,
mock async flows surface failure messages, unknown routes render a 404, and catalog views
include empty states. Production adapters should normalize transport errors into
`ApiError`.

The mock card path can deterministically exercise payment failure handling by using a
number ending in `0000`. It never sends or stores real payment data.

## Accessibility and navigation

`RouteExperience` maintains route-specific document titles, a polite live-region
announcement, a keyboard-visible skip link, and main-landmark focus after navigation.
Both route layouts provide the shared `#main-content` target.

Modal and drawer primitives share `useAccessibleDialog`, which contains keyboard focus,
supports Escape dismissal, locks background scrolling, and restores focus to the trigger.
An online-status listener provides a live offline notice while retaining browser-local
configuration and cart data.
