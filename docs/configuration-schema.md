# Configuration Schema

## Store

`StoreConfig` contains public identity, contact, locale, currency, social links, and
availability. Sensitive business or gateway credentials do not belong in this public
document.

## Theme

`ThemeConfig` maps to semantic variables:

```text
primary, secondary, accent
background, surface
textPrimary, textMuted, border
sage, navy, terracotta, warmGray
success, warning, error
headingFont, bodyFont, fontScale
buttonRadius, cardRadius, inputRadius, shadowLevel, containerWidth
productCardStyle, headerStyle, footerStyle
```

Components reference CSS variables rather than tenant-specific literal colours.
Six editable storefront presets are included: Timeless & Classic, Premium &
Sophisticated, Warm Neutrals, Elegant & Refined, Modern Classic, and Minimal & Classic.
Presets initialise the form only; every token remains independently configurable before
publishing. The ARVI INTERACTIVE theme is fixed separately and is not a storefront preset.

## Navigation

`NavigationMenu` contains ordered `NavigationItem` nodes. Each item has a stable ID, label,
link type, href, enabled state, and optional children. Server validation must restrict
unsafe URL protocols and enforce a practical nesting depth.

## Homepage

`HomepageSection` is a discriminated configuration using `type`. Shared fields include
title, copy, image, link, selected product/category IDs, background, alignment, columns,
visibility, and sort order. Storefront rendering and admin editing import this same type.

For production, split section types into stricter discriminated variants so fields such as
hero media or featured product IDs can be required per type. Validate all documents using
versioned schemas and migrate older versions during reads.

## Product attributes

`AttributeDefinition` describes reusable typed fields with allowed values, variant,
filterable, required, visibility, and order flags. `ProductOption`, `ProductVariant`, and
`ProductAttribute` store product-specific values without assuming clothing semantics.
