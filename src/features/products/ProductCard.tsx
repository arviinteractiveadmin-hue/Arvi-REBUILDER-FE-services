import { useState } from 'react'
import { Heart, Plus, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Product } from '../../types/domain'
import { Badge, Button, IconButton, Modal } from '../../components/ui'
import { useCartStore, useWishlistStore } from '../../stores'
import { formatMoney } from '../../utils/commerce'
import { cn } from '../../lib/cn'

export function ProductCard({ product }: { product: Product }) {
  const [quickView, setQuickView] = useState(false)
  const wishlist = useWishlistStore()
  const addItem = useCartStore((state) => state.addItem)
  const wishlisted = wishlist.productIds.includes(product.id)
  const imagePosition = `${26 + (Number(product.id.split('-')[1]) % 4) * 19}% center`

  function quickAdd() {
    if (product.options.some((option) => option.required)) {
      setQuickView(true)
      return
    }
    addItem({ id: product.id, productId: product.id, name: product.name, image: product.images[0].url, price: product.price, quantity: 1, selectedOptions: {} })
  }

  return (
    <>
      <article className={cn('group relative', product.stock === 0 && 'opacity-70')}>
        <div className="relative aspect-[4/5] overflow-hidden bg-[var(--color-warm-gray)]">
          <Link to={`/products/${product.slug}`} aria-label={product.name}>
            <img src={product.images[0].url} alt={product.images[0].alt} className="h-full w-full scale-[1.55] object-cover transition duration-500 group-hover:scale-[1.62]" style={{ objectPosition: imagePosition }} />
          </Link>
          {product.badge && <div className="absolute left-3 top-3"><Badge tone={product.stock === 0 ? 'neutral' : 'accent'}>{product.badge}</Badge></div>}
          <IconButton label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'} onClick={() => wishlist.toggle(product.id)} className="absolute right-2 top-2 bg-white/90"><Heart className={cn('size-4', wishlisted && 'fill-[var(--color-accent)] text-[var(--color-accent)]')} /></IconButton>
          <div className="absolute inset-x-3 bottom-3 flex translate-y-3 gap-2 opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100 focus-within:translate-y-0 focus-within:opacity-100">
            <Button className="flex-1" size="sm" disabled={product.stock === 0} onClick={quickAdd}><Plus className="size-4" /> Add</Button>
            <IconButton label="Quick view" className="bg-white" onClick={() => setQuickView(true)}><Search className="size-4" /></IconButton>
          </div>
        </div>
        <div className="pt-3">
          <p className="text-xs font-semibold uppercase text-[var(--color-text-muted)]">{product.brand}</p>
          <Link className="mt-1 block font-medium hover:text-[var(--color-accent)]" to={`/products/${product.slug}`}>{product.name}</Link>
          <div className="mt-1 flex items-center gap-2 text-sm"><span className="font-semibold">{formatMoney(product.price)}</span>{product.compareAtPrice && <span className="text-[var(--color-text-muted)] line-through">{formatMoney(product.compareAtPrice)}</span>}</div>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">★ {product.rating.toFixed(1)} ({product.reviewCount})</p>
        </div>
      </article>
      <Modal open={quickView} onClose={() => setQuickView(false)} title={product.name}>
        <div className="grid gap-5 sm:grid-cols-2"><img src={product.images[0].url} alt={product.name} className="aspect-square h-full object-cover" /><div><p className="eyebrow text-[var(--color-accent)]">{product.brand}</p><p className="mt-2 text-xl font-semibold">{formatMoney(product.price)}</p><p className="mt-3 text-sm leading-6 text-[var(--color-text-muted)]">{product.shortDescription}</p><Link to={`/products/${product.slug}`} onClick={() => setQuickView(false)}><Button className="mt-5 w-full">Choose options</Button></Link></div></div>
      </Modal>
    </>
  )
}
