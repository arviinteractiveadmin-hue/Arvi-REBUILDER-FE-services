import { Link, NavLink, useLocation, useParams } from 'react-router-dom'
import { Edit3, Heart, LogOut, MapPin, Package, Settings, Star, Trash2, UserRound } from 'lucide-react'
import { Button, Card, ConfirmDialog, EmptyState, IconButton, Input, Modal, PageHeader, Select, StatusBadge, Textarea } from '../../components/ui'
import { useAuthStore, useCatalogStore, useCheckoutStore, useCommerceAdminStore, useReviewStore, useToastStore, useWishlistStore } from '../../stores'
import type { Address } from '../../types/domain'
import { formatMoney } from '../../utils/commerce'
import { ProductCard } from '../../features/products/ProductCard'
import { cn } from '../../lib/cn'
import { apiMode } from '../../services/api/client'
import { authApi } from '../../services/api/auth'

const accountLinks = [
  ['/account', 'Overview', UserRound],
  ['/account/profile', 'Profile', Settings],
  ['/account/addresses', 'Addresses', MapPin],
  ['/account/orders', 'Orders', Package],
  ['/account/wishlist', 'Wishlist', Heart],
  ['/account/reviews', 'Reviews', Star],
] as const

export function AccountLayout() {
  const auth = useAuthStore()
  const signOut = async () => {
    try {
      if (apiMode === 'remote') await authApi.logout()
    } finally {
      auth.logoutCustomer()
    }
  }

  return <div className="container-shell py-10 md:py-14"><PageHeader eyebrow="MY ACCOUNT" title={`Hello, ${auth.customer?.name.split(' ')[0]}`} /><div className="mt-8 grid gap-8 lg:grid-cols-[210px_1fr]"><aside><nav className="flex gap-2 overflow-x-auto lg:grid">{accountLinks.map(([href, label, Icon]) => <NavLink end={href === '/account'} key={href} to={href} className={({ isActive }) => cn('flex min-w-max items-center gap-2 px-3 py-2 text-sm', isActive ? 'bg-[var(--color-primary)] text-white' : 'hover:bg-black/5')}><Icon className="size-4" />{label}</NavLink>)}<button onClick={() => void signOut()} className="flex items-center gap-2 px-3 py-2 text-sm text-[var(--color-error)]"><LogOut className="size-4" />Logout</button></nav></aside><div><AccountContent /></div></div></div>
}

