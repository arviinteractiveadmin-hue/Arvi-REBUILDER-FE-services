import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Heart, MapPin, Minus, Plus, RotateCcw, ShieldCheck, ShoppingBag, Star, Truck } from 'lucide-react'
import { Badge, Button, IconButton, Input } from '../../components/ui'
import { ProductCard } from '../../features/products/ProductCard'
import { cn } from '../../lib/cn'
import { useCartStore, useCatalogStore, useReviewStore, useToastStore, useWishlistStore } from '../../stores'
import { formatMoney, isVariantSelectionComplete } from '../../utils/commerce'

export function ProductDetailsPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const products = useCatalogStore((state) => state.products)
  const product = products.find((item) => item.slug === slug || item.id === slug)
  const [activeImage, setActiveImage] = useState(0)
  const [selection, setSelection] = useState<Record<string, string>>({})
  const [quantity, setQuantity] = useState(1)
  const [selectionError, setSelectionError] = useState('')
  const addItem = useCartStore((state) => state.addItem)
  const wishlist = useWishlistStore()
  const showToast = useToastStore((state) => state.show)
  const allReviews = useReviewStore((state) => state.reviews)
  const customerReviews = useMemo(() => allReviews.filter((review) => review.productId === product?.id), [allReviews, product?.id])
  if (!product) return <div className="container-shell py-20 text-center"><h1 className="heading text-4xl">Product not found</h1><Button className="mt-6" onClick={() => navigate('/products')}>Browse products</Button></div>

  const currentProduct = product
  const related = products.filter((item) => item.categoryId === product.categoryId && item.id !== product.id).slice(0, 4)
  const complete = isVariantSelectionComplete(product, selection)
  const wishlisted = wishlist.productIds.includes(product.id)

  function addToCart(buyNow = false) {
    if (!complete) { setSelectionError('Choose all required options before adding this item.'); return }
    const variant = currentProduct.variants.find((item) => Object.entries(selection).every(([key, value]) => item.optionValues[key] === value))
    addItem({ id: `${currentProduct.id}-${Object.values(selection).join('-')}`, productId: currentProduct.id, variantId: variant?.id, name: currentProduct.name, image: currentProduct.images[0].url, price: variant?.price ?? currentProduct.price, quantity, selectedOptions: selection })
    showToast(`${currentProduct.name} added to your bag.`)
    setSelectionError('')
    if (buyNow) navigate('/checkout')
  }

  return (
    <div className="container-shell py-8 md:py-12">
      <nav className="mb-7 text-xs text-[var(--color-text-muted)]">Home / Products / {product.name}</nav>
      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:gap-14">
        <div className="grid gap-3 md:grid-cols-[76px_1fr]"><div className="order-2 flex gap-2 md:order-1 md:flex-col">{product.images.map((image, index) => <button key={image.id} onClick={() => setActiveImage(index)} className={cn('size-16 overflow-hidden border', index === activeImage ? 'border-[var(--color-primary)]' : 'border-transparent')}><img src={image.url} alt="" className="h-full w-full object-cover" /></button>)}</div><div className="order-1 aspect-[4/5] overflow-hidden bg-[var(--color-warm-gray)] md:order-2"><img src={product.images[activeImage].url} alt={product.images[activeImage].alt} className="h-full w-full scale-[1.3] object-cover object-center" /></div></div>
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow text-[var(--color-accent)]">{product.brand}</p><h1 className="heading mt-2 text-4xl md:text-5xl">{product.name}</h1>
          <div className="mt-3 flex items-center gap-2 text-sm"><Star className="size-4 fill-[var(--color-accent)] text-[var(--color-accent)]" /><span>{product.rating.toFixed(1)}</span><button className="text-[var(--color-text-muted)] underline">{product.reviewCount} reviews</button></div>
          <div className="mt-5 flex items-center gap-3"><span className="text-2xl font-semibold">{formatMoney(product.price)}</span>{product.compareAtPrice && <><span className="text-[var(--color-text-muted)] line-through">{formatMoney(product.compareAtPrice)}</span><Badge tone="accent">{Math.round((1 - product.price / product.compareAtPrice) * 100)}% off</Badge></>}</div><p className="mt-1 text-xs text-[var(--color-text-muted)]">Inclusive of taxes</p>
          <p className="mt-6 leading-7 text-[var(--color-text-muted)]">{product.shortDescription}</p>
          <div className="mt-7 grid gap-6">{product.options.map((option) => <fieldset key={option.code}><legend className="mb-3 text-sm font-semibold">{option.name}{option.required && ' *'}</legend><div className="flex flex-wrap gap-2">{option.values.map((value) => <button key={value} type="button" onClick={() => { setSelection((state) => ({ ...state, [option.code]: value })); setSelectionError('') }} className={cn('min-w-12 border px-4 py-2 text-sm', selection[option.code] === value ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white' : 'border-[var(--color-border)]')}>{value}</button>)}</div></fieldset>)}</div>
          {selectionError && <p className="mt-4 text-sm text-[var(--color-error)]" role="alert">{selectionError}</p>}
          <div className="mt-7 flex gap-2"><div className="flex h-13 items-center border border-[var(--color-border)]"><IconButton label="Decrease quantity" onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus className="size-4" /></IconButton><span className="w-8 text-center">{quantity}</span><IconButton label="Increase quantity" onClick={() => setQuantity(quantity + 1)}><Plus className="size-4" /></IconButton></div><Button size="lg" className="flex-1" disabled={product.stock === 0} onClick={() => addToCart()}><ShoppingBag className="size-4" />{product.stock ? 'Add to bag' : 'Out of stock'}</Button><IconButton label="Toggle wishlist" className="size-13 border border-[var(--color-border)]" onClick={() => wishlist.toggle(product.id)}><Heart className={cn('size-5', wishlisted && 'fill-[var(--color-accent)] text-[var(--color-accent)]')} /></IconButton></div>
          <Button size="lg" variant="secondary" className="mt-3 w-full" disabled={product.stock === 0} onClick={() => addToCart(true)}>Buy now</Button>
          <div className="mt-7 border-y border-[var(--color-border)] py-5"><div className="flex gap-2"><MapPin className="mt-1 size-4" /><div className="flex-1"><p className="text-sm font-semibold">Check delivery</p><div className="mt-2 flex"><Input aria-label="Postcode" placeholder="Enter postcode" className="rounded-none" /><Button size="sm">Check</Button></div></div></div></div>
          <div className="grid gap-3 py-5 text-sm text-[var(--color-text-muted)]"><p className="flex items-center gap-3"><Truck className="size-4" />Standard delivery in 3–5 business days</p><p className="flex items-center gap-3"><RotateCcw className="size-4" />14-day returns on eligible items</p><p className="flex items-center gap-3"><ShieldCheck className="size-4" />Secure mock checkout</p></div>
        </div>
      </div>
      <section className="mt-16 grid gap-10 border-t border-[var(--color-border)] pt-12 md:grid-cols-2"><div><h2 className="heading text-3xl">Details</h2><p className="mt-4 leading-7 text-[var(--color-text-muted)]">{product.description}</p></div><div><h2 className="heading text-3xl">Specifications</h2><dl className="mt-4 divide-y divide-[var(--color-border)]">{product.attributes.map((attribute) => <div className="flex justify-between py-3 text-sm" key={attribute.code}><dt className="text-[var(--color-text-muted)]">{attribute.name}</dt><dd>{String(attribute.value)}</dd></div>)}</dl></div></section>
      <section className="mt-16 border-t border-[var(--color-border)] pt-12"><div className="flex items-end justify-between"><div><p className="eyebrow text-[var(--color-accent)]">CUSTOMER NOTES</p><h2 className="heading mt-2 text-3xl">Reviews</h2></div><strong>{product.rating.toFixed(1)} / 5 · {product.reviewCount + customerReviews.length} reviews</strong></div>{customerReviews.length ? <div className="mt-7 grid gap-4 md:grid-cols-2">{customerReviews.map((review) => <div className="border-t border-[var(--color-border)] py-5" key={review.id}><p className="text-[var(--color-secondary)]">{'★'.repeat(review.rating)}</p><h3 className="mt-2 font-semibold">{review.title}</h3><p className="mt-2 text-sm text-[var(--color-text-muted)]">{review.body}</p><p className="mt-3 text-xs font-semibold">Verified mock purchase</p></div>)}</div> : <p className="mt-6 text-sm text-[var(--color-text-muted)]">No locally submitted reviews yet.</p>}</section>
      <section className="mt-16"><h2 className="heading mb-8 text-3xl">You may also like</h2><div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">{related.map((item) => <ProductCard key={item.id} product={item} />)}</div></section>
    </div>
  )
}
