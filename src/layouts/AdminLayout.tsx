import { useEffect, useState, type ComponentType } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  BadgePercent, Boxes, Building2, ChevronLeft, ChevronRight, CircleDollarSign, CreditCard,
  ExternalLink, FileText, FolderTree, LayoutDashboard, Menu, Package, PanelTop, Search,
  Settings, ShoppingBag, Store, Tags, Truck, UsersRound,
} from 'lucide-react'
import { Drawer, IconButton } from '../components/ui'
import { cn } from '../lib/cn'
import { useAuthStore, useConfigStore } from '../stores'
import { adminIdentity, adminThemeVariables } from '../config/admin'
import { apiMode } from '../services/api/client'
import { authApi } from '../services/api/auth'
import { mapAdminStoreToConfig, storesApi } from '../services/api/stores'

type AdminLink = readonly [string, string, ComponentType<{ className?: string }>]
type AdminGroup = { label: string; items: readonly AdminLink[] }

const groups: readonly AdminGroup[] = [
  { label: 'Overview', items: [['/admin/dashboard', 'Dashboard', LayoutDashboard]] },
  { label: 'Storefront', items: [['/admin/stores', 'Stores', Building2], ['/admin/store', 'Store settings', Store], ['/admin/theme', 'Theme editor', PanelTop], ['/admin/navigation', 'Navigation', FolderTree], ['/admin/homepage', 'Homepage', Boxes], ['/admin/preview', 'Preview', Search]] },
  { label: 'Commerce', items: [['/admin/products', 'Products', Package], ['/admin/categories', 'Categories', Tags], ['/admin/collections', 'Collections', ShoppingBag], ['/admin/orders', 'Orders', CircleDollarSign], ['/admin/customers', 'Customers', UsersRound], ['/admin/discounts', 'Discounts', BadgePercent]] },
  { label: 'Operations', items: [['/admin/content', 'Content', FileText], ['/admin/payments', 'Payments', CreditCard], ['/admin/shipping', 'Shipping', Truck], ['/admin/settings', 'Settings', Settings]] },
]

export function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const admin = useAuthStore((state) => state.admin)
  const activeStore = useConfigStore((state) => state.store)
  const stores = useConfigStore((state) => state.stores)
  const selectStore = useConfigStore((state) => state.selectStore)
  const syncStores = useConfigStore((state) => state.syncStores)
  const location = useLocation()
  const current = groups.flatMap((group) => group.items).find(([href]) => location.pathname.startsWith(href))?.[1] ?? 'Admin'
  const sidebar = <AdminSidebar collapsed={collapsed} onNavigate={() => setMobileOpen(false)} />
  const directoryQuery = useQuery({
    queryKey: ['admin', 'stores', 'directory'],
    queryFn: () => storesApi.list({ sort: 'name_asc', page: 1, pageSize: 100 }),
    enabled: apiMode === 'remote' && Boolean(admin),
    staleTime: 30_000,
  })

  useEffect(() => {
    if (directoryQuery.data?.items.length) syncStores(directoryQuery.data.items.map(mapAdminStoreToConfig))
  }, [directoryQuery.data, syncStores])

  return (
    <div data-theme-scope="admin" style={adminThemeVariables} className="admin-surface min-h-screen bg-[var(--color-background)] text-[var(--color-text-primary)]">
      <aside className={cn('fixed inset-y-0 left-0 z-40 hidden border-r border-[var(--color-border)] bg-[var(--color-primary)] text-white transition-all lg:block', collapsed ? 'w-18' : 'w-64')}>{sidebar}<IconButton label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} className="absolute -right-4 top-20 size-8 rounded-full border border-[var(--color-border)] bg-white text-[var(--color-primary)] shadow" onClick={() => setCollapsed(!collapsed)}>{collapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}</IconButton></aside>
      <div className={cn('transition-all', collapsed ? 'lg:pl-18' : 'lg:pl-64')}>
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-[var(--color-border)] bg-white px-4 md:px-6">
          <IconButton label="Open admin navigation" className="lg:hidden" onClick={() => setMobileOpen(true)}><Menu className="size-5" /></IconButton>
          <div className="hidden sm:block"><p className="text-xs font-semibold text-[var(--color-text-muted)]">{adminIdentity.displayName}</p><p className="font-semibold">{current}</p></div>
          <label className="ml-auto block min-w-0 sm:w-56"><span className="sr-only">Active store</span><select aria-label="Active store" value={activeStore.id} onChange={(event) => selectStore(event.target.value)} className="h-10 w-full border border-[var(--color-border)] bg-white px-3 text-sm font-semibold outline-none focus:border-[var(--color-primary)]">{stores.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          <Link to="/admin/stores" aria-label="Manage stores" title="Manage stores" className="grid size-10 shrink-0 place-items-center hover:bg-black/5"><Building2 className="size-5" /></Link>
          <Link to="/" target="_blank" aria-label="View active store" title="View active store" className="grid size-10 shrink-0 place-items-center hover:bg-black/5"><ExternalLink className="size-5" /></Link>
          <div className="grid size-9 place-items-center rounded-full bg-[var(--color-terracotta)] text-xs font-bold text-white">{admin?.name.slice(0, 2).toUpperCase()}</div>
        </header>
        <main id="main-content" tabIndex={-1} className="p-4 outline-none md:p-6 lg:p-8"><Outlet /></main>
      </div>
      <Drawer open={mobileOpen} onClose={() => setMobileOpen(false)} title="Admin navigation" side="left"><div className="h-full bg-[var(--color-primary)] text-white">{sidebar}</div></Drawer>
    </div>
  )
}

function AdminSidebar({ collapsed, onNavigate }: { collapsed: boolean; onNavigate: () => void }) {
  const signOut = async () => {
    try {
      if (apiMode === 'remote') await authApi.logout()
    } finally {
      useAuthStore.getState().logoutAdmin()
    }
  }

  return <div className="flex h-full flex-col overflow-y-auto"><Link to="/admin/dashboard" className={cn('flex h-16 items-center border-b border-white/15 font-semibold tracking-[0.16em]', collapsed ? 'justify-center px-2' : 'px-5')}>{collapsed ? adminIdentity.compactName : adminIdentity.displayName}</Link><nav className="flex-1 px-2 py-4">{groups.map((group) => <div className="mb-5" key={group.label}>{!collapsed && <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/45">{group.label}</p>}{group.items.map(([href, label, Icon]) => <NavLink onClick={onNavigate} key={href} to={href} title={collapsed ? label : undefined} className={({ isActive }) => cn('mb-1 flex h-10 items-center gap-3 px-3 text-sm transition', isActive ? 'bg-white text-[var(--color-primary)]' : 'text-white/75 hover:bg-white/10 hover:text-white', collapsed && 'justify-center px-0')}><Icon className="size-4 shrink-0" />{!collapsed && label}</NavLink>)}</div>)}</nav><button onClick={() => void signOut()} className="m-3 border-t border-white/15 px-3 py-4 text-left text-sm text-white/70">Sign out</button></div>
}
