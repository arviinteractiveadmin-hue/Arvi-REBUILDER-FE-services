import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { ErrorBoundary } from './ErrorBoundary'
import { AdminRoute, CustomerRoute } from './RouteGuards'
import { StorefrontLayout } from '../layouts/StorefrontLayout'
import { AdminLayout } from '../layouts/AdminLayout'
import { Button, Spinner } from '../components/ui'
import { Link } from 'react-router-dom'
import { ToastViewport } from '../components/ui/ToastViewport'
import { OfflineNotice, RouteExperience } from './RouteExperience'

const HomePage = lazy(() => import('../pages/storefront/HomePage').then((module) => ({ default: module.HomePage })))
const CatalogPage = lazy(() => import('../pages/storefront/CatalogPage').then((module) => ({ default: module.CatalogPage })))
const ProductDetailsPage = lazy(() => import('../pages/storefront/ProductDetailsPage').then((module) => ({ default: module.ProductDetailsPage })))
const CartPage = lazy(() => import('../pages/storefront/CartPage').then((module) => ({ default: module.CartPage })))
const CheckoutPage = lazy(() => import('../pages/storefront/CheckoutPage').then((module) => ({ default: module.CheckoutPage })))
const OrderSuccessPage = lazy(() => import('../pages/storefront/OrderSuccessPage').then((module) => ({ default: module.OrderSuccessPage })))
const AccountLayout = lazy(() => import('../pages/storefront/AccountPage').then((module) => ({ default: module.AccountLayout })))
const CategoriesPage = lazy(() => import('../pages/storefront/ContentPages').then((module) => ({ default: module.CategoriesPage })))
const ContentPage = lazy(() => import('../pages/storefront/ContentPages').then((module) => ({ default: module.ContentPage })))
const SimpleAuthPage = lazy(() => import('../pages/storefront/ContentPages').then((module) => ({ default: module.SimpleAuthPage })))
const LoginPage = lazy(() => import('../pages/auth/LoginPage').then((module) => ({ default: module.LoginPage })))
const DashboardPage = lazy(() => import('../pages/admin/DashboardPage').then((module) => ({ default: module.DashboardPage })))
const StoresPage = lazy(() => import('../pages/admin/StoresPage').then((module) => ({ default: module.StoresPage })))
const StoreSettingsPage = lazy(() => import('../pages/admin/StoreSettingsPage').then((module) => ({ default: module.StoreSettingsPage })))
const ThemeEditorPage = lazy(() => import('../pages/admin/ThemeEditorPage').then((module) => ({ default: module.ThemeEditorPage })))
const NavigationBuilderPage = lazy(() => import('../pages/admin/NavigationBuilderPage').then((module) => ({ default: module.NavigationBuilderPage })))
const HomepageBuilderPage = lazy(() => import('../pages/admin/HomepageBuilderPage').then((module) => ({ default: module.HomepageBuilderPage })))
const ProductsAdminPage = lazy(() => import('../pages/admin/ProductsAdminPage').then((module) => ({ default: module.ProductsAdminPage })))
const ProductFormPage = lazy(() => import('../pages/admin/ProductFormPage').then((module) => ({ default: module.ProductFormPage })))
const GenericAdminPage = lazy(() => import('../pages/admin/ManagementPages').then((module) => ({ default: module.GenericAdminPage })))
const AttributeBuilderPage = lazy(() => import('../pages/admin/AttributeBuilderPage').then((module) => ({ default: module.AttributeBuilderPage })))
const OrderManagementPage = lazy(() => import('../pages/admin/OrderManagementPage').then((module) => ({ default: module.OrderManagementPage })))
const CategoriesAdminPage = lazy(() => import('../pages/admin/CatalogManagementPages').then((module) => ({ default: module.CategoriesAdminPage })))
const CollectionsAdminPage = lazy(() => import('../pages/admin/CatalogManagementPages').then((module) => ({ default: module.CollectionsAdminPage })))
const CustomersAdminPage = lazy(() => import('../pages/admin/CustomerDiscountPages').then((module) => ({ default: module.CustomersAdminPage })))
const DiscountsAdminPage = lazy(() => import('../pages/admin/CustomerDiscountPages').then((module) => ({ default: module.DiscountsAdminPage })))
const ContentAdminPage = lazy(() => import('../pages/admin/ContentAdminPage').then((module) => ({ default: module.ContentAdminPage })))
const PaymentsAdminPage = lazy(() => import('../pages/admin/FulfillmentSettingsPages').then((module) => ({ default: module.PaymentsAdminPage })))
const ShippingAdminPage = lazy(() => import('../pages/admin/FulfillmentSettingsPages').then((module) => ({ default: module.ShippingAdminPage })))