function AccountContent() {
  const path = useLocation().pathname
  const orders = useCheckoutStore((state) => state.orders)
  const auth = useAuthStore()
  const customer = auth.customer
  const wishlistIds = useWishlistStore((state) => state.productIds)
  const products = useCatalogStore((state) => state.products)
  const reviewStore = useReviewStore()
  const showToast = useToastStore((state) => state.show)
  const { customers, updateCustomer } = useCommerceAdminStore()
  const activeCustomerId = customer?.id ?? ''
  const accountCustomer = customers.find((item) => item.id === activeCustomerId)
  const [reviewProductId, setReviewProductId] = useState<string | null>(null)
  const [editingAddress, setEditingAddress] = useState<Address | null>(null)
  const [deletingAddress, setDeletingAddress] = useState<Address | null>(null)
  const [profileName,setProfileName] = useState(customer?.name ?? '')
  const [profileEmail,setProfileEmail] = useState(customer?.email ?? '')
  const [currentPassword,setCurrentPassword] = useState('')
  const [newPassword,setNewPassword] = useState('')
  const [passwordMessage,setPasswordMessage] = useState('')
  const [orderNotifications,setOrderNotifications] = useState(true)
  const [marketingNotifications,setMarketingNotifications] = useState(false)
  const { orderId } = useParams()

  if (orderId) {
    const order = orders.find((item) => item.id === orderId && item.customerId === activeCustomerId)
    if (!order) return <EmptyState title="Order not found" description="This order does not exist in the mock store." />
    const statuses = ['placed', 'confirmed', 'packed', 'shipped', 'delivered']
    const current = statuses.indexOf(order.status)
    return <div><PageHeader title={`Order ${order.id}`} actions={<StatusBadge status={order.status} />} /><div className="mt-8 flex items-start justify-between">{statuses.map((status, index) => <div className="relative flex flex-1 flex-col items-center text-center" key={status}><div className={cn('z-10 grid size-8 place-items-center rounded-full border text-xs', index <= current ? 'border-[var(--color-success)] bg-[var(--color-success)] text-white' : 'border-[var(--color-border)] bg-[var(--color-surface)]')}>{index + 1}</div><span className="mt-2 text-xs capitalize">{status}</span>{index < statuses.length - 1 && <span className={cn('absolute left-1/2 top-4 h-px w-full', index < current ? 'bg-[var(--color-success)]' : 'bg-[var(--color-border)]')} />}</div>)}</div><Card className="mt-8 divide-y divide-[var(--color-border)] p-5">{order.items.map((item) => <div className="flex gap-4 py-4" key={item.id}><img src={item.image} alt="" className="size-20 object-cover" /><div className="flex-1"><p className="font-semibold">{item.name}</p><p className="text-xs text-[var(--color-text-muted)]">Qty {item.quantity}</p></div><strong>{formatMoney(item.unitPrice * item.quantity)}</strong></div>)}<div className="flex justify-between py-4 text-lg font-semibold"><span>Total</span><span>{formatMoney(order.total)}</span></div></Card></div>
  }
  if (path.endsWith('/wishlist')) {
    const selected = products.filter((item) => wishlistIds.includes(item.id))
    return <div><PageHeader title="Wishlist" description={`${selected.length} saved items`} /><div className="mt-7">{selected.length ? <div className="grid grid-cols-2 gap-4 md:grid-cols-3">{selected.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <EmptyState title="Nothing saved yet" description="Use the heart icon to keep track of considered finds." />}</div></div>
  }
  if (path.includes('/orders')) return <div><PageHeader title="Your orders" description="Track deliveries, returns, and previous purchases." /><div className="mt-6 grid gap-3">{orders.filter((order) => order.customerId === activeCustomerId).map((order) => <Link key={order.id} to={`/account/orders/${order.id}`}><Card className="flex flex-wrap items-center gap-4 p-4 hover:border-[var(--color-primary)]"><div><p className="font-semibold">{order.id}</p><p className="text-xs text-[var(--color-text-muted)]">{new Date(order.createdAt).toLocaleDateString('en-IN')}</p></div><StatusBadge status={order.status} /><span className="ml-auto font-semibold">{formatMoney(order.total)}</span></Card></Link>)}</div></div>
  if (path.endsWith('/profile')) return <div><PageHeader title="Profile & security" description="Update customer details, password, and communication preferences." /><div className="mt-6 grid gap-6"><Card className="p-6"><h2 className="font-semibold">Profile</h2><div className="mt-4 grid gap-4 sm:grid-cols-2"><Input label="Name" value={profileName} onChange={(event) => setProfileName(event.target.value)} /><Input label="Email" type="email" value={profileEmail} onChange={(event) => setProfileEmail(event.target.value)} /></div><Button className="mt-4" onClick={() => { auth.updateCustomerProfile({ name: profileName, email: profileEmail }); showToast('Profile updated.') }}>Save profile</Button></Card><Card className="p-6"><h2 className="font-semibold">Change password</h2><div className="mt-4 grid gap-4 sm:grid-cols-2"><Input label="Current password" type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} /><Input label="New password" type="password" minLength={8} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} /></div>{passwordMessage && <p className={`mt-3 text-sm ${passwordMessage.startsWith('Password updated') ? 'text-[var(--color-success)]' : 'text-[var(--color-error)]'}`}>{passwordMessage}</p>}<Button className="mt-4" variant="secondary" onClick={() => { const success = auth.changeCustomerPassword(currentPassword,newPassword); setPasswordMessage(success ? 'Password updated. Use the new password next time you sign in.' : 'Current password is incorrect or the new password is too short.'); if (success) { setCurrentPassword(''); setNewPassword('') } }}>Update password</Button></Card><Card className="p-6"><h2 className="font-semibold">Notification preferences</h2><div className="mt-4 grid gap-3"><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={orderNotifications} onChange={(event) => setOrderNotifications(event.target.checked)} />Order and delivery updates</label><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={marketingNotifications} onChange={(event) => setMarketingNotifications(event.target.checked)} />New collections and offers</label></div><Button className="mt-4" variant="secondary" onClick={() => showToast('Notification preferences saved.')}>Save preferences</Button></Card></div></div>
  if (path.endsWith('/addresses')) {
    const addresses = accountCustomer?.addresses ?? []
    return <div><PageHeader title="Saved addresses" actions={<Button onClick={() => setEditingAddress(emptyAddress())}>Add address</Button>} /><div className="mt-6 grid gap-4 sm:grid-cols-2">{addresses.map((address) => <Card className="p-6" key={address.id}><div className="flex items-start justify-between gap-3"><p className="font-semibold">{address.label}{address.isDefault ? ' · Default' : ''}</p><div className="flex"><IconButton label="Edit address" onClick={() => setEditingAddress(address)}><Edit3 className="size-4" /></IconButton><IconButton label="Delete address" onClick={() => setDeletingAddress(address)}><Trash2 className="size-4" /></IconButton></div></div><p className="mt-2 text-sm text-[var(--color-text-muted)]">{address.firstName} {address.lastName}<br />{address.line1}<br />{address.line2 && <>{address.line2}<br /></>}{address.city}, {address.region} {address.postalCode}<br />{address.country}<br />{address.phone}</p></Card>)}</div><Modal open={Boolean(editingAddress)} onClose={() => setEditingAddress(null)} title={addresses.some((item) => item.id === editingAddress?.id) ? 'Edit address' : 'Add address'}>{editingAddress && <AddressForm address={editingAddress} onSave={(address) => { if (accountCustomer) updateCustomer(accountCustomer.id, { addresses: accountCustomer.addresses.some((item) => item.id === address.id) ? accountCustomer.addresses.map((item) => item.id === address.id ? address : item).map((item) => ({ ...item, isDefault: address.isDefault ? item.id === address.id : item.isDefault })) : [...accountCustomer.addresses, address] }); setEditingAddress(null); showToast('Address saved.') }} />}</Modal><ConfirmDialog open={Boolean(deletingAddress)} onClose={() => setDeletingAddress(null)} onConfirm={() => { if (accountCustomer && deletingAddress) updateCustomer(accountCustomer.id, { addresses: accountCustomer.addresses.filter((item) => item.id !== deletingAddress.id) }) }} title="Delete address?" description="This address will no longer be available during checkout." confirmLabel="Delete address" destructive /></div>
  }
  if (path.endsWith('/reviews')) {
    const purchasedIds = [...new Set(orders.filter((order) => order.customerId === activeCustomerId && order.status === 'delivered').flatMap((order) => order.items.map((item) => item.productId)))]
    const eligible = products.filter((product) => purchasedIds.includes(product.id) && !reviewStore.reviews.some((review) => review.productId === product.id))
    return <div><PageHeader title="Your reviews" description="Share feedback on delivered purchases." /><div className="mt-6 grid gap-6"><div>{eligible.length ? <div className="grid gap-3">{eligible.map((product) => <Card className="flex items-center gap-4 p-4" key={product.id}><img src={product.images[0].url} alt="" className="size-16 object-cover" /><div className="flex-1"><p className="font-semibold">{product.name}</p><p className="text-xs text-[var(--color-text-muted)]">{product.brand}</p></div><Button size="sm" variant="secondary" onClick={() => setReviewProductId(product.id)}>Write review</Button></Card>)}</div> : <EmptyState title="No products awaiting review" description="Delivered purchases eligible for feedback will appear here." />}</div>{reviewStore.reviews.length > 0 && <div><h2 className="heading mb-4 text-2xl">Published reviews</h2><div className="grid gap-3">{reviewStore.reviews.filter((review) => review.customerId === activeCustomerId).map((review) => <Card className="p-5" key={review.id}><div className="flex justify-between"><strong>{review.title}</strong><span className="text-[var(--color-secondary)]">{'★'.repeat(review.rating)}</span></div><p className="mt-2 text-sm text-[var(--color-text-muted)]">{review.body}</p></Card>)}</div></div>}</div><Modal open={Boolean(reviewProductId)} onClose={() => setReviewProductId(null)} title="Write a product review">{reviewProductId && <ReviewForm customerId={activeCustomerId} productId={reviewProductId} onSave={(review) => { reviewStore.addReview(review); setReviewProductId(null); showToast('Review published.') }} />}</Modal></div>
  }
  return <div><PageHeader title="Account overview" description="Your orders and preferences at a glance." /><div className="mt-6 grid gap-4 sm:grid-cols-3"><Card className="p-5"><p className="text-sm text-[var(--color-text-muted)]">Orders</p><p className="heading mt-2 text-3xl">{orders.filter((order) => order.customerId === activeCustomerId).length}</p></Card><Card className="p-5"><p className="text-sm text-[var(--color-text-muted)]">Saved items</p><p className="heading mt-2 text-3xl">{wishlistIds.length}</p></Card><Card className="p-5"><p className="text-sm text-[var(--color-text-muted)]">Addresses</p><p className="heading mt-2 text-3xl">{accountCustomer?.addresses.length ?? 0}</p></Card></div></div>
}

