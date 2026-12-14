import { ArrowRight, Heart, ShoppingBag, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import api from '../services/api'

function formatPrice(value) {
  return `Rs. ${Number(value).toLocaleString('en-IN')}`
}

export default function Wishlist() {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusMap, setStatusMap] = useState({})
  const { addItem } = useCart()

  useEffect(() => {
    if (!user) {
      setItems([])
      setLoading(false)
      return
    }
    setLoading(true)
    api.get('/wishlist')
      .then(({ data }) => setItems(data))
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
  }, [user])

  async function remove(productId) {
    try {
      await api.delete(`/wishlist/${productId}`)
      setItems((current) => current.filter((item) => item.product_id !== productId))
    } catch (_) {}
  }

  async function moveToCart(product) {
    const variant = product?.variants?.find((v) => v.is_active && v.stock_quantity > 0) || product?.variants?.[0]
    if (!variant) {
      setStatusMap((prev) => ({ ...prev, [product.id]: 'Sold out' }))
      return
    }
    try {
      await addItem(variant.id, 1)
      setStatusMap((prev) => ({ ...prev, [product.id]: 'Added to bag!' }))
      setTimeout(() => {
        setStatusMap((prev) => {
          const next = { ...prev }
          delete next[product.id]
          return next
        })
      }, 2500)
    } catch (err) {
      setStatusMap((prev) => ({ ...prev, [product.id]: err.response?.data?.detail || 'Unavailable' }))
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-5 py-12 lg:px-10 lg:py-20">
      <div className="border-b border-[#d6d0c6] pb-8">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#c96e4b]">Saved pieces</p>
        <h1 className="font-serif text-5xl tracking-[-0.04em]">Your Wishlist.</h1>
        <p className="mt-3 text-sm text-[#6d7d75]">
          {items.length} {items.length === 1 ? 'saved piece' : 'saved pieces'}
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-sm text-[#6d7d75]">Loading your saved pieces...</div>
      ) : items.length === 0 ? (
        <div className="py-24 text-center">
          <Heart size={36} strokeWidth={1} className="mx-auto text-[#bdb7ad]" />
          <p className="mt-4 font-serif text-3xl">Your wishlist is empty.</p>
          <p className="mt-2 text-sm text-[#6d7d75]">Explore our collection and save the pieces you love.</p>
          <Link to="/products" className="mt-8 inline-flex items-center gap-2 border-b border-[#19332c] pb-1 text-xs font-bold uppercase tracking-[0.16em]">
            Explore the shop <ArrowRight size={15} />
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => {
            const product = item.product
            const primaryImage = product?.images?.find((img) => img.is_primary) || product?.images?.[0]
            const price = product?.sale_price || product?.base_price

            return (
              <article key={item.id} className="group flex flex-col justify-between border border-[#d6d0c6] bg-white p-4">
                <div>
                  <div className="relative aspect-[0.8] overflow-hidden bg-[#d5c8b4]">
                    {primaryImage ? (
                      <img
                        src={primaryImage.image_url}
                        alt={primaryImage.alt_text || product?.name}
                        onError={(e) => {
                          e.currentTarget.onerror = null
                          e.currentTarget.src = '/images/marigold-kurta.jpg'
                        }}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-[#6d7d75]">
                        No image
                      </div>
                    )}
                    <button
                      onClick={() => remove(item.product_id)}
                      className="absolute right-2 top-2 rounded-full bg-[#f6f2eb]/90 p-2 text-[#6d7d75] shadow transition hover:bg-white hover:text-[#c96e4b]"
                      aria-label="Remove wishlist item"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <div className="mt-4">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#c96e4b]">
                      {product?.brand || "Friend's Brand"}
                    </p>
                    <h2 className="mt-1 font-serif text-lg leading-snug">
                      <Link to={`/products/${item.product_id}`} className="hover:underline">
                        {product?.name || `Product #${item.product_id}`}
                      </Link>
                    </h2>
                    {price && (
                      <p className="mt-2 text-sm font-medium">
                        {formatPrice(price)}
                        {product?.sale_price && (
                          <span className="ml-2 text-xs text-[#8b918b] line-through font-normal">
                            {formatPrice(product.base_price)}
                          </span>
                        )}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-[#eee8dd]">
                  {statusMap[item.product_id] ? (
                    <p className="text-center text-xs font-semibold text-[#c96e4b] py-2">
                      {statusMap[item.product_id]}
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => moveToCart(product)}
                      className="flex w-full items-center justify-center gap-2 bg-[#19332c] py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#f6f2eb] hover:bg-[#254d42] transition"
                    >
                      <ShoppingBag size={14} /> Add to bag
                    </button>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
