import { Heart, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, EmptyState, IconButton, Input, PageHeader } from '../../components/ui'
import { useCartStore, useCommerceAdminStore, useWishlistStore } from '../../stores'
import { formatMoney, getCartTotals } from '../../utils/commerce'
import { useState } from 'react'

export function CartPage() {
  const { items, couponCode, updateQuantity, removeItem, applyCoupon } = useCartStore()
  const wishlist = useWishlistStore()
  const discounts = useCommerceAdminStore((state) => state.discounts)
  const [coupon, setCoupon] = useState(couponCode ?? '')
  const [couponMessage, setCouponMessage] = useState('')
  const selectedDiscount = discounts.find((discount) => discount.code === couponCode)
  const totals = getCartTotals(items, selectedDiscount)

  if (!items.length) return <div className="container-shell py-20"><EmptyState icon={<ShoppingBag className="mx-auto size-8" />} title="Your bag is empty" description="There are no items in your bag yet." action={<Link to="/products"><Button>Explore products</Button></Link>} /></div>

  return (
    <div className="container-shell py-10 md:py-14">
      <PageHeader eyebrow="YOUR SELECTION" title={`Shopping bag (${items.length})`} />
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_390px]">
        <div className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
          {items.map((item) => <article key={item.id} className="grid grid-cols-[96px_1fr] gap-4 py-5 sm:grid-cols-[128px_1fr_auto]"><img src={item.image} alt="" className="aspect-[4/5] w-full bg-black/5 object-cover" /><div><Link to={`/products/${item.productId}`} className="font-semibold">{item.name}</Link><p className="mt-1 text-xs text-[var(--color-text-muted)]">{Object.entries(item.selectedOptions).map(([key, value]) => `${key}: ${value}`).join(' · ')}</p><p className="mt-3 text-sm font-semibold">{formatMoney(item.price)}</p><div className="mt-4 flex items-center gap-3"><div className="flex items-center border border-[var(--color-border)]"><IconButton label="Decrease quantity" className="size-8" onClick={() => updateQuantity(item.id, item.quantity - 1)}><Minus className="size-3" /></IconButton><span className="w-8 text-center text-sm">{item.quantity}</span><IconButton label="Increase quantity" className="size-8" onClick={() => updateQuantity(item.id, item.quantity + 1)}><Plus className="size-3" /></IconButton></div><button className="flex items-center gap-1 text-xs underline" onClick={() => wishlist.toggle(item.productId)}><Heart className="size-3" /> Save</button><button className="flex items-center gap-1 text-xs underline" onClick={() => removeItem(item.id)}><Trash2 className="size-3" /> Remove</button></div></div><p className="col-start-2 font-semibold sm:col-start-auto">{formatMoney(item.price * item.quantity)}</p></article>)}
        </div>
        <aside className="self-start bg-[var(--color-surface)] p-6 lg:sticky lg:top-28">
          <h2 className="heading text-2xl">Order summary</h2>
          <form className="mt-5 flex gap-2" onSubmit={(event) => { event.preventDefault(); setCouponMessage(applyCoupon(coupon) ? 'Coupon applied.' : 'That coupon is not valid.') }}><Input value={coupon} onChange={(event) => setCoupon(event.target.value)} placeholder="Coupon code" aria-label="Coupon code" /><Button type="submit" variant="secondary">Apply</Button></form>
          {couponMessage && <p className={`mt-2 text-xs ${couponMessage.startsWith('Coupon') ? 'text-[var(--color-success)]' : 'text-[var(--color-error)]'}`}>{couponMessage}</p>}
          <dl className="mt-6 grid gap-3 border-b border-[var(--color-border)] pb-5 text-sm"><div className="flex justify-between"><dt>Subtotal</dt><dd>{formatMoney(totals.subtotal)}</dd></div><div className="flex justify-between text-[var(--color-success)]"><dt>Discount</dt><dd>−{formatMoney(totals.discount)}</dd></div><div className="flex justify-between"><dt>Estimated tax</dt><dd>{formatMoney(totals.tax)}</dd></div><div className="flex justify-between"><dt>Shipping</dt><dd>{totals.shipping ? formatMoney(totals.shipping) : 'Complimentary'}</dd></div></dl>
          <div className="flex justify-between py-5 text-lg font-semibold"><span>Total</span><span>{formatMoney(totals.total)}</span></div>
          <Link to="/checkout"><Button className="w-full" size="lg">Proceed to checkout</Button></Link>
          <Link to="/products" className="mt-4 block text-center text-sm underline">Continue shopping</Link>
        </aside>
      </div>
    </div>
  )
}
