import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const baseURL = process.env.BASE_URL ?? 'http://127.0.0.1:4173'
const executablePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const outputDir = 'artifacts/visual'
await mkdir(outputDir, { recursive: true })

const browser = await chromium.launch({ executablePath, headless: true })
const errors = []

async function installApiMocks(page) {
  const fashionId = '35d48074-a0d5-42c2-a2a2-d88f389744af'
  const electronicsId = 'bdac1cc4-62fb-4f36-a9d4-985d8353b7fd'
  const stores = [
    {
      id: fashionId, slug: 'fashion-store', status: 'ACTIVE', name: 'ARVI Fashion', logoText: 'ARVI FASHION',
      description: 'Development fashion storefront', logoUrl: null, faviconUrl: null,
      email: 'fashion@example.com', supportPhone: '+91-9000000001', currency: 'INR',
      country: 'IN', language: 'en', timezone: 'Asia/Kolkata',
      address: { line1: 'Anna Salai', city: 'Chennai', state: 'Tamil Nadu', postalCode: '600018', country: 'IN' },
      socialLinks: {}, maintenanceMode: false, customDomain: null,
    },
    {
      id: electronicsId, slug: 'electronics-store', status: 'ACTIVE', name: 'ARVI Electronics', logoText: 'ARVI ELECTRONICS',
      description: 'Reliable technology for work and home.', logoUrl: null, faviconUrl: null,
      email: 'electronics@example.com', supportPhone: '+91-9000000002', currency: 'INR',
      country: 'IN', language: 'en', timezone: 'Asia/Kolkata',
      address: { line1: 'Mount Road', city: 'Chennai', state: 'Tamil Nadu', postalCode: '600002', country: 'IN' },
      socialLinks: {}, maintenanceMode: false, customDomain: null,
    },
  ]
  await page.route('**/api/v1/auth/session', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        data: {
          session: {
            id: 'admin-1', type: 'ADMIN', storeId: fashionId, email: 'admin@example.com',
            firstName: 'Arvi', lastName: 'ADMIN', roles: ['STORE_ADMIN'], permissions: ['*'],
          },
        },
      }),
    })
  })
  await page.route(/\/api\/v1\/admin\/stores(?:\?.*)?$/, async (route) => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ data: stores, meta: { page: 1, pageSize: 20, total: stores.length } }) })
  })
  await page.route(/\/api\/v1\/admin\/stores\/[^/?]+$/, async (route) => {
    const selected = route.request().url().includes(electronicsId) ? stores[1] : stores[0]
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ data: selected, message: 'Store retrieved successfully' }) })
  })
  await page.route('**/api/v1/admin/config/theme/draft', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        data: { resource: 'theme', data: {}, currentVersion: 0, updatedAt: null },
      }),
    })
  })
  await page.route('**/api/v1/storefront/*/config/store', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        data: {
          id: fashionId, slug: 'fashion-store', status: 'ACTIVE', name: 'ARVI Fashion', logoText: 'ARVI FASHION',
          description: 'Development fashion storefront', logoUrl: null, faviconUrl: null,
          email: 'fashion@example.com', supportPhone: '+91-9000000001', currency: 'INR',
          country: 'IN', language: 'en', timezone: 'Asia/Kolkata',
          address: { city: 'Chennai', state: 'Tamil Nadu', country: 'IN' }, socialLinks: {},
          maintenanceMode: false,
        },
      }),
    })
  })
}

