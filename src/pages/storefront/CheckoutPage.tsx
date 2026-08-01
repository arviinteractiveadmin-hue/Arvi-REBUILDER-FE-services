import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Check, CreditCard, LockKeyhole, Truck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button, Card, Input, PageHeader } from '../../components/ui'
import { mockApi } from '../../services/mock/api'
import { useAuthStore, useCartStore, useCheckoutStore, useCommerceAdminStore } from '../../stores'
import { formatMoney, getCartTotals } from '../../utils/commerce'
import type { Address, Order } from '../../types/domain'
import { cn } from '../../lib/cn'
import { checkoutAddressSchema } from '../../utils/validation'

type CheckoutForm = import('zod').infer<typeof checkoutAddressSchema>
const steps = ['Information', 'Address', 'Delivery', 'Payment', 'Review']

export function CheckoutPage() {
  const navigate = useNavigate()
  const cart = useCartStore()
  const checkout = useCheckoutStore()
  const discounts = useCommerceAdminStore((state) => state.discounts)
  const paymentMethods = useCommerceAdminStore((state) => state.paymentMethods)
  const shippingMethods = useCommerceAdminStore((state) => state.shippingMethods)
  const customers = useCommerceAdminStore((state) => state.customers)
  const signedInCustomer = useAuthStore((state) => state.customer)
  const savedAddresses = customers.find((item) => item.id === signedInCustomer?.id)?.addresses ?? []
  const [step, setStep] = useState(0)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [billingSame, setBillingSame] = useState(true)
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [mockCardNumber, setMockCardNumber] = useState('')
  const checkoutRequest = useMutation({ mutationFn: mockApi.simulateCheckout })
  const form = useForm<CheckoutForm>({ resolver: zodResolver(checkoutAddressSchema), defaultValues: { email: checkout.email || 'customer@example.com', firstName: checkout.address?.firstName ?? '', lastName: checkout.address?.lastName ?? '', line1: checkout.address?.line1 ?? '', city: checkout.address?.city ?? '', region: checkout.address?.region ?? '', postalCode: checkout.address?.postalCode ?? '', phone: checkout.address?.phone ?? '' } })
  const selectedDiscount = discounts.find((item) => item.code === cart.couponCode)
  const enabledShipping = shippingMethods.filter((item) => item.enabled)
  const enabledPayments = paymentMethods.filter((item) => item.enabled).sort((a, b) => a.sortOrder - b.sortOrder)
  const selectedShipping = enabledShipping.find((item) => item.id === checkout.shippingMethodId) ?? enabledShipping[0]
  const totals = getCartTotals(cart.items, selectedDiscount, selectedShipping?.charge ?? 0)

  async function next() {
    if (step <= 1) {
      const valid = await form.trigger()
      if (!valid) return
      const values = form.getValues()
      const address: Address = { id: 'checkout-address', label: 'Delivery', firstName: values.firstName, lastName: values.lastName, line1: values.line1, city: values.city, region: values.region, postalCode: values.postalCode, country: 'India', phone: values.phone }
      checkout.setEmail(values.email)
      checkout.setAddress(address)
    }
    if (step === 2 && !checkout.shippingMethodId) {
      if (!enabledShipping.length) { setError('No delivery method is currently available.'); return }
      checkout.setShipping(enabledShipping[0].id)
    }
    if (step === 3 && !enabledPayments.some((method) => method.id === checkout.paymentMethodId)) {
      setError('Select an enabled payment method.')
      return
    }
    setError('')
    setStep((current) => Math.min(4, current + 1))
  }

  async function placeOrder() {
    if (
      !checkout.address ||
      !termsAccepted ||
      !cart.items.length ||
      !enabledPayments.some((method) => method.id === checkout.paymentMethodId)
    ) return
    setLoading(true); setError('')
    try {
      const simulateDecline =
        checkout.paymentMethodId === 'pay-card' &&
        mockCardNumber.replaceAll(/\s|-/g, '').endsWith('0000')
      await checkoutRequest.mutateAsync(simulateDecline)
      const createdAt = new Date()
      const estimatedDelivery = new Date(createdAt)
      estimatedDelivery.setDate(createdAt.getDate() + 5)
      const order: Order = {
        id: `ARV-${1100 + checkout.orders.length}`,
        customerId: signedInCustomer?.id ?? 'guest',
        customerName: `${checkout.address.firstName} ${checkout.address.lastName}`,
        email: checkout.email,
        items: cart.items.map((item) => ({ id: item.id, productId: item.productId, name: item.name, image: item.image, quantity: item.quantity, unitPrice: item.price, selectedOptions: item.selectedOptions })),
        shippingAddress: checkout.address,
        status: 'placed',
        paymentStatus: checkout.paymentMethodId === 'pay-cod' ? 'pending' : 'paid',
        paymentMethod: paymentMethods.find((item) => item.id === checkout.paymentMethodId)?.name ?? 'Mock payment',
        ...totals,
        createdAt: createdAt.toISOString(),
        estimatedDelivery: estimatedDelivery.toISOString(),
      }
      checkout.addOrder(order)
      cart.clear()
      navigate(`/order-success/${order.id}`)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Checkout failed. Try again.')
    } finally { setLoading(false) }
  }

  if (!cart.items.length && step < 4) return <div className="container-shell py-20 text-center"><h1 className="heading text-4xl">Your bag is empty</h1><Button className="mt-5" onClick={() => navigate('/products')}>Return to shop</Button></div>

  return (
    <div className="container-shell py-10 md:py-14">
      <PageHeader eyebrow="SECURE MOCK CHECKOUT" title="Checkout" description="No real payment details are collected or processed." />
      <ol className="mt-8 flex overflow-x-auto border-y border-[var(--color-border)] py-4">{steps.map((label, index) => <li className={cn('flex min-w-max flex-1 items-center gap-2 pr-5 text-xs font-semibold', index <= step ? 'text-[var(--color-text-primary)]' : 'text-[var(--color-text-muted)]')} key={label}><span className={cn('grid size-6 place-items-center rounded-full border', index < step && 'border-[var(--color-success)] bg-[var(--color-success)] text-white')}>{index < step ? <Check className="size-3" /> : index + 1}</span>{label}</li>)}</ol>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        <Card className="p-6 md:p-8">
          {step <= 1 && <form className="grid gap-5" onSubmit={(event) => { event.preventDefault(); void next() }}><h2 className="heading text-2xl">{step === 0 ? 'Customer information' : 'Delivery address'}</h2>{signedInCustomer && <p className="text-sm text-[var(--color-text-muted)]">Checking out as {signedInCustomer.name}. Your order will be added to this account.</p>}{savedAddresses.length > 0 && <fieldset><legend className="mb-2 text-sm font-semibold">Saved addresses</legend><div className="grid gap-2 sm:grid-cols-2">{savedAddresses.map((address) => <button className="border border-[var(--color-border)] p-3 text-left text-sm hover:border-[var(--color-primary)]" type="button" key={address.id} onClick={() => form.reset({ email: form.getValues('email'), firstName: address.firstName, lastName: address.lastName, line1: address.line1, city: address.city, region: address.region, postalCode: address.postalCode, phone: address.phone })}><strong>{address.label}{address.isDefault ? ' · Default' : ''}</strong><span className="mt-1 block text-xs text-[var(--color-text-muted)]">{address.line1}, {address.city}</span></button>)}</div></fieldset>}<Input label="Email" type="email" {...form.register('email')} error={form.formState.errors.email?.message} /><div className="grid gap-4 sm:grid-cols-2"><Input label="First name" {...form.register('firstName')} error={form.formState.errors.firstName?.message} /><Input label="Last name" {...form.register('lastName')} error={form.formState.errors.lastName?.message} /></div><Input label="Street address" {...form.register('line1')} error={form.formState.errors.line1?.message} /><div className="grid gap-4 sm:grid-cols-3"><Input label="City" {...form.register('city')} error={form.formState.errors.city?.message} /><Input label="State" {...form.register('region')} error={form.formState.errors.region?.message} /><Input label="Postcode" {...form.register('postalCode')} error={form.formState.errors.postalCode?.message} /></div><Input label="Phone" {...form.register('phone')} error={form.formState.errors.phone?.message} /><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={billingSame} onChange={(event) => setBillingSame(event.target.checked)} />Billing address is the same as delivery</label>{!billingSame && <div className="grid gap-4 border-t border-[var(--color-border)] pt-5"><h3 className="font-semibold">Billing address</h3><Input label="Billing street address" required /><div className="grid gap-4 sm:grid-cols-3"><Input label="Billing city" required /><Input label="Billing state" required /><Input label="Billing postcode" required /></div></div>}<Button className="justify-self-end" type="submit">Continue</Button></form>}
          {step === 2 && <div><h2 className="heading text-2xl">Delivery method</h2><div className="mt-5 grid gap-3">{enabledShipping.map((method) => <label key={method.id} className={cn('flex cursor-pointer gap-4 border p-4', checkout.shippingMethodId === method.id ? 'border-[var(--color-primary)]' : 'border-[var(--color-border)]')}><input type="radio" name="shipping" checked={(checkout.shippingMethodId ?? enabledShipping[0]?.id) === method.id} onChange={() => checkout.setShipping(method.id)} /><Truck className="size-5" /><span className="flex-1"><strong className="block text-sm">{method.name}</strong><span className="text-xs text-[var(--color-text-muted)]">{method.estimatedDays}</span></span><strong className="text-sm">{method.charge ? formatMoney(method.charge) : 'Free'}</strong></label>)}{!enabledShipping.length && <p className="border border-[var(--color-error)]/30 bg-red-50 p-4 text-sm text-[var(--color-error)]">No shipping method is enabled. Contact the store before continuing.</p>}</div><Button className="mt-6 float-right" onClick={next} disabled={!enabledShipping.length}>Continue</Button></div>}
          {step === 3 && <div><h2 className="heading text-2xl">Payment method</h2><p className="mt-2 flex items-center gap-2 text-xs text-[var(--color-text-muted)]"><LockKeyhole className="size-3" /> Test mode. Do not enter real card information.</p><div className="mt-5 grid gap-3">{enabledPayments.map((method) => <label key={method.id} className={cn('flex cursor-pointer items-center gap-4 border p-4', checkout.paymentMethodId === method.id ? 'border-[var(--color-primary)]' : 'border-[var(--color-border)]')}><input type="radio" name="payment" checked={checkout.paymentMethodId === method.id} onChange={() => { checkout.setPayment(method.id); setError('') }} /><CreditCard className="size-5" /><span><strong className="block text-sm">{method.name}</strong><span className="text-xs text-[var(--color-text-muted)]">{method.description}</span></span><span className="ml-auto bg-amber-100 px-2 py-1 text-[10px] font-semibold text-amber-800">TEST</span></label>)}{!enabledPayments.length && <p className="border border-[var(--color-error)]/30 bg-red-50 p-4 text-sm text-[var(--color-error)]">No payment method is enabled.</p>}</div>{checkout.paymentMethodId === 'pay-card' && <div className="mt-4 grid gap-3 border border-dashed border-[var(--color-border)] p-4"><Input label="Mock card number" value={mockCardNumber} onChange={(event) => setMockCardNumber(event.target.value)} placeholder="4242 4242 4242 4242" aria-describedby="mock-card-help" /><p id="mock-card-help" className="text-xs text-[var(--color-text-muted)]">Use any mock number ending in 0000 to simulate a declined payment.</p><div className="grid grid-cols-2 gap-3"><Input label="Expiry" placeholder="MM/YY" /><Input label="Mock CVV" placeholder="123" /></div></div>}<Button className="mt-6 float-right" onClick={next} disabled={!enabledPayments.length}>Review order</Button></div>}
          {step === 4 && <div><h2 className="heading text-2xl">Review your order</h2><div className="mt-5 grid gap-4 text-sm"><div className="border-b border-[var(--color-border)] pb-4"><p className="font-semibold">Deliver to</p><p className="mt-1 text-[var(--color-text-muted)]">{checkout.address?.firstName} {checkout.address?.lastName}, {checkout.address?.line1}, {checkout.address?.city} {checkout.address?.postalCode}</p></div><div className="border-b border-[var(--color-border)] pb-4"><p className="font-semibold">Delivery</p><p className="mt-1 text-[var(--color-text-muted)]">{selectedShipping?.name}, {selectedShipping?.estimatedDays}</p></div><div><p className="font-semibold">Payment</p><p className="mt-1 text-[var(--color-text-muted)]">{paymentMethods.find((item) => item.id === checkout.paymentMethodId)?.name}</p></div></div><label className="mt-6 flex items-start gap-2 text-sm"><input required type="checkbox" className="mt-1" checked={termsAccepted} onChange={(event) => setTermsAccepted(event.target.checked)} />I agree to the terms and confirm this is a simulated order.</label><Button loading={loading} disabled={!termsAccepted} className="mt-6 w-full" size="lg" onClick={placeOrder}>Place mock order · {formatMoney(totals.total)}</Button></div>}
          {error && <p className="mt-5 text-sm text-[var(--color-error)]" role="alert">{error}</p>}
          {step > 0 && <button className="mt-6 text-sm underline" onClick={() => setStep((current) => current - 1)}>Back</button>}
        </Card>
        <aside><h2 className="heading text-2xl">Order summary</h2><div className="mt-4 divide-y divide-[var(--color-border)]">{cart.items.map((item) => <div className="flex gap-3 py-3" key={item.id}><div className="relative"><img className="size-16 object-cover" src={item.image} alt="" /><span className="absolute -right-2 -top-2 grid size-5 place-items-center rounded-full bg-[var(--color-primary)] text-[10px] text-white">{item.quantity}</span></div><div className="flex-1 text-sm"><p className="font-semibold">{item.name}</p><p className="text-xs text-[var(--color-text-muted)]">{Object.values(item.selectedOptions).join(', ')}</p></div><strong className="text-sm">{formatMoney(item.price * item.quantity)}</strong></div>)}</div><dl className="mt-5 grid gap-2 border-t border-[var(--color-border)] pt-4 text-sm"><div className="flex justify-between"><dt>Subtotal</dt><dd>{formatMoney(totals.subtotal)}</dd></div><div className="flex justify-between"><dt>Discount</dt><dd>−{formatMoney(totals.discount)}</dd></div><div className="flex justify-between"><dt>Shipping</dt><dd>{formatMoney(totals.shipping)}</dd></div><div className="flex justify-between"><dt>Tax</dt><dd>{formatMoney(totals.tax)}</dd></div><div className="mt-2 flex justify-between border-t border-[var(--color-border)] pt-4 text-lg font-semibold"><dt>Total</dt><dd>{formatMoney(totals.total)}</dd></div></dl></aside>
      </div>
    </div>
  )
}
