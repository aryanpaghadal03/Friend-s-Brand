import { ArrowRight, Check, CreditCard, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'

import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import api from '../services/api'

function formatPrice(value) {
  return `Rs. ${Number(value).toLocaleString('en-IN')}`
}

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true)
      return
    }
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export default function Checkout() {
  const { user } = useAuth()
  const { cart, clearCart, refreshCart } = useCart()
  const navigate = useNavigate()

  const [address, setAddress] = useState({
    full_name: user?.name || '',
    phone: user?.phone || '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'India',
  })
  const [couponCode, setCouponCode] = useState('')
  const [discount, setDiscount] = useState('0.00')
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!user) return <Navigate to="/login" replace />
  if (!cart.item_count) {
    return (
      <section className="mx-auto max-w-2xl px-5 py-24 text-center">
        <h1 className="font-serif text-4xl">Your bag is empty.</h1>
        <p className="mt-3 text-sm text-[#6d7d75]">Add items to your bag before proceeding to checkout.</p>
        <Link to="/products" className="mt-7 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em]">
          Return to shop <ArrowRight size={15} />
        </Link>
      </section>
    )
  }

  const subtotalNum = Number(cart.subtotal || 0)
  const discountNum = Number(discount || 0)
  const taxableSubtotal = Math.max(0, subtotalNum - discountNum)
  const shippingNum = taxableSubtotal >= 2500 ? 0 : 100
  const taxNum = Math.round(taxableSubtotal * 0.05 * 100) / 100
  const finalTotal = taxableSubtotal + shippingNum + taxNum

  async function validateCoupon() {
    if (!couponCode.trim()) return
    setMessage('')
    try {
      const { data } = await api.post('/coupons/validate', { code: couponCode.trim(), subtotal: cart.subtotal })
      if (data.valid) {
        setDiscount(data.discount)
        setMessage(`Coupon ${data.code} applied! Saved Rs. ${data.discount}`)
      } else {
        setDiscount('0.00')
        setMessage(data.message)
      }
    } catch (_) {
      setMessage('Unable to validate coupon at this time.')
    }
  }

  async function submit(event) {
    event.preventDefault()
    setSubmitting(true)
    setMessage('')

    const idempotencyKey = `FB-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`

    try {
      const { data: order } = await api.post('/orders', {
        shipping_address: address,
        payment_method: paymentMethod,
        coupon_code: couponCode.trim() || null,
        idempotency_key: idempotencyKey,
      })

      if (paymentMethod === 'razorpay') {
        try {
          const { data: paymentData } = await api.post('/payments/create', { order_id: order.id })

          if (!paymentData.public_key) {
            setMessage('Razorpay is in test mode (keys not configured). Order created with pending payment.')
            await refreshCart()
            navigate(`/account/orders/${order.id}`)
            return
          }

          const scriptLoaded = await loadRazorpayScript()
          if (!scriptLoaded || !window.Razorpay) {
            setMessage('Razorpay SDK failed to load. You can complete payment later.')
            await refreshCart()
            navigate(`/account/orders/${order.id}`)
            return
          }

          const options = {
            key: paymentData.public_key,
            amount: Math.round(Number(paymentData.amount) * 100),
            currency: paymentData.currency || 'INR',
            name: "Friend's Brand",
            description: `Order #${order.order_number}`,
            order_id: paymentData.gateway_order_id,
            prefill: {
              name: address.full_name,
              email: user.email,
              contact: address.phone,
            },
            theme: { color: '#19332c' },
            handler: async function (response) {
              try {
                await api.post('/payments/verify', {
                  order_id: order.id,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                })
                await clearCart()
                navigate(`/account/orders/${order.id}`)
              } catch (verifyErr) {
                setMessage(verifyErr.response?.data?.detail || 'Payment verification failed.')
              }
            },
            modal: {
              ondismiss: async function () {
                setMessage('Payment was cancelled. You can complete it from your Orders page.')
                await clearCart()
                navigate(`/account/orders/${order.id}`)
              },
            },
          }

          const rzp = new window.Razorpay(options)
          rzp.open()
          return
        } catch (payErr) {
          setMessage(payErr.response?.data?.detail || 'Could not initiate Razorpay payment.')
          await clearCart()
          navigate(`/account/orders/${order.id}`)
          return
        }
      }

      // COD order success
      await clearCart()
      navigate(`/account/orders/${order.id}`)
    } catch (error) {
      setMessage(error.response?.data?.detail || 'We could not create your order. Please check item availability.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="mx-auto max-w-6xl px-5 py-12 lg:px-10 lg:py-20">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#c96e4b]">Almost yours</p>
      <h1 className="font-serif text-5xl tracking-[-0.04em]">Checkout</h1>

      <form onSubmit={submit} className="mt-10 grid gap-12 lg:grid-cols-[1fr_380px]">
        <div>
          {/* Step 1: Shipping Address */}
          <div className="border-b border-[#d6d0c6] pb-8">
            <div className="mb-6 flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center bg-[#19332c] text-xs font-bold text-[#f6f2eb]">1</span>
              <h2 className="font-serif text-2xl">Shipping address</h2>
            </div>
            
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="text-xs font-bold uppercase tracking-[0.14em]">
                Full name
                <input
                  required
                  value={address.full_name}
                  onChange={(e) => setAddress({ ...address, full_name: e.target.value })}
                  className="mt-2 block w-full border-b border-[#bdb7ad] bg-transparent py-2.5 text-sm font-normal normal-case tracking-normal outline-none focus:border-[#19332c]"
                />
              </label>

              <label className="text-xs font-bold uppercase tracking-[0.14em]">
                Phone
                <input
                  required
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={address.phone}
                  onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                  className="mt-2 block w-full border-b border-[#bdb7ad] bg-transparent py-2.5 text-sm font-normal normal-case tracking-normal outline-none focus:border-[#19332c]"
                />
              </label>

              <label className="text-xs font-bold uppercase tracking-[0.14em] sm:col-span-2">
                Address Line 1 (Flat, House No, Building)
                <input
                  required
                  value={address.address_line1}
                  onChange={(e) => setAddress({ ...address, address_line1: e.target.value })}
                  className="mt-2 block w-full border-b border-[#bdb7ad] bg-transparent py-2.5 text-sm font-normal normal-case tracking-normal outline-none focus:border-[#19332c]"
                />
              </label>

              <label className="text-xs font-bold uppercase tracking-[0.14em] sm:col-span-2">
                Address Line 2 (Area, Landmark - Optional)
                <input
                  value={address.address_line2}
                  onChange={(e) => setAddress({ ...address, address_line2: e.target.value })}
                  className="mt-2 block w-full border-b border-[#bdb7ad] bg-transparent py-2.5 text-sm font-normal normal-case tracking-normal outline-none focus:border-[#19332c]"
                />
              </label>

              <label className="text-xs font-bold uppercase tracking-[0.14em]">
                City
                <input
                  required
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  className="mt-2 block w-full border-b border-[#bdb7ad] bg-transparent py-2.5 text-sm font-normal normal-case tracking-normal outline-none focus:border-[#19332c]"
                />
              </label>

              <label className="text-xs font-bold uppercase tracking-[0.14em]">
                State
                <input
                  required
                  value={address.state}
                  onChange={(e) => setAddress({ ...address, state: e.target.value })}
                  className="mt-2 block w-full border-b border-[#bdb7ad] bg-transparent py-2.5 text-sm font-normal normal-case tracking-normal outline-none focus:border-[#19332c]"
                />
              </label>

              <label className="text-xs font-bold uppercase tracking-[0.14em]">
                Postal code / PIN
                <input
                  required
                  value={address.postal_code}
                  onChange={(e) => setAddress({ ...address, postal_code: e.target.value })}
                  className="mt-2 block w-full border-b border-[#bdb7ad] bg-transparent py-2.5 text-sm font-normal normal-case tracking-normal outline-none focus:border-[#19332c]"
                />
              </label>

              <label className="text-xs font-bold uppercase tracking-[0.14em]">
                Country
                <input
                  disabled
                  value={address.country}
                  className="mt-2 block w-full border-b border-[#bdb7ad] bg-transparent py-2.5 text-sm font-normal normal-case tracking-normal outline-none opacity-70"
                />
              </label>
            </div>
          </div>

          {/* Step 2: Payment Method */}
          <div className="border-b border-[#d6d0c6] py-8">
            <div className="mb-6 flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center bg-[#19332c] text-xs font-bold text-[#f6f2eb]">2</span>
              <h2 className="font-serif text-2xl">Payment method</h2>
            </div>
            
            <div className="space-y-3">
              <label className={`flex cursor-pointer items-center justify-between border p-4 text-sm transition ${paymentMethod === 'cod' ? 'border-[#19332c] bg-[#eee8dd]' : 'border-[#bdb7ad]'}`}>
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="payment"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="accent-[#19332c]"
                  />
                  <div>
                    <span className="font-semibold">Cash on Delivery (COD)</span>
                    <p className="text-xs text-[#6d7d75]">Pay securely with cash or UPI upon delivery</p>
                  </div>
                </div>
              </label>

              <label className={`flex cursor-pointer items-center justify-between border p-4 text-sm transition ${paymentMethod === 'razorpay' ? 'border-[#19332c] bg-[#eee8dd]' : 'border-[#bdb7ad]'}`}>
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="payment"
                    value="razorpay"
                    checked={paymentMethod === 'razorpay'}
                    onChange={() => setPaymentMethod('razorpay')}
                    className="accent-[#19332c]"
                  />
                  <div>
                    <span className="font-semibold">Razorpay Online Payment</span>
                    <p className="text-xs text-[#6d7d75]">Credit/Debit Cards, UPI, Netbanking, Wallets</p>
                  </div>
                </div>
                <CreditCard size={18} className="text-[#6d7d75]" />
              </label>
            </div>
          </div>

          {message && <p className="mt-6 text-sm font-medium text-[#c96e4b]">{message}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="mt-8 flex w-full items-center justify-center gap-3 bg-[#19332c] px-5 py-4 text-xs font-bold uppercase tracking-[0.16em] text-[#f6f2eb] hover:bg-[#254d42] transition disabled:opacity-50"
          >
            {submitting ? 'Placing order...' : `Place order (${formatPrice(finalTotal)})`} <Check size={16} />
          </button>
          
          <div className="mt-4 flex items-center justify-center gap-2 text-xs text-[#6d7d75]">
            <ShieldCheck size={14} /> 256-bit Encrypted & Secure Checkout
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <aside className="h-fit bg-[#eee8dd] p-6 sm:p-8">
          <h2 className="font-serif text-3xl">Order summary</h2>
          
          <div className="mt-6 flex gap-2 border-b border-[#c9c0b4] pb-5">
            <input
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              className="min-w-0 flex-1 border-b border-[#19332c] bg-transparent py-2 text-sm outline-none placeholder:text-[#6d7d75]"
              placeholder="Coupon (e.g. FIRSTLIGHT)"
            />
            <button
              type="button"
              onClick={validateCoupon}
              className="bg-[#19332c] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#f6f2eb] hover:bg-[#254d42] transition"
            >
              Apply
            </button>
          </div>

          <div className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-[#6d7d75]">Bag Subtotal ({cart.item_count} items)</span>
              <span>{formatPrice(subtotalNum)}</span>
            </div>
            
            {discountNum > 0 && (
              <div className="flex justify-between text-[#c96e4b]">
                <span>Coupon Discount</span>
                <span>- {formatPrice(discountNum)}</span>
              </div>
            )}

            <div className="flex justify-between">
              <span className="text-[#6d7d75]">Shipping fee</span>
              <span>{shippingNum === 0 ? <strong className="text-[#19332c]">Complimentary</strong> : formatPrice(shippingNum)}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-[#6d7d75]">Estimated GST (5%)</span>
              <span>{formatPrice(taxNum)}</span>
            </div>

            <div className="flex justify-between border-t border-[#19332c] pt-4 text-base font-semibold">
              <span>Final Total</span>
              <span className="font-serif text-xl">{formatPrice(finalTotal)}</span>
            </div>
          </div>

          {taxableSubtotal < 2500 && (
            <p className="mt-5 text-xs text-[#6d7d75] bg-[#f6f2eb] p-3 rounded">
              Add <strong>{formatPrice(2500 - taxableSubtotal)}</strong> more for complimentary shipping.
            </p>
          )}
        </aside>
      </form>
    </section>
  )
}
