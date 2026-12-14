import { ArrowLeft, CheckCircle2, Clock, MapPin, Package, ShieldCheck, Truck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import api from '../services/api'

function formatPrice(value) {
  return `Rs. ${Number(value || 0).toLocaleString('en-IN')}`
}

function formatDate(dateStr) {
  if (!dateStr) return 'Recently'
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const statusColors = {
  pending: 'bg-amber-100 text-amber-900 border-amber-300',
  confirmed: 'bg-blue-100 text-blue-900 border-blue-300',
  processing: 'bg-indigo-100 text-indigo-900 border-indigo-300',
  shipped: 'bg-purple-100 text-purple-900 border-purple-300',
  delivered: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  cancelled: 'bg-rose-100 text-rose-900 border-rose-300',
}

export default function OrderDetail() {
  const { orderId } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get(`/orders/${orderId}`)
      .then(({ data }) => setOrder(data))
      .catch(() => setOrder(false))
      .finally(() => setLoading(false))
  }, [orderId])

  if (order === false) {
    return (
      <section className="mx-auto max-w-4xl px-5 py-24 text-center">
        <h1 className="font-serif text-3xl">Order not found.</h1>
        <p className="mt-2 text-sm text-[#6d7d75]">The requested order could not be located in your account.</p>
        <Link to="/account/orders" className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em]">
          <ArrowLeft size={15} /> Back to order history
        </Link>
      </section>
    )
  }

  if (loading || !order) {
    return <section className="mx-auto max-w-4xl px-5 py-24 text-center text-sm text-[#6d7d75]">Loading your order details...</section>
  }

  const addr = order.shipping_address

  return (
    <section className="mx-auto max-w-4xl px-5 py-12 lg:px-10 lg:py-20">
      <div className="flex flex-col justify-between gap-4 border-b border-[#d6d0c6] pb-6 sm:flex-row sm:items-center">
        <div>
          <Link to="/account/orders" className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#6d7d75] hover:text-[#19332c]">
            <ArrowLeft size={13} /> Back to orders
          </Link>
          <h1 className="font-serif text-4xl sm:text-5xl tracking-[-0.04em]">
            Order #{order.order_number}
          </h1>
          <p className="mt-2 text-xs text-[#6d7d75]">
            Placed on {formatDate(order.created_at)}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wider ${statusColors[order.status] || 'bg-gray-100 text-gray-800'}`}>
            <Package size={13} /> {order.status}
          </span>
          <span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wider ${order.payment_status === 'paid' ? 'bg-emerald-100 text-emerald-900 border-emerald-300' : 'bg-amber-100 text-amber-900 border-amber-300'}`}>
            <ShieldCheck size={13} /> Payment: {order.payment_status}
          </span>
        </div>
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-2">
        {/* Shipping Address */}
        <div className="border border-[#d6d0c6] bg-white p-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#c96e4b]">
            <MapPin size={15} /> Delivery Address
          </div>
          {addr ? (
            <div className="mt-3 text-sm leading-6 text-[#48635b]">
              <p className="font-semibold text-[#19332c]">{addr.full_name}</p>
              <p>{addr.address_line1}</p>
              {addr.address_line2 && <p>{addr.address_line2}</p>}
              <p>{addr.city}, {addr.state} - {addr.postal_code}</p>
              <p>{addr.country}</p>
              <p className="mt-2 text-xs font-medium text-[#19332c]">Phone: {addr.phone}</p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-[#6d7d75]">Address details saved with order.</p>
          )}
        </div>

        {/* Payment & Delivery Info */}
        <div className="border border-[#d6d0c6] bg-white p-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#c96e4b]">
            <Truck size={15} /> Payment & Fulfillment
          </div>
          <div className="mt-3 text-sm leading-6 text-[#48635b]">
            <p><strong>Payment Method:</strong> {order.payment_method?.toUpperCase() || 'COD'}</p>
            <p><strong>Payment Status:</strong> {order.payment_status?.toUpperCase()}</p>
            <p><strong>Fulfillment:</strong> {order.status === 'delivered' ? 'Delivered' : 'In Preparation / Dispatch'}</p>
            <p className="mt-2 text-xs text-[#6d7d75]">Standard delivery takes 3–5 business days.</p>
          </div>
        </div>
      </div>

      {/* Ordered Items */}
      <div className="mt-10">
        <h2 className="font-serif text-2xl mb-4">Items in this order</h2>
        <div className="divide-y divide-[#d6d0c6] border-y border-[#d6d0c6]">
          {order.items?.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-4 py-5 text-sm">
              <div>
                <p className="font-semibold text-base">{item.product_name}</p>
                <p className="text-xs uppercase tracking-wider text-[#6d7d75]">SKU: {item.sku} · Qty: {item.quantity}</p>
              </div>
              <div className="text-right">
                <p className="font-medium">{formatPrice(item.subtotal)}</p>
                <p className="text-xs text-[#6d7d75]">{formatPrice(item.price)} each</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Financial Summary */}
      <div className="mt-8 ml-auto max-w-sm bg-[#eee8dd] p-6 space-y-2.5 text-sm">
        <div className="flex justify-between">
          <span className="text-[#6d7d75]">Subtotal</span>
          <span>{formatPrice(order.subtotal)}</span>
        </div>
        {Number(order.discount) > 0 && (
          <div className="flex justify-between text-[#c96e4b]">
            <span>Coupon Discount</span>
            <span>- {formatPrice(order.discount)}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-[#6d7d75]">Shipping</span>
          <span>{Number(order.shipping_charge) === 0 ? 'Complimentary' : formatPrice(order.shipping_charge)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#6d7d75]">GST (5%)</span>
          <span>{formatPrice(order.tax)}</span>
        </div>
        <div className="flex justify-between border-t border-[#19332c] pt-3 text-base font-semibold">
          <span>Total Paid / Due</span>
          <span className="font-serif text-xl">{formatPrice(order.total_amount)}</span>
        </div>
      </div>

      <div className="mt-10 flex gap-4">
        <Link to="/products" className="inline-flex items-center gap-2 bg-[#19332c] px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#f6f2eb] hover:bg-[#254d42] transition">
          Continue Shopping
        </Link>
      </div>
    </section>
  )
}
