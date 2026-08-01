import { AlertTriangle, ArrowDownRight, ArrowUpRight, PackageOpen } from 'lucide-react'
import { Card, PageHeader, StatusBadge } from '../../components/ui'
import { orders, products } from '../../mocks/data'
import { formatMoney } from '../../utils/commerce'
import { adminIdentity } from '../../config/admin'

const metrics = [
  ['Total revenue', '₹8,42,760', '+12.4%', true],
  ['Total orders', '1,248', '+8.1%', true],
  ['Customers', '3,806', '+5.7%', true],
  ['Conversion rate', '3.84%', '-0.2%', false],
] as const

export function DashboardPage() {
  return (
    <div>
      <PageHeader
        eyebrow="FRIDAY, 31 JULY"
        title={`Good afternoon, ${adminIdentity.name}`}
        description="Here is what is happening across your store today."
      />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(([label, value, change, up]) => (
          <Card className="p-5" key={label}>
            <div className="flex items-start justify-between">
              <p className="text-sm text-[#68726e]">{label}</p>
              <span className={up ? 'text-[#287348]' : 'text-[#b33a35]'}>
                {up ? <ArrowUpRight className="size-4" /> : <ArrowDownRight className="size-4" />}
              </span>
            </div>
            <p className="mt-3 text-2xl font-semibold">{value}</p>
            <p className={`mt-2 text-xs ${up ? 'text-[#287348]' : 'text-[#b33a35]'}`}>
              {change} from last month
            </p>
          </Card>
        ))}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold">Sales over time</h2>
              <p className="text-xs text-[#68726e]">Last 14 days</p>
            </div>
            <strong>₹2,18,400</strong>
          </div>
          <div className="mt-8 flex h-52 items-end gap-2 border-b border-l border-[#dfe3df] pl-3">
            {[36, 52, 44, 67, 48, 72, 61, 80, 58, 77, 69, 88, 73, 92].map((height, index) => (
              <div
                key={index}
                className="flex-1 bg-[var(--color-accent)] transition hover:bg-[var(--color-primary)]"
                style={{ height: `${height}%` }}
                title={`Day ${index + 1}: ${height}`}
              />
            ))}
          </div>
          <div className="mt-3 flex justify-between text-[10px] text-[#68726e]">
            <span>18 Jul</span>
            <span>24 Jul</span>
            <span>31 Jul</span>
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="font-semibold">Orders by status</h2>
          <div className="mt-6 grid gap-4">
            {[
              ['Delivered', 58, '#16794B'],
              ['Shipped', 21, '#0B0B0C'],
              ['Processing', 14, '#FF4F0A'],
              ['Cancelled', 7, '#B83228'],
            ].map(([label, value, color]) => (
              <div key={label as string}>
                <div className="mb-1 flex justify-between text-xs">
                  <span>{label}</span>
                  <strong>{value}%</strong>
                </div>
                <div className="h-2 bg-[#edf0ed]">
                  <div className="h-full" style={{ width: `${value}%`, background: color }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between p-5">
            <h2 className="font-semibold">Recent orders</h2>
            <a href="/admin/orders" className="text-xs font-semibold underline">
              View all
            </a>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead className="bg-[#f4f5f2] text-xs text-[#68726e]">
                <tr>
                  <th className="px-5 py-3">Order</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Total</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 6).map((order) => (
                  <tr className="border-t border-[#e2e5e1]" key={order.id}>
                    <td className="px-5 py-3 font-semibold">{order.id}</td>
                    <td className="px-5 py-3">{order.customerName}</td>
                    <td className="px-5 py-3">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-5 py-3 font-semibold">{formatMoney(order.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="font-semibold">Attention required</h2>
          <div className="mt-5 grid gap-3">
            <div className="flex gap-3 bg-amber-50 p-3">
              <PackageOpen className="size-5 text-amber-700" />
              <div>
                <p className="text-sm font-semibold">4 low-stock products</p>
                <p className="text-xs text-[#68726e]">Review inventory levels</p>
              </div>
            </div>
            <div className="flex gap-3 bg-red-50 p-3">
              <AlertTriangle className="size-5 text-red-700" />
              <div>
                <p className="text-sm font-semibold">
                  {products.filter((p) => p.stock === 0).length} products out of stock
                </p>
                <p className="text-xs text-[#68726e]">Update inventory or unpublish</p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