export function App() {
  return <ErrorBoundary><RouteExperience /><OfflineNotice /><Suspense fallback={<RouteLoader />}><Routes>
    <Route element={<StorefrontLayout />}>
      <Route index element={<HomePage />} />
      <Route path="products" element={<CatalogPage />} />
      <Route path="products/:slug" element={<ProductDetailsPage />} />
      <Route path="categories" element={<CategoriesPage />} />
      <Route path="categories/:slug" element={<CatalogPage mode="category" />} />
      <Route path="collections/:slug" element={<CatalogPage mode="collection" />} />
      <Route path="search" element={<CatalogPage mode="search" />} />
      <Route path="cart" element={<CartPage />} />
      <Route path="checkout" element={<CheckoutPage />} />
      <Route path="checkout/payment" element={<CheckoutPage />} />
      <Route path="order-success/:orderId" element={<OrderSuccessPage />} />
      <Route path="login" element={<LoginPage />} />
      <Route path="register" element={<SimpleAuthPage type="register" />} />
      <Route path="forgot-password" element={<SimpleAuthPage type="forgot" />} />
      <Route element={<CustomerRoute />}>
        <Route path="account" element={<AccountLayout />} />
        <Route path="account/profile" element={<AccountLayout />} />
        <Route path="account/addresses" element={<AccountLayout />} />
        <Route path="account/orders" element={<AccountLayout />} />
        <Route path="account/orders/:orderId" element={<AccountLayout />} />
        <Route path="account/wishlist" element={<AccountLayout />} />
        <Route path="account/reviews" element={<AccountLayout />} />
      </Route>
      {['about', 'contact', 'faq', 'privacy-policy', 'terms-and-conditions', 'shipping-policy', 'return-policy'].map((path) => <Route key={path} path={path} element={<ContentPage />} />)}
      <Route path="404" element={<NotFoundPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Route>

    <Route path="/admin/login" element={<LoginPage admin />} />
    <Route element={<AdminRoute />}>
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="stores" element={<StoresPage />} />
        <Route path="store" element={<StoreSettingsPage />} />
        <Route path="theme" element={<ThemeEditorPage />} />
        <Route path="navigation" element={<NavigationBuilderPage />} />
        <Route path="homepage" element={<HomepageBuilderPage />} />
        <Route path="products" element={<ProductsAdminPage />} />
        <Route path="products/new" element={<ProductFormPage />} />
        <Route path="products/:productId" element={<ProductFormPage />} />
        <Route path="orders" element={<OrderManagementPage />} />
        <Route path="orders/:orderId" element={<OrderManagementPage />} />
        <Route path="categories" element={<CategoriesAdminPage />} />
        <Route path="collections" element={<CollectionsAdminPage />} />
        <Route path="customers" element={<CustomersAdminPage />} />
        <Route path="customers/:customerId" element={<CustomersAdminPage />} />
        <Route path="discounts" element={<DiscountsAdminPage />} />
        <Route path="content" element={<ContentAdminPage />} />
        <Route path="payments" element={<PaymentsAdminPage />} />
        <Route path="shipping" element={<ShippingAdminPage />} />
        <Route path="settings/attributes" element={<AttributeBuilderPage />} />
        {['settings', 'preview'].map((path) => <Route key={path} path={path} element={<GenericAdminPage />} />)}
      </Route>
    </Route>
  </Routes></Suspense><ToastViewport /></ErrorBoundary>
}

function RouteLoader() {
  return <div className="grid min-h-[50vh] place-items-center"><div className="text-center"><Spinner /><p className="mt-3 text-sm text-[var(--color-text-muted)]">Loading page…</p></div></div>
}

function NotFoundPage() {
  return <div className="container-shell grid min-h-[60vh] place-items-center py-20 text-center"><div><p className="eyebrow text-[var(--color-accent)]">404</p><h1 className="heading mt-3 text-5xl">This page is not in the collection.</h1><p className="mt-4 text-[var(--color-text-muted)]">The link may have moved or no longer exists.</p><Link to="/"><Button className="mt-6">Return home</Button></Link></div></div>
}
