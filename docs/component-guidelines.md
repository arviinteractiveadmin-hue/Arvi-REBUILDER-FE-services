# Component Guidelines

- Keep domain types in `src/types`; component props describe presentation only.
- Use semantic tokens for tenant styling. Storefront tokens come from the published
  tenant theme. Admin chrome uses the fixed tokens in `src/config/admin.ts` and must not
  inherit storefront theme changes.
- Use buttons for actions and links for navigation.
- Icon-only controls require accessible labels and tooltips through `title`.
- Keep form labels visible, errors adjacent to fields, and focus rings unobscured.
- Drawers and modals use `useAccessibleDialog` for dialog semantics, initial focus,
  keyboard focus containment, Escape dismissal, scroll locking, and trigger-focus
  restoration. New overlays must reuse this behavior.
- Every route layout exposes `#main-content`. `RouteExperience` updates the page title,
  announces route changes, and focuses that landmark after navigation. Preserve this
  contract when adding layouts.
- Tables may scroll horizontally on narrow screens; high-frequency mobile workflows
  should use purpose-built card lists when row comparison is not required.
- Reusable commerce components must accept full domain entities or explicit view models,
  never read unrelated page-local state.
- Test business rules and user-critical boundaries. Avoid snapshots that only record
  markup structure.
- Add a new homepage section by extending the section union, renderer, editor field
  schema, default content, and validation together.
