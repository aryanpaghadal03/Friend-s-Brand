import { ArrowRight, Minus, Plus, Trash2 } from "lucide-react"
import { Link } from "react-router-dom"

import { useCart } from "../context/CartContext"

function formatPrice(value) {
  return `Rs. ${Number(value || 0).toLocaleString("en-IN")}`
}

export default function CartPage() {
  const { cart, isLoading, error, updateItem, removeItem } = useCart()
  if (isLoading) return <section className="mx-auto max-w-7xl px-5 py-24 text-sm text-[#6d7d75]">Loading your bag...</section>
  if (error) return <section className="mx-auto max-w-7xl px-5 py-24 text-center text-sm text-[#c96e4b]">{error}</section>

  return (
    <section className="mx-auto max-w-7xl px-5 py-12 lg:px-10 lg:py-20">
      <div className="border-b border-[#d6d0c6] pb-8">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#c96e4b]">Your edit</p>
        <h1 className="font-serif text-5xl tracking-[-0.04em]">Your bag.</h1>
        <p className="mt-3 text-sm text-[#6d7d75]">{cart.item_count} {cart.item_count === 1 ? "piece" : "pieces"}</p>
      </div>
      {cart.items.length === 0 ? (
        <div className="py-20 text-center">
          <p className="font-serif text-3xl">Your bag is waiting.</p>
          <Link to="/products" className="mt-7 inline-flex items-center gap-3 border-b border-[#19332c] pb-2 text-xs font-bold uppercase tracking-[0.16em]">
            Continue shopping <ArrowRight size={15} />
          </Link>
        </div>
      ) : (
        <div className="grid gap-12 py-10 lg:grid-cols-[1fr_350px] lg:gap-20">
          <div className="divide-y divide-[#d6d0c6]">
            {cart.items.map((item) => {
              const variant = item.product_variant || {}
              const product = variant.product || {}
              const img = product.images?.find((im) => im.is_primary) || product.images?.[0]
              return (
                <article key={item.id} className="flex gap-4 py-6 first:pt-0">
                  <div className="hidden h-32 w-24 shrink-0 overflow-hidden bg-[#d5c8b4] sm:block">
                    {img && (
                      <img
                        src={img.image_url}
                        alt={img.alt_text || product.name}
                        onError={(e) => {
                          e.currentTarget.onerror = null
                          e.currentTarget.src = "/images/marigold-kurta.jpg"
                        }}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-4">
                    <div className="flex justify-between gap-4">
                      <div>
                        <Link to={product.id ? `/products/${product.id}` : "/products"} className="font-serif text-2xl hover:text-[#c96e4b]">
                          {product.name || "Item"}
                        </Link>
                        <p className="mt-1 text-xs uppercase tracking-[0.13em] text-[#6d7d75]">
                          {variant.color} · {variant.size}
                        </p>
                      </div>
                      <p className="text-sm">{formatPrice(item.price * item.quantity)}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center border border-[#19332c]">
                        <button
                          type="button"
                          className="p-2"
                          onClick={() => (item.quantity > 1 ? updateItem(item.id, item.quantity - 1) : removeItem(item.id))}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-8 text-center text-sm">{item.quantity}</span>
                        <button
                          type="button"
                          className="p-2 disabled:opacity-40"
                          disabled={variant.stock_quantity ? item.quantity >= variant.stock_quantity : false}
                          onClick={() => updateItem(item.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#6d7d75]"
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
          <aside className="h-fit bg-[#eee8dd] p-6 sm:p-8">
            <h2 className="font-serif text-3xl">Summary</h2>
            <div className="mt-7 flex justify-between border-b border-[#c9c0b4] pb-4 text-sm">
              <span>Subtotal</span>
              <span>{formatPrice(cart.subtotal)}</span>
            </div>
            <div className="flex justify-between py-4 text-sm">
              <span>Shipping</span>
              <span>{Number(cart.subtotal) >= 2500 ? "Complimentary" : "Calculated at checkout"}</span>
            </div>
            <div className="flex justify-between border-t border-[#19332c] pt-4 font-semibold">
              <span>Total</span>
              <span>{formatPrice(cart.subtotal)}</span>
            </div>
            <Link to="/checkout" className="mt-8 flex items-center justify-center gap-3 bg-[#19332c] px-5 py-4 text-xs font-bold uppercase tracking-[0.16em] text-[#f6f2eb]">
              Checkout <ArrowRight size={15} />
            </Link>
          </aside>
        </div>
      )}
    </section>
  )
}
