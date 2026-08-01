# Theme Editor API Contract

Base URL: `/api/v1`

Theme configuration is store-scoped. The current backend derives the store from the authenticated
admin session and requires `theme.update` or the `*` permission. Requests use HTTP-only auth cookies.
Mutations require the `X-CSRF-Token` header obtained from `GET /auth/csrf`.

## Theme data

```json
{
  "primary": "#0D5C4D",
  "secondary": "#C49A5A",
  "accent": "#C65D3A",
  "sage": "#6E7F6A",
  "navy": "#1E3A5F",
  "terracotta": "#C65D3A",
  "warmGray": "#D9D4C7",
  "background": "#FAF8F2",
  "surface": "#FFFFFF",
  "textPrimary": "#1F1F1F",
  "textMuted": "#66706B",
  "border": "#D9D4C7",
  "success": "#237A57",
  "warning": "#A66B1F",
  "error": "#B7443E",
  "headingFont": "Georgia, serif",
  "bodyFont": "Inter, ui-sans-serif, system-ui, sans-serif",
  "fontScale": 1,
  "buttonStyle": "solid",
  "buttonRadius": 2,
  "cardRadius": 4,
  "inputRadius": 2,
  "shadowLevel": "soft",
  "containerWidth": 1360,
  "productCardStyle": "minimal",
  "headerStyle": "classic",
  "footerStyle": "columns"
}
```

All colors are six-digit hex values. Supported enums:

- `buttonStyle`: `solid | outline`
- `shadowLevel`: `none | soft | medium`
- `productCardStyle`: `minimal | bordered | elevated`
- `headerStyle`: `classic | centered | compact`
- `footerStyle`: `columns | minimal`

## Admin endpoints

### Get saved draft

`GET /admin/config/theme/draft`

Response data:

```json
{
  "resource": "theme",
  "data": { "primary": "#0D5C4D" },
  "currentVersion": 2,
  "updatedAt": "2026-08-01T12:00:00.000Z"
}
```

### Save/replace draft

`PUT /admin/config/theme/draft`

Request body wraps the complete Theme data object:

```json
{
  "data": {
    "primary": "#0D5C4D",
    "secondary": "#C49A5A"
  }
}
```

The frontend sends every Theme data field shown above. Saving does not change the public storefront.

### Publish draft

`POST /admin/config/theme/publish`

Request body: `{}`. The saved draft becomes the published theme and an immutable version is created.

### Version history

`GET /admin/config/theme/versions?page=1&pageSize=20`

Returns version records in `data` and pagination in `meta`.

### Roll back

`POST /admin/config/theme/rollback/:versionId`

Request body: `{}`. The selected version becomes both draft and published configuration, recorded as
a new rollback version.

## Storefront endpoint

`GET /storefront/config` with `X-Store-Slug: <store-slug>` returns the published configuration. Theme
data is available at `data.theme.data`; drafts are never exposed publicly.

## Multi-store requirement

The current admin configuration endpoints do not accept a store identifier; they use
`request.auth.storeId`. A platform `SUPER_ADMIN` therefore needs a store-bound session to edit a
theme. To edit any store directly from the store list, the backend needs an explicit tenant-targeting
contract, preferably `/admin/stores/:storeId/config/theme/...`, with SUPER_ADMIN authorization and
tenant-safe `404` behavior.