async function check(name, path, width, height = 900) {
  const page = await browser.newPage({ viewport: { width, height } })
  await installApiMocks(page)
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`${name}: ${message.text()}`)
  })
  page.on('pageerror', (error) => errors.push(`${name}: ${error.message}`))
  await page.goto(`${baseURL}${path}`, { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(400)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  if (overflow > 1) throw new Error(`${name} has ${overflow}px horizontal overflow`)
  await page.screenshot({ path: `${outputDir}/${name}.png`, fullPage: true })
  await page.close()
}

for (const width of [375, 768, 1024, 1440]) {
  await check(`home-${width}`, '/', width)
}
await check('catalog-mobile', '/products?sort=price-asc&stock=in-stock', 375)
await check('product-desktop', '/products/sculpted-leather-tote', 1024)

const admin = await browser.newPage({ viewport: { width: 1440, height: 950 } })
await installApiMocks(admin)
admin.on('console', (message) => {
  if (message.type() === 'error') errors.push(`admin: ${message.text()}`)
})
await admin.addInitScript(() => {
  localStorage.setItem('arvi-auth', JSON.stringify({
    state: { admin: { id: 'admin-1', name: 'ARVI Interactive', email: 'admin@example.com' }, customer: null },
    version: 2,
  }))
})
await admin.goto(`${baseURL}/admin/dashboard`, { waitUntil: 'domcontentloaded' })
await admin.getByRole('heading', { name: /Good afternoon/i }).waitFor()
await admin.screenshot({ path: `${outputDir}/admin-dashboard-1440.png`, fullPage: true })
const adminOverflow = await admin.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
if (adminOverflow > 1) throw new Error(`admin dashboard has ${adminOverflow}px horizontal overflow`)
await admin.goto(`${baseURL}/admin/stores`, { waitUntil: 'domcontentloaded' })
await admin.getByRole('heading', { name: 'Stores' }).waitFor()
await admin.getByRole('button', { name: 'Create store' }).waitFor()
await admin.getByLabel('Active store', { exact: true }).selectOption({ label: 'ARVI Electronics' })
await admin.screenshot({ path: `${outputDir}/admin-stores-1440.png`, fullPage: true })
await admin.goto(`${baseURL}/admin/store`, { waitUntil: 'domcontentloaded' })
await admin.getByText('Business details for ARVI Electronics are reflected across its storefront.').waitFor()
await admin.setViewportSize({ width: 768, height: 900 })
await admin.goto(`${baseURL}/admin/theme`, { waitUntil: 'domcontentloaded' })
await admin.getByRole('heading', { name: 'Theme editor' }).waitFor()
await admin.screenshot({ path: `${outputDir}/admin-theme-768.png`, fullPage: true })
await admin.setViewportSize({ width: 375, height: 812 })
await admin.goto(`${baseURL}/admin/dashboard`, { waitUntil: 'domcontentloaded' })
await admin.getByRole('heading', { name: /Good afternoon/i }).waitFor()
await admin.getByRole('button', { name: 'Open admin navigation' }).click()
await admin.screenshot({ path: `${outputDir}/admin-mobile-navigation-375.png`, fullPage: true })
await admin.getByRole('button', { name: 'Close', exact: true }).click()
await admin.goto(`${baseURL}/admin/stores`, { waitUntil: 'domcontentloaded' })
await admin.getByRole('heading', { name: 'Stores' }).waitFor()
const storesOverflow = await admin.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
if (storesOverflow > 1) throw new Error(`admin stores has ${storesOverflow}px horizontal overflow`)
await admin.screenshot({ path: `${outputDir}/admin-stores-375.png`, fullPage: true })
await admin.close()

const flow = await browser.newPage({ viewport: { width: 1024, height: 900 } })
await installApiMocks(flow)
flow.on('console', (message) => {
  if (message.type() === 'error') errors.push(`checkout flow: ${message.text()}`)
})
flow.on('pageerror', (error) => errors.push(`checkout flow: ${error.message}`))
await flow.goto(`${baseURL}/products/sculpted-leather-tote`, { waitUntil: 'domcontentloaded' })
await flow.getByRole('heading', { name: 'Sculpted Leather Tote' }).waitFor()
await flow.getByRole('button', { name: 'Olive', exact: true }).click()
await flow.getByRole('button', { name: /Add to bag/i }).click()
await flow.goto(`${baseURL}/cart`, { waitUntil: 'domcontentloaded' })
await flow.getByRole('heading', { name: /Shopping bag/i }).waitFor()
await flow.getByLabel('Coupon code').fill('WELCOME10')
await flow.getByRole('button', { name: 'Apply' }).click()
await flow.getByRole('link', { name: 'Proceed to checkout' }).click()
await flow.getByRole('heading', { name: 'Checkout' }).waitFor()
await flow.getByLabel('First name').fill('Maya')
await flow.getByLabel('Last name').fill('Iyer')
await flow.getByLabel('Street address').fill('12 Residency Road')
await flow.getByLabel('City').fill('Bengaluru')
await flow.getByLabel('State').fill('Karnataka')
await flow.getByLabel('Postcode').fill('560025')
await flow.getByLabel('Phone').fill('9876543210')
await flow.getByRole('button', { name: 'Continue' }).click()
await flow.getByRole('button', { name: 'Continue' }).click()
await flow.getByRole('button', { name: 'Continue' }).click()
await flow.getByText('UPI', { exact: true }).click()
await flow.getByRole('button', { name: 'Review order' }).click()
await flow.getByLabel(/I agree to the terms/i).check()
await flow.getByRole('button', { name: /Place mock order/i }).click()
await flow.getByRole('heading', { name: /Thank you/i }).waitFor()
await flow.screenshot({ path: `${outputDir}/checkout-success-1024.png`, fullPage: true })
await flow.close()

await browser.close()
if (errors.length) throw new Error(`Browser console errors:\n${errors.join('\n')}`)
console.log('Responsive, multi-store, and commerce-flow checks passed: 12 screenshots, no horizontal overflow or console errors.')
