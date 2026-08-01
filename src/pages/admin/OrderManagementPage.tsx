import { useState } from 'react'
import { Download, RotateCcw, Save, Search, XCircle } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import {
  Button, Card, ConfirmDialog, PageHeader, SearchInput, Select, StatusBadge, Textarea,
} from '../../components/ui'
import { useCheckoutStore, useToastStore } from '../../stores'
import type { Order, OrderStatus } from '../../types/domain'
import { formatMoney } from '../../utils/commerce'

export function OrderManagementPage() {
  const { orderId } = useParams()
  const { orders, updateOrder } = useCheckoutStore()
  const showToast = useToastStore((state) => state.show)
  const [query,setQuery] = useState('')
  const [statusFilter,setStatusFilter] = useState('')
  const [paymentFilter,setPaymentFilter] = useState('')
  const [dateFilter,setDateFilter] = useState('')
  const [status,setStatus] = useState<OrderStatus | ''>('')
  const [notes,setNotes] = useState('')
  const [cancelOpen,setCancelOpen] = useState(false)
  const order = orders.find((item) => item.id === orderId)

  if (orderId) {
    if (!order) return <div><PageHeader title="Order not found" /><Link to="/admin/orders"><Button className="mt-6">Back to orders</Button></Link></div>
    return <div><PageHeader eyebrow="ORDER MANAGEMENT" title={`Order ${order.id}`} description={`${new Date(order.createdAt).toLocaleDateString('en-IN', { dateStyle: 'long' })} · ${order.customerName}`} actions={<><StatusBadge status={order.status} /><Button variant="secondary" onClick={() => downloadInvoice(order)}><Download className="size-4" /> Download invoice</Button></>} /><div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_0.6fr]"><div className="grid gap-6"><Card className="p-5"><h2 className="font-semibold">Product summary</h2><div className="mt-3 divide-y divide-[var(--color-border)]">{order.items.map((item) => <div className="flex gap-4 py-4" key={item.id}><img src={item.image} alt="" className="size-20 object-cover" /><div className="flex-1"><strong>{item.name}</strong><p className="mt-1 text-xs text-[var(--color-text-muted)]">{Object.values(item.selectedOptions).join(', ') || 'Standard'} · Qty {item.quantity}</p><p className="mt-1 text-xs text-[var(--color-text-muted)]">Unit price {formatMoney(item.unitPrice)}</p></div><strong>{formatMoney(item.unitPrice * item.quantity)}</strong></div>)}</div></Card><Card className="p-5"><h2 className="font-semibold">Payment summary</h2><dl className="mt-4 grid gap-2 text-sm"><SummaryRow label="Subtotal" value={order.subtotal} /><SummaryRow label="Discount" value={-order.discount} /><SummaryRow label="Shipping" value={order.shipping} /><SummaryRow label="Tax" value={order.tax} /><div className="flex justify-between border-t border-[var(--color-border)] pt-3 text-lg font-semibold"><dt>Total</dt><dd>{formatMoney(order.total)}</dd></div></dl><div className="mt-4 flex items-center gap-3"><StatusBadge status={order.paymentStatus} /><span className="text-sm text-[var(--color-text-muted)]">{order.paymentMethod}</span></div></Card><Card className="p-5"><h2 className="font-semibold">Shipping update</h2><div className="mt-4 grid gap-4 sm:grid-cols-2"><Select label="Carrier"><option>Delhivery</option><option>Blue Dart</option><option>India Post</option><option>Store delivery</option></Select><input className="h-11 border border-[var(--color-border)] px-3 text-sm" aria-label="Tracking number" placeholder="Tracking number" /></div><Button className="mt-4" variant="secondary" onClick={() => showToast('Shipping update saved locally.')}>Save shipping update</Button></Card></div><aside className="grid content-start gap-6"><Card className="p-5"><Select label="Order status" value={status || order.status} onChange={(event) => setStatus(event.target.value as OrderStatus)}><option value="placed">Placed</option><option value="confirmed">Confirmed</option><option value="packed">Packed</option><option value="shipped">Shipped</option><option value="delivered">Delivered</option><option value="cancelled">Cancelled</option><option value="returned">Returned</option></Select><Button className="mt-4 w-full" onClick={() => { updateOrder(order.id, { status: status || order.status }); showToast('Order status updated.') }}>Update status</Button></Card><Card className="p-5"><h2 className="font-semibold">Customer</h2><p className="mt-3 text-sm">{order.customerName}<br />{order.email}</p><p className="mt-4 text-xs leading-5 text-[var(--color-text-muted)]">{order.shippingAddress.line1}<br />{order.shippingAddress.city}, {order.shippingAddress.region}<br />{order.shippingAddress.postalCode}<br />{order.shippingAddress.phone}</p></Card><Card className="p-5"><h2 className="font-semibold">Billing address</h2><p className="mt-3 text-xs leading-5 text-[var(--color-text-muted)]">Same as delivery address</p></Card><Card className="p-5"><Textarea label="Internal notes" value={notes || order.internalNotes || ''} onChange={(event) => setNotes(event.target.value)} /><Button className="mt-3" variant="secondary" onClick={() => { updateOrder(order.id, { internalNotes: notes }); showToast('Internal note saved.') }}><Save className="size-4" /> Save note</Button></Card><Button variant="danger" onClick={() => setCancelOpen(true)}><XCircle className="size-4" /> Cancel order</Button><Button variant="secondary" disabled={order.paymentStatus !== 'paid'} onClick={() => { updateOrder(order.id, { paymentStatus: 'refunded', status: 'returned' }); showToast('Mock refund completed.') }}><RotateCcw className="size-4" /> Issue mock refund</Button></aside></div><ConfirmDialog open={cancelOpen} onClose={() => setCancelOpen(false)} onConfirm={() => { updateOrder(order.id, { status: 'cancelled' }); showToast('Order cancelled.') }} title="Cancel this order?" description="This changes the mock order status to cancelled. Inventory is not automatically restocked." confirmLabel="Cancel order" destructive /></div>
  }

  const filtered = orders.filter((item) => {
    if (query && !`${item.id} ${item.customerName} ${item.email}`.toLowerCase().includes(query.toLowerCase())) return false
    if (statusFilter && item.status !== statusFilter) return false
    if (paymentFilter && item.paymentStatus !== paymentFilter) return false
    if (dateFilter && item.createdAt.slice(0,10) !== dateFilter) return false
    return true
  })
  return <div><PageHeader eyebrow="COMMERCE" title="Orders" description={`${orders.length} mock orders with editable fulfilment and payment states.`} /><Card className="mt-6 overflow-hidden"><div className="grid gap-3 border-b border-[var(--color-border)] p-4 md:grid-cols-[1fr_repeat(3,180px)]"><SearchInput value={query} onChange={setQuery} placeholder="Search order or customer" /><Select aria-label="Order status filter" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="">All statuses</option>{['placed','confirmed','packed','shipped','delivered','cancelled','returned'].map((item) => <option key={item} value={item}>{item}</option>)}</Select><Select aria-label="Payment status filter" value={paymentFilter} onChange={(event) => setPaymentFilter(event.target.value)}><option value="">All payments</option>{['pending','paid','refunded','failed'].map((item) => <option key={item} value={item}>{item}</option>)}</Select><input aria-label="Order date filter" type="date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} className="h-10 border border-[var(--color-border)] bg-white px-3 text-sm" /></div>{filtered.length ? <div className="overflow-x-auto"><table className="w-full min-w-[820px] text-left text-sm"><thead className="bg-[var(--color-background)] text-xs"><tr><th className="p-4">Order</th><th className="p-4">Customer</th><th className="p-4">Date</th><th className="p-4">Status</th><th className="p-4">Payment</th><th className="p-4">Total</th></tr></thead><tbody>{filtered.map((item) => <tr className="border-t border-[var(--color-border)]" key={item.id}><td className="p-4"><Link className="font-semibold underline" to={`/admin/orders/${item.id}`}>{item.id}</Link></td><td className="p-4">{item.customerName}<span className="block text-xs text-[var(--color-text-muted)]">{item.email}</span></td><td className="p-4">{new Date(item.createdAt).toLocaleDateString('en-IN')}</td><td className="p-4"><StatusBadge status={item.status} /></td><td className="p-4"><StatusBadge status={item.paymentStatus} /></td><td className="p-4 font-semibold">{formatMoney(item.total)}</td></tr>)}</tbody></table></div> : <div className="grid min-h-48 place-items-center text-center"><div><Search className="mx-auto size-6 text-[var(--color-text-muted)]" /><p className="mt-2 font-semibold">No matching orders</p></div></div>}</Card></div>
}

function SummaryRow({ label,value }: { label: string; value: number }) {
  return <div className="flex justify-between"><dt>{label}</dt><dd>{value < 0 ? '−' : ''}{formatMoney(Math.abs(value))}</dd></div>
}
function downloadInvoice(order: Order) {
  const text = `Mock invoice\nOrder: ${order.id}\nCustomer: ${order.customerName}\nTotal: ${formatMoney(order.total)}\nPayment: ${order.paymentStatus}`
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `${order.id}-mock-invoice.txt`
  link.click()
  URL.revokeObjectURL(url)
}
