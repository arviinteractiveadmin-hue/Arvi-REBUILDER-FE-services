import { Link } from 'react-router-dom'
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { Button, EmptyState, IconButton } from '../../components/ui'
import { useCartStore } from '../../stores'
import { formatMoney, getCartTotals } from '../../utils/commerce'

export function MiniCart({ onClose }: { onClose: () => void }) {
  const { items, updateQuantity, removeItem } = useCartStore()
  const totals = getCartTotals(items)

  if (!items.length) return <div className="p-4"><EmptyState icon={<ShoppingBag className="mx-auto size-7" />} title="Your bag is empty" description="Discover something made to last." action={<Button onClick={onClose}>Continue shopping</Button>} /></div>

  return (
    <div className="flex min-h-[calc(100vh-73px)] flex-col">
      <div className="flex-1 divide-y divide-[var(--color-border)] px-4">
        {items.map((item) => (
          <div className="flex gap-3 py-4" key={item.id}>
            <img src={item.image} alt="" className="size-20 bg-black/5 object-cover" />
            <div className="min-w-0 flex-1"><Link onClick={onClose} to={`/products/${item.productId}`} className="font-medium">{item.name}</Link><p className="mt-1 text-xs text-[var(--color-text-muted)]">{Object.values(item.selectedOptions).join(' · ')}</p><div className="mt-3 flex items-center justify-between"><div className="flex items-center border border-[var(--color-border)]"><IconButton label="Decrease quantity" className="size-8" onClick={() => updateQuantity(item.id, item.quantity - 1)}><Minus className="size-3" /></IconButton><span className="w-7 text-center text-sm">{item.quantity}</span><IconButton label="Increase quantity" className="size-8" onClick={() => updateQuantity(item.id, item.quantity + 1)}><Plus className="size-3" /></IconButton></div><span className="text-sm font-semibold">{formatMoney(item.price * item.quantity)}</span></div></div>
            <IconButton label="Remove item" className="size-8" onClick={() => removeItem(item.id)}><Trash2 className="size-4" /></IconButton>
          </div>
        ))}
      </div>
      <div className="sticky bottom-0 border-t border-[var(--color-border)] bg-[var(--color-surface)] p-4"><div className="mb-1 flex justify-between font-semibold"><span>Subtotal</span><span>{formatMoney(totals.subtotal)}</span></div><p className="mb-4 text-xs text-[var(--color-text-muted)]">Shipping and taxes are calculated at checkout.</p><Link onClick={onClose} to="/checkout"><Button className="w-full">Checkout</Button></Link><Link onClick={onClose} to="/cart" className="mt-3 block text-center text-sm underline">View bag</Link></div>
    </div>
  )
}
