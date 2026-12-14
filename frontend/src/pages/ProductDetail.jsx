import { ArrowLeft, ArrowRight, Check, Heart, Minus, Plus, ShoppingBag, Star } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import api from '../services/api'

function formatPrice(value) {
  return `Rs. ${Number(value).toLocaleString('en-IN')}`
}

export default function ProductDetail() {
  const { productId } = useParams()
  const { user } = useAuth()
  const { addItem } = useCart()
  const navigate = useNavigate()

  const [product, setProduct] = useState(null)
  const [selectedColor, setSelectedColor] = useState('')
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedVariant, setSelectedVariant] = useState(null)
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [reviews, setReviews] = useState([])
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' })
  const [reviewStatus, setReviewStatus] = useState('')
  const [submittingReview, setSubmittingReview] = useState(false)

  useEffect(() => {
    api.get(`/products/${productId}`)
      .then(({ data }) => {
        setProduct(data)
        const initialVar = data.variants?.find((v) => v.is_active && v.stock_quantity > 0) || data.variants?.[0]
        if (initialVar) {
          setSelectedVariant(initialVar)
          setSelectedColor(initialVar.color)
          setSelectedSize(initialVar.size)
        }
      })
      .catch(() => setError('This piece could not be found.'))

    api.get(`/products/${productId}/reviews`)
      .then(({ data }) => setReviews(data))
      .catch(() => setReviews([]))

    if (user) {
      api.get('/wishlist')
        .then(({ data }) => {
          const found = data.some((item) => String(item.product_id) === String(productId))
          setIsWishlisted(found)
        })
        .catch(() => {})
    }
  }, [productId, user])

  useEffect(() => {
    if (!product || !product.variants?.length) return
    let match = product.variants.find((v) => v.color === selectedColor && v.size === selectedSize && v.is_active)
    if (!match) {
      match = product.variants.find((v) => v.color === selectedColor && v.is_active) || product.variants.find((v) => v.size === selectedSize && v.is_active) || product.variants[0]
      if (match) {
        setSelectedColor(match.color)
        setSelectedSize(match.size)
      }
    }
    setSelectedVariant(match || null)
    setQuantity(1)
  }, [selectedColor, selectedSize, product])

  if (error) {
    return (
      <section className="mx-auto max-w-7xl px-5 py-24 text-center">
        <p className="font-serif text-3xl">{error}</p>
        <Link to="/products" className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em]">
          <ArrowLeft size={15} /> Back to shop
        </Link>
      </section>
    )
  }

  if (!product) {
    return <section className="mx-auto max-w-7xl px-5 py-24 text-sm text-[#6d7d75]">Loading the piece...</section>
  }

  const images = product.images?.length > 0 ? product.images : [{ image_url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=85', alt_text: product.name }]
  const colors = [...new Set(product.variants?.map((variant) => variant.color) || [])]
  const sizes = [...new Set(product.variants?.map((variant) => variant.size) || [])]
  const price = selectedVariant?.sale_price || selectedVariant?.price || product.sale_price || product.base_price

  async function addToCart() {
    if (!selectedVariant) return
    setStatus('')
    try {
      await addItem(selectedVariant.id, quantity)
      setStatus('Added to your bag.')
      setTimeout(() => setStatus(''), 3000)
    } catch (requestError) {
      setStatus(requestError.response?.data?.detail || 'Could not add this piece.')
    }
  }

  async function toggleWishlist() {
    if (!user) {
      navigate('/login')
      return
    }
    try {
      if (isWishlisted) {
        await api.delete(`/wishlist/${product.id}`)
        setIsWishlisted(false)
      } else {
        await api.post(`/wishlist/${product.id}`)
        setIsWishlisted(true)
      }
    } catch (_) {}
  }

  async function handleReviewSubmit(e) {
    e.preventDefault()
    if (!user) {
      navigate('/login')
      return
    }
    setSubmittingReview(true)
    setReviewStatus('')
    try {
      const { data } = await api.post(`/products/${product.id}/reviews`, reviewForm)
      setReviews([data, ...reviews])
      setReviewForm({ rating: 5, title: '', comment: '' })
      setReviewStatus('Thank you! Your review has been added.')
    } catch (err) {
      setReviewStatus(err.response?.data?.detail || 'Could not submit your review.')
    } finally {
      setSubmittingReview(false)
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-5 py-10 lg:px-10 lg:py-16">
      <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
        <div className="grid gap-3 sm:grid-cols-[92px_1fr]">
          <div className="order-2 flex gap-3 overflow-auto sm:order-1 sm:flex-col">
            {images.map((image, index) => (
              <button
                type="button"
                key={image.id || index}
                onClick={() => setSelectedImage(index)}
                className={`shrink-0 overflow-hidden bg-[#d5c8b4] transition ${selectedImage === index ? 'ring-2 ring-[#19332c]' : 'opacity-70 hover:opacity-100'}`}
              >
                <img
                  src={image.image_url}
                  alt={image.alt_text || product.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null
                    e.currentTarget.src = '/images/marigold-kurta.jpg'
                  }}
                  className="h-20 w-16 object-cover sm:h-24 sm:w-[92px]"
                />
              </button>
            ))}
          </div>
          <div className="order-1 overflow-hidden bg-[#d5c8b4] sm:order-2">
            <img
              src={images[selectedImage]?.image_url}
              alt={images[selectedImage]?.alt_text || product.name}
              onError={(e) => {
                e.currentTarget.onerror = null
                e.currentTarget.src = '/images/marigold-kurta.jpg'
              }}
              className="aspect-[0.82] w-full object-cover"
            />
          </div>
        </div>

        <div className="lg:pt-4">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#c96e4b]">{product.brand}</p>
          <h1 className="mt-4 font-serif text-5xl leading-[0.96] tracking-[-0.05em]">{product.name}</h1>
          <p className="mt-5 max-w-lg text-sm leading-6 text-[#6d7d75]">{product.short_description || product.description}</p>
          
          <div className="mt-7 flex items-baseline gap-3">
            <span className="text-2xl font-medium">{formatPrice(price)}</span>
            {product.sale_price && (
              <span className="text-sm text-[#8b918b] line-through">{formatPrice(product.base_price)}</span>
            )}
          </div>
          
          <p className="mt-2 text-xs uppercase tracking-[0.14em] text-[#6d7d75]">
            SKU: {selectedVariant?.sku || product.sku}
          </p>

          <div className="mt-9 border-t border-[#d6d0c6] pt-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-[0.16em]">Color: {selectedColor || 'Select'}</span>
              <span className="text-xs text-[#6d7d75]">
                {selectedVariant ? `${selectedVariant.stock_quantity} available` : 'Out of stock'}
              </span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {colors.map((color) => (
                <button
                  type="button"
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  className={`border px-4 py-2 text-xs font-medium transition ${selectedColor === color ? 'border-[#19332c] bg-[#19332c] text-[#f6f2eb]' : 'border-[#bdb7ad] hover:border-[#19332c]'}`}
                >
                  {color}
                </button>
              ))}
            </div>

            <div className="mt-7 flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-[0.16em]">Size: {selectedSize || 'Select'}</p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {sizes.map((size) => {
                const variantForSize = product.variants?.find((v) => v.color === selectedColor && v.size === size)
                const isAvailable = variantForSize && variantForSize.stock_quantity > 0
                return (
                  <button
                    type="button"
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`border px-4 py-2 text-xs font-medium transition ${selectedSize === size ? 'border-[#19332c] bg-[#19332c] text-[#f6f2eb]' : 'border-[#bdb7ad] hover:border-[#19332c]'} ${!isAvailable ? 'opacity-40' : ''}`}
                  >
                    {size} {!isAvailable && '(Sold out)'}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-8 flex gap-3">
            <div className="flex items-center border border-[#19332c]">
              <button type="button" className="p-3" onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Decrease quantity">
                <Minus size={15} />
              </button>
              <span className="w-8 text-center text-sm font-medium">{quantity}</span>
              <button type="button" className="p-3" onClick={() => setQuantity((value) => Math.min(selectedVariant?.stock_quantity || 1, value + 1))} aria-label="Increase quantity">
                <Plus size={15} />
              </button>
            </div>

            <button
              type="button"
              disabled={!selectedVariant?.stock_quantity}
              onClick={addToCart}
              className="flex flex-1 items-center justify-center gap-3 bg-[#19332c] px-4 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#f6f2eb] hover:bg-[#254d42] transition disabled:opacity-50"
            >
              <ShoppingBag size={16} /> {selectedVariant?.stock_quantity ? 'Add to bag' : 'Sold out'}
            </button>

            <button
              type="button"
              onClick={toggleWishlist}
              className="border border-[#19332c] p-3 hover:bg-[#eee8dd] transition"
              aria-label="Save product"
            >
              <Heart size={18} className={isWishlisted ? 'fill-[#c96e4b] text-[#c96e4b]' : ''} />
            </button>
          </div>

          {status && (
            <p className="mt-4 flex items-center gap-2 text-sm font-medium text-[#c96e4b]">
              <Check size={16} /> {status}
            </p>
          )}

          <div className="mt-10 grid gap-4 border-t border-[#d6d0c6] pt-6 text-sm leading-6 text-[#48635b] sm:grid-cols-2">
            <p><strong className="block text-xs uppercase tracking-[0.14em] text-[#19332c]">Shipping</strong>Complimentary delivery on orders over Rs. 2,500.</p>
            <p><strong className="block text-xs uppercase tracking-[0.14em] text-[#19332c]">Returns</strong>Easy exchanges & returns within 7 days.</p>
          </div>
        </div>
      </div>

      <div className="mt-16 grid gap-8 border-t border-[#d6d0c6] pt-10 lg:grid-cols-2">
        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em]">About the piece</p>
          <p className="max-w-lg text-sm leading-7 text-[#48635b]">{product.description}</p>
        </div>
        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em]">Details & Care</p>
          <ul className="list-inside list-disc space-y-1 text-sm text-[#48635b]">
            <li>100% natural, ethically sourced textiles.</li>
            <li>Gentle hand wash in cold water or dry clean recommended.</li>
            <li>Dry in shade to preserve natural dye luster.</li>
          </ul>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <div className="mt-16 border-t border-[#d6d0c6] pt-10">
        <h2 className="font-serif text-3xl">Reviews ({reviews.length})</h2>
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
          <div className="space-y-6">
            {reviews.length === 0 ? (
              <p className="text-sm text-[#6d7d75]">Be the first to review this piece.</p>
            ) : (
              reviews.map((rev) => (
                <div key={rev.id} className="border-b border-[#d6d0c6] pb-6">
                  <div className="flex items-center gap-1 text-[#c96e4b]">
                    {[...Array(rev.rating || 5)].map((_, i) => (
                      <Star key={i} size={14} className="fill-[#c96e4b]" />
                    ))}
                  </div>
                  {rev.title && <h3 className="mt-2 font-serif text-lg">{rev.title}</h3>}
                  <p className="mt-2 text-sm leading-6 text-[#48635b]">{rev.comment}</p>
                  {rev.is_verified_purchase && (
                    <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#19332c]">
                      <Check size={12} /> Verified Purchase
                    </span>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="bg-[#eee8dd] p-6 sm:p-8 h-fit">
            <h3 className="font-serif text-2xl">Write a review</h3>
            <form onSubmit={handleReviewSubmit} className="mt-5 space-y-4">
              <label className="block text-xs font-bold uppercase tracking-[0.14em]">
                Rating
                <select
                  value={reviewForm.rating}
                  onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                  className="mt-2 block w-full border-b border-[#19332c] bg-transparent py-2 text-sm outline-none"
                >
                  <option value={5}>5 Stars - Exceptional</option>
                  <option value={4}>4 Stars - Very Good</option>
                  <option value={3}>3 Stars - Average</option>
                  <option value={2}>2 Stars - Below Expectations</option>
                  <option value={1}>1 Star - Poor</option>
                </select>
              </label>

              <label className="block text-xs font-bold uppercase tracking-[0.14em]">
                Headline
                <input
                  type="text"
                  placeholder="Summarize your review"
                  value={reviewForm.title}
                  onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                  className="mt-2 block w-full border-b border-[#19332c] bg-transparent py-2 text-sm outline-none"
                />
              </label>

              <label className="block text-xs font-bold uppercase tracking-[0.14em]">
                Your thoughts
                <textarea
                  required
                  rows={4}
                  placeholder="Share details of the fit, fabric, and feel..."
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  className="mt-2 block w-full border-b border-[#19332c] bg-transparent py-2 text-sm outline-none resize-none"
                />
              </label>

              {reviewStatus && <p className="text-xs font-semibold text-[#c96e4b]">{reviewStatus}</p>}

              <button
                type="submit"
                disabled={submittingReview}
                className="w-full bg-[#19332c] py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#f6f2eb] disabled:opacity-50"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
