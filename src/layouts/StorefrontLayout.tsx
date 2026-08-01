import { useState } from 'react'
import { Link, Outlet, useNavigate } from 'react-router-dom'
import { Heart, Menu, Search, ShoppingBag, UserRound } from 'lucide-react'
import { Button, Drawer, IconButton } from '../components/ui'
import { useCartStore, useConfigStore, useContentStore, useWishlistStore } from '../stores'
import { MiniCart } from '../features/cart/MiniCart'
import { NavigationLinks } from '../features/navigation/NavigationLinks'

export function StorefrontLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [search, setSearch] = useState('')
  const navigate = useNavigate()
  const store = useConfigStore((state) => state.store)
  const menu = useConfigStore((state) => state.navigation.find((item) => item.location === 'header'))
  const cartCount = useCartStore((state) => state.items.reduce((sum, item) => sum + item.quantity, 0))
  const wishlistCount = useWishlistStore((state) => state.productIds.length)
  const { announcement, footerColumns } = useContentStore()

  function submitSearch(event: React.FormEvent) {
    event.preventDefault()
    navigate(`/search?q=${encodeURIComponent(search)}`)
  }

  if (store.maintenanceMode || store.status === 'closed') {
    return <main id="main-content" tabIndex={-1} className="grid min-h-screen place-items-center bg-[var(--color-background)] p-6 text-center outline-none"><div className="max-w-xl"><p className="eyebrow text-[var(--color-accent)]">{store.logoText}</p><h1 className="heading mt-4 text-5xl">The store is taking a short pause.</h1><p className="mt-5 leading-7 text-[var(--color-text-muted)]">{store.maintenanceMode ? 'We are making a few considered improvements. Please return shortly.' : 'Online ordering is currently closed.'}</p><p className="mt-6 text-sm">{store.contactEmail} · {store.supportPhone}</p><Link to="/admin/login" className="mt-8 inline-block text-xs underline">Store administrator</Link></div></main>
  }

  return (
    <div className="min-h-screen">
      <div className="bg-[var(--color-primary)] px-4 py-2 text-center text-xs font-semibold text-white">
        {announcement}
      </div>
      <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[color:var(--color-background)]/95 backdrop-blur">
        <div className="container-shell flex h-18 items-center justify-between gap-4">
          <IconButton label="Open menu" className="lg:hidden" onClick={() => setMobileOpen(true)}><Menu className="size-5" /></IconButton>
          <Link to="/" className="shrink-0 text-center font-semibold tracking-[0.2em]">{store.logoUrl ? <img src={store.logoUrl} alt={store.name} className="h-8 max-w-40 object-contain" /> : store.logoText}</Link>
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
            <NavigationLinks items={menu?.items ?? []} />
          </nav>
          <form onSubmit={submitSearch} className="hidden max-w-64 flex-1 items-center border-b border-[var(--color-text-primary)] md:flex">
            <Search className="size-4" /><input aria-label="Search products" value={search} onChange={(event) => setSearch(event.target.value)} className="h-10 min-w-0 flex-1 bg-transparent px-2 text-sm outline-none" placeholder="Search objects..." />
          </form>
          <div className="flex items-center">
            <IconButton label="Search" className="md:hidden" onClick={() => navigate('/search')}><Search className="size-5" /></IconButton>
            <Link to="/account/wishlist" aria-label={`Wishlist, ${wishlistCount} items`} className="relative hidden size-10 items-center justify-center sm:flex"><Heart className="size-5" />{wishlistCount > 0 && <span className="absolute right-0 top-0 grid size-4 place-items-center rounded-full bg-[var(--color-accent)] text-[10px] text-white">{wishlistCount}</span>}</Link>
            <Link to="/account" aria-label="Account" className="hidden size-10 items-center justify-center sm:flex"><UserRound className="size-5" /></Link>
            <IconButton label={`Cart, ${cartCount} items`} className="relative" onClick={() => setCartOpen(true)}><ShoppingBag className="size-5" />{cartCount > 0 && <span className="absolute right-0 top-0 grid size-4 place-items-center rounded-full bg-[var(--color-accent)] text-[10px] text-white">{cartCount}</span>}</IconButton>
          </div>
        </div>
      </header>

      <Drawer open={mobileOpen} onClose={() => setMobileOpen(false)} title={store.name} side="left">
        <nav className="grid p-4" aria-label="Mobile navigation">
          {menu?.items.filter((item) => item.enabled).map((item) => <div key={item.id}><Link onClick={() => setMobileOpen(false)} className="block border-b border-[var(--color-border)] py-4 font-medium" to={item.href}>{item.label}</Link>{item.children?.map((child) => <Link onClick={() => setMobileOpen(false)} key={child.id} className="block py-2 pl-4 text-sm text-[var(--color-text-muted)]" to={child.href}>{child.label}</Link>)}</div>)}
          <Link className="mt-4 flex items-center gap-2 py-3" to="/account"><UserRound className="size-4" /> Account</Link>
        </nav>
      </Drawer>
      <Drawer open={cartOpen} onClose={() => setCartOpen(false)} title="Your bag"><MiniCart onClose={() => setCartOpen(false)} /></Drawer>

      <main id="main-content" tabIndex={-1} className="outline-none"><Outlet /></main>
      <footer className="mt-20 bg-[var(--color-primary)] text-white">
        <div className="container-shell grid gap-10 py-14 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>{store.logoUrl ? <img src={store.logoUrl} alt={store.name} className="h-9 max-w-48 object-contain brightness-0 invert" /> : <p className="font-semibold tracking-[0.2em]">{store.logoText}</p>}<p className="mt-4 max-w-sm text-sm leading-6 text-white/70">{store.description}</p><p className="mt-5 text-sm text-white/70">{store.contactEmail}<br />{store.supportPhone}</p></div>
          {footerColumns.slice(0, 2).map((column) => <div key={column.id}><p className="eyebrow mb-4">{column.title}</p><div className="grid gap-2 text-sm text-white/70">{column.links.map((link) => <Link key={`${column.id}-${link.href}`} to={link.href}>{link.label}</Link>)}</div></div>)}
          <div><p className="eyebrow mb-4">Visit</p><p className="text-sm leading-6 text-white/70">{store.address}</p><Button variant="secondary" className="mt-4 border-white/30 text-white hover:bg-white/10" onClick={() => navigate('/about')}>Our story</Button></div>
        </div>
        <div className="border-t border-white/15"><div className="container-shell flex flex-col gap-3 py-5 text-xs text-white/60 sm:flex-row sm:justify-between"><span>© 2026 {store.name}</span><div className="flex gap-4"><Link to="/privacy-policy">Privacy</Link><Link to="/terms-and-conditions">Terms</Link><Link to="/admin/login">Admin</Link></div></div></div>
      </footer>
    </div>
  )
}