function ReviewForm({ customerId, productId, onSave }: { customerId: string; productId: string; onSave: (review: ReturnType<typeof useReviewStore.getState>['reviews'][number]) => void }) {
  const [rating,setRating] = useState(5)
  const [title,setTitle] = useState('')
  const [body,setBody] = useState('')
  return <form className="grid gap-4" onSubmit={(event) => { event.preventDefault(); onSave({ id: crypto.randomUUID(), productId, customerId, rating, title, body, createdAt: new Date().toISOString() }) }}><Select label="Rating" value={rating} onChange={(event) => setRating(Number(event.target.value))}>{[5,4,3,2,1].map((value) => <option key={value} value={value}>{value} stars</option>)}</Select><Input label="Review title" value={title} onChange={(event) => setTitle(event.target.value)} required /><Textarea label="Review" value={body} onChange={(event) => setBody(event.target.value)} required minLength={10} /><Button type="submit">Publish review</Button></form>
}

function AddressForm({ address,onSave }: { address: Address; onSave: (address: Address) => void }) {
  const [draft,setDraft] = useState(address)
  return <form className="grid gap-4" onSubmit={(event) => { event.preventDefault(); onSave(draft) }}><Input label="Label" value={draft.label} onChange={(event) => setDraft({ ...draft, label: event.target.value })} required /><div className="grid grid-cols-2 gap-3"><Input label="First name" value={draft.firstName} onChange={(event) => setDraft({ ...draft, firstName: event.target.value })} required /><Input label="Last name" value={draft.lastName} onChange={(event) => setDraft({ ...draft, lastName: event.target.value })} required /></div><Input label="Address line 1" value={draft.line1} onChange={(event) => setDraft({ ...draft, line1: event.target.value })} required /><Input label="Address line 2" value={draft.line2 ?? ''} onChange={(event) => setDraft({ ...draft, line2: event.target.value })} /><div className="grid grid-cols-2 gap-3"><Input label="City" value={draft.city} onChange={(event) => setDraft({ ...draft, city: event.target.value })} required /><Input label="State" value={draft.region} onChange={(event) => setDraft({ ...draft, region: event.target.value })} required /><Input label="Postcode" value={draft.postalCode} onChange={(event) => setDraft({ ...draft, postalCode: event.target.value })} required /><Input label="Country" value={draft.country} onChange={(event) => setDraft({ ...draft, country: event.target.value })} required /></div><Input label="Phone" value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} required /><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.isDefault ?? false} onChange={(event) => setDraft({ ...draft, isDefault: event.target.checked })} />Set as default address</label><Button type="submit">Save address</Button></form>
}
function emptyAddress(): Address {
  return { id: crypto.randomUUID(), label: 'Home', firstName: '', lastName: '', line1: '', city: '', region: '', postalCode: '', country: 'India', phone: '' }
}
import { useState } from 'react'
