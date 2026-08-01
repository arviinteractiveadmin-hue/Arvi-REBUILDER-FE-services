import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useConfigStore } from '../stores'
import { adminIdentity } from '../config/admin'

const routeNames: Record<string, string> = {
  '/': 'Home',
  '/products': 'Products',
  '/categories': 'Categories',
  '/search': 'Search',
  '/cart': 'Shopping bag',
  '/checkout': 'Checkout',
  '/checkout/payment': 'Payment',
  '/login': 'Sign in',
  '/register': 'Create account',
  '/forgot-password': 'Reset password',
  '/account': 'Account',
  '/account/profile': 'Profile',
  '/account/addresses': 'Addresses',
  '/account/orders': 'Orders',
  '/account/wishlist': 'Wishlist',
  '/account/reviews': 'Reviews',
  '/about': 'About',
  '/contact': 'Contact',
  '/faq': 'FAQs',
  '/privacy-policy': 'Privacy policy',
  '/terms-and-conditions': 'Terms and conditions',
  '/shipping-policy': 'Shipping policy',
  '/return-policy': 'Return policy',
}

function getRouteName(pathname: string) {
  if (routeNames[pathname]) return routeNames[pathname]
  if (pathname.startsWith('/products/')) return 'Product details'
  if (pathname.startsWith('/categories/')) return 'Category'
  if (pathname.startsWith('/collections/')) return 'Collection'
  if (pathname.startsWith('/order-success/')) return 'Order confirmed'
  if (pathname.startsWith('/account/orders/')) return 'Order details'
  if (pathname.startsWith('/admin/products/')) return pathname.endsWith('/new') ? 'New product' : 'Edit product'
  if (pathname.startsWith('/admin/orders/')) return 'Order details'
  if (pathname.startsWith('/admin/customers/')) return 'Customer details'
  if (pathname.startsWith('/admin/')) {
    return pathname
      .replace('/admin/', '')
      .split('/')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ')
  }
  return 'Page not found'
}

export function RouteExperience() {
  const { pathname } = useLocation()
  const storeName = useConfigStore((state) => state.store.name)
  const routeName = getRouteName(pathname)

  useEffect(() => {
    document.title =
      pathname === '/'
        ? storeName
        : pathname.startsWith('/admin/')
          ? `${routeName} | ${adminIdentity.displayName}`
          : `${routeName} | ${storeName}`
    const focusTimer = window.setTimeout(() => {
      document.querySelector<HTMLElement>('#main-content')?.focus()
    }, 0)
    return () => window.clearTimeout(focusTimer)
  }, [pathname, routeName, storeName])

  return (
    <>
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-[100] -translate-y-24 bg-[var(--color-text-primary)] px-4 py-2 text-sm font-semibold text-white transition focus:translate-y-0"
      >
        Skip to main content
      </a>
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {routeName} page loaded
      </p>
    </>
  )
}

export function OfflineNotice() {
  const [online, setOnline] = useState(() => navigator.onLine)

  useEffect(() => {
    const handleOnline = () => setOnline(true)
    const handleOffline = () => setOnline(false)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  if (online) return null
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-[80] bg-[var(--color-warning)] px-4 py-2 text-center text-sm font-semibold text-white"
      role="status"
    >
      You are offline. Saved local data remains available, but simulated API actions may fail.
    </div>
  )
}
