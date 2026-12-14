import {
  AlertTriangle,
  Check,
  CheckCircle,
  Clock,
  Edit2,
  Eye,
  EyeOff,
  Filter,
  Layers,
  Mail,
  MessageSquare,
  Package,
  Percent,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  ShoppingBag,
  Star,
  Tag,
  Trash2,
  TrendingUp,
  UserCheck,
  Users,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'

import api from '../services/api'

function formatPrice(value) {
  return `Rs. ${Number(value || 0).toLocaleString('en-IN')}`
}

function formatDate(dateStr) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const statusOptions = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']
const contactStatusOptions = ['new', 'in_progress', 'resolved']

export default function AdminDashboard() {
  const [tab, setTab] = useState('overview')
  const [metrics, setMetrics] = useState(null)
  const [orders, setOrders] = useState([])
  const [products, setProducts] = useState([])
  const [inventory, setInventory] = useState([])
  const [customers, setCustomers] = useState([])
  const [contacts, setContacts] = useState([])
  const [reviews, setReviews] = useState([])
  const [coupons, setCoupons] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionNotice, setActionNotice] = useState('')

  // Search & Filter States
  const [productSearch, setProductSearch] = useState('')
  const [onlyLowStock, setOnlyLowStock] = useState(false)
  const [contactFilter, setContactFilter] = useState('all')

  // Modals
  const [productModalOpen, setProductModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [couponModalOpen, setCouponModalOpen] = useState(false)
  const [replyingContact, setReplyingContact] = useState(null)
  const [replyText, setReplyText] = useState('')

  // Product Form State
  const initialProductForm = {
    name: '',
    slug: '',
    category_id: '',
    brand: "Friend's Brand",
    description: '',
    short_description: '',
    base_price: '',
    sale_price: '',
    sku: '',
    gender: 'women',
    is_featured: false,
    is_active: true,
    images: [{ image_url: '', alt_text: '', is_primary: true, sort_order: 0 }],
    variants: [{ sku: '', size: 'M', color: 'Sand', price: '', sale_price: '', stock_quantity: 10, is_active: true }],
  }
  const [productForm, setProductForm] = useState(initialProductForm)

  // Coupon Form State
  const initialCouponForm = {
    code: '',
    discount_type: 'percentage',
    discount_value: '',
    minimum_order_amount: '0.00',
    maximum_discount: '',
    usage_limit: 500,
    expiry_date: '',
    is_active: true,
  }
  const [couponForm, setCouponForm] = useState(initialCouponForm)

  async function loadAllData() {
    setLoading(true)
    try {
      const [
        dashRes,
        ordersRes,
        prodRes,
        invRes,
        custRes,
        contRes,
        revRes,
        coupRes,
        catRes,
      ] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/orders'),
        api.get('/admin/products'),
        api.get('/admin/inventory'),
        api.get('/admin/customers'),
        api.get('/admin/contacts'),
        api.get('/admin/reviews'),
        api.get('/admin/coupons'),
        api.get('/categories'),
      ])
      setMetrics(dashRes.data.data)
      setOrders(ordersRes.data)
      setProducts(prodRes.data)
      setInventory(invRes.data)
      setCustomers(custRes.data)
      setContacts(contRes.data)
      setReviews(revRes.data)
      setCoupons(coupRes.data)
      setCategories(catRes.data)
    } catch (_) {
      showNotice('Failed to load administrative data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAllData()
  }, [])

  function showNotice(msg) {
    setActionNotice(msg)
    setTimeout(() => setActionNotice(''), 3500)
  }

  // ==========================================
  // PRODUCT HANDLERS
  // ==========================================

  function openAddProductModal() {
    setEditingProduct(null)
    setProductForm({
      ...initialProductForm,
      category_id: categories[0]?.id || '',
    })
    setProductModalOpen(true)
  }

  function openEditProductModal(product) {
    setEditingProduct(product)
    setProductForm({
      name: product.name,
      slug: product.slug,
      category_id: product.category_id || product.category?.id || '',
      brand: product.brand,
      description: product.description,
      short_description: product.short_description || '',
      base_price: product.base_price,
      sale_price: product.sale_price || '',
      sku: product.sku,
      gender: product.gender || 'women',
      is_featured: product.is_featured,
      is_active: product.is_active,
      images: product.images?.length
        ? product.images.map((img) => ({
            image_url: img.image_url,
            alt_text: img.alt_text || '',
            is_primary: img.is_primary,
            sort_order: img.sort_order,
          }))
        : [{ image_url: '', alt_text: '', is_primary: true, sort_order: 0 }],
      variants: product.variants?.length
        ? product.variants.map((v) => ({
            sku: v.sku,
            size: v.size,
            color: v.color,
            price: v.price,
            sale_price: v.sale_price || '',
            stock_quantity: v.stock_quantity,
            is_active: v.is_active,
          }))
        : [{ sku: '', size: 'M', color: 'Sand', price: product.base_price, sale_price: '', stock_quantity: 10, is_active: true }],
    })
    setProductModalOpen(true)
  }

  async function handleProductSubmit(e) {
    e.preventDefault()
    try {
      const payload = {
        ...productForm,
        category_id: productForm.category_id || null,
        base_price: Number(productForm.base_price),
        sale_price: productForm.sale_price ? Number(productForm.sale_price) : null,
        images: productForm.images.filter((img) => img.image_url.trim() !== ''),
        variants: productForm.variants.map((v) => ({
          ...v,
          price: Number(v.price || productForm.base_price),
          sale_price: v.sale_price ? Number(v.sale_price) : null,
          stock_quantity: Number(v.stock_quantity || 0),
        })),
      }

      if (editingProduct) {
        const { data: updated } = await api.put(`/admin/products/${editingProduct.id}`, payload)
        setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
        showNotice(`Product "${updated.name}" updated successfully!`)
      } else {
        const { data: created } = await api.post('/admin/products', payload)
        setProducts((prev) => [created, ...prev])
        showNotice(`Product "${created.name}" created successfully!`)
      }

      setProductModalOpen(false)
      loadAllData() // refresh inventory & metrics
    } catch (err) {
      showNotice(err.response?.data?.detail || err.response?.data?.message || 'Error saving product.')
    }
  }

  async function handleDeleteProduct(productId) {
    if (!window.confirm('Are you sure you want to deactivate this product?')) return
    try {
      await api.delete(`/admin/products/${productId}`)
      setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, is_active: false } : p)))
      showNotice('Product deactivated successfully.')
    } catch (err) {
      showNotice('Failed to deactivate product.')
    }
  }

  // ==========================================
  // INVENTORY / STOCK HANDLERS
  // ==========================================

  async function handleStockChange(variantId, newQty) {
    if (newQty < 0) return
    try {
      const { data: updated } = await api.put(`/admin/inventory/${variantId}`, { stock_quantity: newQty })
      setInventory((prev) => prev.map((v) => (v.id === variantId ? updated : v)))
      showNotice(`Stock for SKU ${updated.sku} updated to ${updated.stock_quantity}.`)
    } catch (err) {
      showNotice('Failed to update stock quantity.')
    }
  }

  // ==========================================
  // ORDER STATUS HANDLERS
  // ==========================================

  async function handleOrderStatusChange(orderId, newStatus) {
    try {
      const { data: updated } = await api.put(`/orders/${orderId}/status`, { status: newStatus })
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)))
      showNotice(`Order #${updated.order_number} status changed to ${newStatus}.`)
    } catch (err) {
      showNotice('Failed to update order status.')
    }
  }

  // ==========================================
  // REVIEW MODERATION HANDLERS
  // ==========================================

  async function handleToggleReviewApproval(reviewId, currentStatus) {
    try {
      const { data: updated } = await api.put(`/admin/reviews/${reviewId}/status`, { is_approved: !currentStatus })
      setReviews((prev) => prev.map((r) => (r.id === reviewId ? updated : r)))
      showNotice(updated.is_approved ? 'Review approved for public display.' : 'Review hidden from store.')
    } catch (err) {
      showNotice('Failed to update review status.')
    }
  }

  async function handleDeleteReview(reviewId) {
    if (!window.confirm('Delete this customer review permanently?')) return
    try {
      await api.delete(`/admin/reviews/${reviewId}`)
      setReviews((prev) => prev.filter((r) => r.id !== reviewId))
      showNotice('Review deleted.')
    } catch (err) {
      showNotice('Failed to delete review.')
    }
  }

  // ==========================================
  // CUSTOMER INQUIRY & REPLY HANDLERS
  // ==========================================

  function openReplyModal(contact) {
    setReplyingContact(contact)
    setReplyText(contact.admin_reply || '')
  }

  async function handleSendReply(e) {
    e.preventDefault()
    if (!replyText.trim()) return
    try {
      const { data: updated } = await api.put(`/admin/contacts/${replyingContact.id}/reply`, {
        reply: replyText.trim(),
        status: 'resolved',
      })
      setContacts((prev) => prev.map((c) => (c.id === updated.id ? updated : c)))
      setReplyingContact(null)
      showNotice('Reply saved and marked as resolved.')
    } catch (err) {
      showNotice('Failed to send reply.')
    }
  }

  // ==========================================
  // COUPON HANDLERS
  // ==========================================

  async function handleCreateCoupon(e) {
    e.preventDefault()
    try {
      const payload = {
        ...couponForm,
        discount_value: Number(couponForm.discount_value),
        minimum_order_amount: Number(couponForm.minimum_order_amount || 0),
        maximum_discount: couponForm.maximum_discount ? Number(couponForm.maximum_discount) : null,
        usage_limit: couponForm.usage_limit ? Number(couponForm.usage_limit) : null,
        expiry_date: couponForm.expiry_date || null,
      }
      const { data: created } = await api.post('/admin/coupons', payload)
      setCoupons((prev) => [created, ...prev])
      setCouponModalOpen(false)
      setCouponForm(initialCouponForm)
      showNotice(`Coupon ${created.code} created!`)
    } catch (err) {
      showNotice(err.response?.data?.detail || 'Failed to create coupon.')
    }
  }

  async function handleToggleCouponActive(couponId, currentStatus) {
    try {
      const { data: updated } = await api.put(`/admin/coupons/${couponId}`, { is_active: !currentStatus })
      setCoupons((prev) => prev.map((c) => (c.id === couponId ? updated : c)))
      showNotice(`Coupon ${updated.code} is now ${updated.is_active ? 'Active' : 'Inactive'}.`)
    } catch (err) {
      showNotice('Failed to update coupon.')
    }
  }

  async function handleDeleteCoupon(couponId) {
    if (!window.confirm('Permanently delete this coupon?')) return
    try {
      await api.delete(`/admin/coupons/${couponId}`)
      setCoupons((prev) => prev.filter((c) => c.id !== couponId))
      showNotice('Coupon deleted.')
    } catch (err) {
      showNotice('Failed to delete coupon.')
    }
  }

  // Filtered Lists
  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.sku.toLowerCase().includes(productSearch.toLowerCase())
  )

  const filteredInventory = onlyLowStock
    ? inventory.filter((v) => v.stock_quantity <= 5)
    : inventory

  const filteredContacts =
    contactFilter === 'all'
      ? contacts
      : contacts.filter((c) => c.status === contactFilter)

  return (
    <section className="mx-auto max-w-7xl px-5 py-10 lg:px-10 lg:py-16">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#d6d0c6] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#c96e4b]">
            <ShieldAlert size={14} /> Store Operations Console
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl tracking-[-0.04em]">Admin Headquarters</h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={openAddProductModal}
            className="flex items-center gap-2 bg-[#19332c] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#f6f2eb] hover:bg-[#254d42] transition"
          >
            <Plus size={14} /> Add Product
          </button>
          <button
            onClick={loadAllData}
            disabled={loading}
            className="flex items-center gap-2 border border-[#19332c] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#19332c] hover:text-[#f6f2eb] transition"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>
      </div>

      {actionNotice && (
        <div className="mt-6 flex items-center justify-between rounded bg-[#19332c] px-4 py-3 text-xs font-medium text-[#f6f2eb] shadow">
          <span>{actionNotice}</span>
          <button onClick={() => setActionNotice('')}><X size={14} /></button>
        </div>
      )}

      {/* Tabs Navigation */}
      <div className="mt-8 flex gap-1 border-b border-[#d6d0c6] overflow-x-auto pb-px">
        {[
          { id: 'overview', label: 'Overview', icon: TrendingUp },
          { id: 'products', label: `Products (${products.length})`, icon: Layers },
          { id: 'inventory', label: `Inventory (${inventory.length})`, icon: Tag },
          { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
          { id: 'reviews', label: `Reviews (${reviews.length})`, icon: Star },
          { id: 'inquiries', label: `Support (${contacts.filter((c) => c.status === 'new').length} New)`, icon: Mail },
          { id: 'coupons', label: `Coupons (${coupons.length})`, icon: Percent },
          { id: 'customers', label: `Customers (${customers.length})`, icon: Users },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex shrink-0 items-center gap-2 px-4 py-3 text-xs font-bold uppercase tracking-[0.14em] border-b-2 transition ${
              tab === id
                ? 'border-[#19332c] text-[#19332c] bg-[#eee8dd]/60'
                : 'border-transparent text-[#6d7d75] hover:text-[#19332c]'
            }`}
          >
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      {/* ========================================================= */}
      {/* TAB 1: OVERVIEW */}
      {/* ========================================================= */}
      {tab === 'overview' && metrics && (
        <div className="mt-8 space-y-10">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="border border-[#d6d0c6] bg-white p-6 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#6d7d75]">Net Revenue</p>
              <p className="mt-3 font-serif text-3xl text-[#19332c]">{formatPrice(metrics.revenue)}</p>
              <p className="mt-2 text-xs text-[#6d7d75]">Processed store sales</p>
            </div>

            <div className="border border-[#d6d0c6] bg-white p-6 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#6d7d75]">Total Orders</p>
              <p className="mt-3 font-serif text-3xl text-[#19332c]">{metrics.orders}</p>
              <p className="mt-2 text-xs font-semibold text-[#c96e4b]">{metrics.pending_orders} pending fulfillment</p>
            </div>

            <div className="border border-[#d6d0c6] bg-white p-6 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#6d7d75]">Active Products</p>
              <p className="mt-3 font-serif text-3xl text-[#19332c]">{metrics.products}</p>
              <p className="mt-2 text-xs text-amber-700 font-semibold">{metrics.low_stock_variants} variants low stock</p>
            </div>

            <div className="border border-[#d6d0c6] bg-white p-6 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#6d7d75]">Pending Reviews</p>
              <p className="mt-3 font-serif text-3xl text-[#19332c]">{metrics.pending_reviews}</p>
              <p className="mt-2 text-xs text-[#6d7d75]">{metrics.new_inquiries} new inquiries awaiting reply</p>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            {/* Quick Actions Card */}
            <div className="border border-[#d6d0c6] bg-[#eee8dd]/50 p-6">
              <h2 className="font-serif text-2xl">Quick Store Actions</h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <button
                  onClick={openAddProductModal}
                  className="flex items-center gap-2 border border-[#19332c] bg-white p-3 text-xs font-bold uppercase tracking-wider hover:bg-[#19332c] hover:text-white transition"
                >
                  <Plus size={14} /> Add New Product
                </button>
                <button
                  onClick={() => { setCouponModalOpen(true); setCouponForm(initialCouponForm) }}
                  className="flex items-center gap-2 border border-[#19332c] bg-white p-3 text-xs font-bold uppercase tracking-wider hover:bg-[#19332c] hover:text-white transition"
                >
                  <Percent size={14} /> Create Discount Coupon
                </button>
                <button
                  onClick={() => setTab('inventory')}
                  className="flex items-center gap-2 border border-[#19332c] bg-white p-3 text-xs font-bold uppercase tracking-wider hover:bg-[#19332c] hover:text-white transition"
                >
                  <Tag size={14} /> Adjust Stock Quantity
                </button>
                <button
                  onClick={() => setTab('inquiries')}
                  className="flex items-center gap-2 border border-[#19332c] bg-white p-3 text-xs font-bold uppercase tracking-wider hover:bg-[#19332c] hover:text-white transition"
                >
                  <Mail size={14} /> View Customer Inquiries
                </button>
              </div>
            </div>

            {/* Low Stock Watch */}
            <div className="border border-[#d6d0c6] bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl">Low Stock Monitor (≤ 5)</h2>
                <button onClick={() => setTab('inventory')} className="text-xs font-bold uppercase tracking-wider text-[#c96e4b]">
                  View all
                </button>
              </div>
              <div className="mt-4 divide-y divide-[#eee8dd]">
                {inventory
                  .filter((v) => v.stock_quantity <= 5)
                  .slice(0, 5)
                  .map((v) => (
                    <div key={v.id} className="flex items-center justify-between py-2.5 text-xs">
                      <div>
                        <span className="font-mono font-bold text-[#19332c]">{v.sku}</span>
                        <span className="ml-2 text-[#6d7d75]">({v.color} / {v.size})</span>
                      </div>
                      <span className="font-bold text-amber-700">{v.stock_quantity} left</span>
                    </div>
                  ))}
                {!inventory.filter((v) => v.stock_quantity <= 5).length && (
                  <p className="py-4 text-xs text-[#6d7d75]">All product variants have healthy stock levels.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 2: PRODUCT MANAGEMENT */}
      {/* ========================================================= */}
      {tab === 'products' && (
        <div className="mt-8 space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="relative max-w-sm flex-1">
              <Search size={16} className="absolute left-3 top-3 text-[#6d7d75]" />
              <input
                type="text"
                placeholder="Search products by name or SKU..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className="w-full border border-[#bdb7ad] bg-white py-2 pl-9 pr-4 text-xs outline-none focus:border-[#19332c]"
              />
            </div>
            <button
              onClick={openAddProductModal}
              className="flex items-center gap-2 bg-[#19332c] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#f6f2eb]"
            >
              <Plus size={14} /> Add Product
            </button>
          </div>

          <div className="overflow-x-auto border border-[#d6d0c6] bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#d6d0c6] bg-[#eee8dd] text-[11px] font-bold uppercase tracking-[0.14em] text-[#19332c]">
                <tr>
                  <th className="p-4">Piece</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">SKU</th>
                  <th className="p-4">Variants / Stock</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d6d0c6]">
                {filteredProducts.map((p) => {
                  const primaryImg = p.images?.find((img) => img.is_primary) || p.images?.[0]
                  const totalStock = p.variants?.reduce((sum, v) => sum + (v.stock_quantity || 0), 0) || 0
                  return (
                    <tr key={p.id} className="hover:bg-[#fcfbf9]">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-10 shrink-0 overflow-hidden bg-[#d5c8b4]">
                            {primaryImg ? (
                              <img
                                src={primaryImg.image_url}
                                alt={p.name}
                                onError={(e) => {
                                  e.currentTarget.onerror = null
                                  e.currentTarget.src = '/images/marigold-kurta.jpg'
                                }}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-[9px] text-[#6d7d75]">No img</div>
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-sm text-[#19332c]">{p.name}</p>
                            <p className="text-[11px] text-[#6d7d75]">{p.brand} {p.is_featured && '· ★ Featured'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">{p.category?.name || 'Unassigned'}</td>
                      <td className="p-4">
                        <p className="font-semibold">{formatPrice(p.sale_price || p.base_price)}</p>
                        {p.sale_price && (
                          <p className="text-[10px] text-[#8b918b] line-through">{formatPrice(p.base_price)}</p>
                        )}
                      </td>
                      <td className="p-4 font-mono">{p.sku}</td>
                      <td className="p-4">
                        <span className="font-semibold">{totalStock} units</span>
                        <p className="text-[10px] text-[#6d7d75]">({p.variants?.length || 0} variants)</p>
                      </td>
                      <td className="p-4">
                        <span className={`inline-block px-2 py-0.5 text-[10px] font-bold uppercase rounded ${p.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                          {p.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditProductModal(p)}
                            className="p-1.5 hover:bg-[#eee8dd] rounded text-[#19332c]"
                            title="Edit product"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p.id)}
                            className="p-1.5 hover:bg-rose-100 rounded text-rose-700"
                            title="Deactivate product"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 3: INVENTORY & STOCK */}
      {/* ========================================================= */}
      {tab === 'inventory' && (
        <div className="mt-8 space-y-6">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider cursor-pointer">
              <input
                type="checkbox"
                checked={onlyLowStock}
                onChange={(e) => setOnlyLowStock(e.target.checked)}
                className="accent-[#19332c]"
              />
              Show low stock items only (≤ 5 units)
            </label>
            <span className="text-xs text-[#6d7d75]">Total Variant SKUs: {filteredInventory.length}</span>
          </div>

          <div className="overflow-x-auto border border-[#d6d0c6] bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#d6d0c6] bg-[#eee8dd] text-[11px] font-bold uppercase tracking-[0.14em] text-[#19332c]">
                <tr>
                  <th className="p-4">SKU</th>
                  <th className="p-4">Color</th>
                  <th className="p-4">Size</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Current Stock</th>
                  <th className="p-4">Quick Adjust</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d6d0c6]">
                {filteredInventory.map((item) => (
                  <tr key={item.id} className="hover:bg-[#fcfbf9]">
                    <td className="p-4 font-mono font-semibold text-[#19332c]">{item.sku}</td>
                    <td className="p-4">{item.color}</td>
                    <td className="p-4 font-bold">{item.size}</td>
                    <td className="p-4">{formatPrice(item.sale_price || item.price)}</td>
                    <td className="p-4">
                      <span className={`font-semibold ${item.stock_quantity <= 5 ? 'text-amber-700' : 'text-[#19332c]'}`}>
                        {item.stock_quantity} units
                      </span>
                      {item.stock_quantity <= 5 && <span className="ml-2 text-[10px] font-bold text-amber-600">(Low)</span>}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleStockChange(item.id, Math.max(0, item.stock_quantity - 1))}
                          className="h-6 w-6 border border-[#bdb7ad] flex items-center justify-center font-bold hover:bg-[#19332c] hover:text-white"
                          title="Subtract 1"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min="0"
                          value={item.stock_quantity}
                          onChange={(e) => handleStockChange(item.id, parseInt(e.target.value) || 0)}
                          className="w-14 border border-[#bdb7ad] py-0.5 text-center text-xs font-semibold outline-none"
                        />
                        <button
                          onClick={() => handleStockChange(item.id, item.stock_quantity + 1)}
                          className="h-6 w-6 border border-[#bdb7ad] flex items-center justify-center font-bold hover:bg-[#19332c] hover:text-white"
                          title="Add 1"
                        >
                          +
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 4: ORDERS */}
      {/* ========================================================= */}
      {tab === 'orders' && (
        <div className="mt-8 overflow-x-auto border border-[#d6d0c6] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#d6d0c6] bg-[#eee8dd] text-[11px] font-bold uppercase tracking-[0.14em] text-[#19332c]">
              <tr>
                <th className="p-4">Order #</th>
                <th className="p-4">Customer & City</th>
                <th className="p-4">Date</th>
                <th className="p-4">Items</th>
                <th className="p-4">Total</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Fulfillment Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#d6d0c6]">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-[#fcfbf9]">
                  <td className="p-4 font-mono font-semibold text-[#19332c]">#{o.order_number}</td>
                  <td className="p-4">
                    {o.shipping_address ? (
                      <div>
                        <p className="font-semibold">{o.shipping_address.full_name}</p>
                        <p className="text-[10px] text-[#6d7d75]">{o.shipping_address.city}, {o.shipping_address.state}</p>
                      </div>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="p-4 text-[#6d7d75]">{formatDate(o.created_at)}</td>
                  <td className="p-4">{o.items?.length || 0} items</td>
                  <td className="p-4 font-semibold">{formatPrice(o.total_amount)}</td>
                  <td className="p-4">
                    <span className="capitalize">{o.payment_method}</span>
                    <span className={`ml-1.5 inline-block px-1.5 py-0.5 rounded text-[10px] uppercase font-bold ${o.payment_status === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                      {o.payment_status}
                    </span>
                  </td>
                  <td className="p-4">
                    <select
                      value={o.status}
                      onChange={(e) => handleOrderStatusChange(o.id, e.target.value)}
                      className="border border-[#bdb7ad] bg-white px-2 py-1 text-xs font-semibold uppercase tracking-wider outline-none"
                    >
                      {statusOptions.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 5: CUSTOMER REVIEWS & FEEDBACK */}
      {/* ========================================================= */}
      {tab === 'reviews' && (
        <div className="mt-8 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-serif text-2xl">Customer Reviews & Ratings</h2>
            <span className="text-xs text-[#6d7d75]">Total: {reviews.length}</span>
          </div>

          <div className="space-y-4">
            {reviews.map((rev) => (
              <div key={rev.id} className="border border-[#d6d0c6] bg-white p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="flex text-[#c96e4b]">
                      {[...Array(rev.rating || 5)].map((_, i) => (
                        <Star key={i} size={13} className="fill-[#c96e4b]" />
                      ))}
                    </div>
                    <span className="font-bold text-sm">{rev.title || 'Untitled Review'}</span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${rev.is_approved ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                      {rev.is_approved ? 'Publicly Live' : 'Hidden / Unapproved'}
                    </span>
                  </div>
                  <p className="text-xs text-[#48635b]">{rev.comment}</p>
                  <p className="text-[11px] text-[#6d7d75]">
                    Product: <strong>{rev.product_name || `#${rev.product_id}`}</strong> · By: <strong>{rev.user_name || `User #${rev.user_id}`}</strong> · {formatDate(rev.created_at)}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleToggleReviewApproval(rev.id, rev.is_approved)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold uppercase tracking-wider border transition ${
                      rev.is_approved
                        ? 'border-amber-600 text-amber-700 hover:bg-amber-50'
                        : 'border-emerald-600 text-emerald-700 hover:bg-emerald-50'
                    }`}
                  >
                    {rev.is_approved ? <EyeOff size={13} /> : <Eye size={13} />}
                    {rev.is_approved ? 'Hide' : 'Approve'}
                  </button>
                  <button
                    onClick={() => handleDeleteReview(rev.id)}
                    className="p-1.5 hover:bg-rose-100 rounded text-rose-700"
                    title="Delete Review"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
            {!reviews.length && (
              <div className="border border-[#d6d0c6] bg-white p-12 text-center text-sm text-[#6d7d75]">
                No customer reviews submitted yet.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 6: CUSTOMER INQUIRIES & REPLIES */}
      {/* ========================================================= */}
      {tab === 'inquiries' && (
        <div className="mt-8 space-y-6">
          <div className="flex gap-2">
            {['all', 'new', 'in_progress', 'resolved'].map((st) => (
              <button
                key={st}
                onClick={() => setContactFilter(st)}
                className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider border rounded ${
                  contactFilter === st ? 'bg-[#19332c] text-white border-[#19332c]' : 'bg-white text-[#6d7d75] border-[#bdb7ad]'
                }`}
              >
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {filteredContacts.map((msg) => (
              <div key={msg.id} className="border border-[#d6d0c6] bg-white p-6 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#eee8dd] pb-3">
                  <div>
                    <h3 className="font-serif text-xl">{msg.subject}</h3>
                    <p className="text-xs text-[#6d7d75]">
                      From: <strong>{msg.name}</strong> ({msg.email}) {msg.phone ? `· ${msg.phone}` : ''} · {formatDate(msg.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                      msg.status === 'new' ? 'bg-rose-100 text-rose-800' : msg.status === 'resolved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {msg.status.replace('_', ' ')}
                    </span>
                    <button
                      onClick={() => openReplyModal(msg)}
                      className="flex items-center gap-1 bg-[#19332c] text-white px-3 py-1 text-xs font-bold uppercase tracking-wider"
                    >
                      <MessageSquare size={12} /> {msg.admin_reply ? 'Edit Reply' : 'Reply'}
                    </button>
                  </div>
                </div>

                <div className="bg-[#fcfbf9] p-3 rounded border border-[#eee8dd]">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#6d7d75] mb-1">Customer Message:</p>
                  <p className="text-sm text-[#48635b]">{msg.message}</p>
                </div>

                {msg.admin_reply && (
                  <div className="bg-[#eee8dd]/60 p-3 rounded border border-[#d6d0c6]">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#c96e4b] mb-1">Official Admin Reply:</p>
                    <p className="text-sm text-[#19332c]">{msg.admin_reply}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 7: COUPONS & PROMOTIONS */}
      {/* ========================================================= */}
      {tab === 'coupons' && (
        <div className="mt-8 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="font-serif text-2xl">Promotional Discount Coupons</h2>
            <button
              onClick={() => { setCouponModalOpen(true); setCouponForm(initialCouponForm) }}
              className="flex items-center gap-2 bg-[#19332c] text-white px-4 py-2 text-xs font-bold uppercase tracking-wider"
            >
              <Plus size={14} /> Create Coupon
            </button>
          </div>

          <div className="overflow-x-auto border border-[#d6d0c6] bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#d6d0c6] bg-[#eee8dd] text-[11px] font-bold uppercase tracking-[0.14em] text-[#19332c]">
                <tr>
                  <th className="p-4">Coupon Code</th>
                  <th className="p-4">Discount</th>
                  <th className="p-4">Min. Spend</th>
                  <th className="p-4">Max. Cap</th>
                  <th className="p-4">Usage</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d6d0c6]">
                {coupons.map((c) => (
                  <tr key={c.id} className="hover:bg-[#fcfbf9]">
                    <td className="p-4 font-mono font-bold text-sm text-[#19332c]">{c.code}</td>
                    <td className="p-4 font-semibold">
                      {c.discount_type === 'percentage' ? `${c.discount_value}% OFF` : `Rs. ${c.discount_value} OFF`}
                    </td>
                    <td className="p-4">{formatPrice(c.minimum_order_amount)}</td>
                    <td className="p-4">{c.maximum_discount ? formatPrice(c.maximum_discount) : 'No limit'}</td>
                    <td className="p-4">{c.used_count} / {c.usage_limit || '∞'}</td>
                    <td className="p-4">
                      <span className={`inline-block px-2 py-0.5 text-[10px] font-bold uppercase rounded ${c.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                        {c.is_active ? 'Active' : 'Expired'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleToggleCouponActive(c.id, c.is_active)}
                          className="px-2 py-1 text-[11px] font-bold uppercase border border-[#bdb7ad] hover:bg-[#eee8dd]"
                        >
                          {c.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          onClick={() => handleDeleteCoupon(c.id)}
                          className="p-1 hover:bg-rose-100 rounded text-rose-700"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 8: CUSTOMERS */}
      {/* ========================================================= */}
      {tab === 'customers' && (
        <div className="mt-8 overflow-x-auto border border-[#d6d0c6] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#d6d0c6] bg-[#eee8dd] text-[11px] font-bold uppercase tracking-[0.14em] text-[#19332c]">
              <tr>
                <th className="p-4">Customer Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Phone</th>
                <th className="p-4">Role</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#d6d0c6]">
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-[#fcfbf9]">
                  <td className="p-4 font-semibold text-[#19332c]">{c.name}</td>
                  <td className="p-4">{c.email}</td>
                  <td className="p-4">{c.phone || '—'}</td>
                  <td className="p-4 capitalize">{c.role}</td>
                  <td className="p-4">
                    <span className="inline-block px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-emerald-100 text-emerald-800">
                      Active
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: ADD / EDIT PRODUCT */}
      {/* ========================================================= */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm overflow-y-auto">
          <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto bg-[#f6f2eb] p-6 sm:p-8 border border-[#d6d0c6] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#d6d0c6] pb-4">
              <h2 className="font-serif text-2xl sm:text-3xl">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button onClick={() => setProductModalOpen(false)}><X size={20} /></button>
            </div>

            <form onSubmit={handleProductSubmit} className="mt-6 space-y-6 text-xs">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="font-bold uppercase tracking-wider">
                  Product Name
                  <input
                    required
                    type="text"
                    value={productForm.name}
                    onChange={(e) => {
                      const name = e.target.value
                      setProductForm({
                        ...productForm,
                        name,
                        slug: editingProduct ? productForm.slug : name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
                      })
                    }}
                    className="mt-1.5 block w-full border border-[#bdb7ad] bg-white p-2.5 outline-none font-normal"
                    placeholder="e.g. Silk Anarkali Set"
                  />
                </label>

                <label className="font-bold uppercase tracking-wider">
                  Slug (URL identifier)
                  <input
                    required
                    type="text"
                    value={productForm.slug}
                    onChange={(e) => setProductForm({ ...productForm, slug: e.target.value })}
                    className="mt-1.5 block w-full border border-[#bdb7ad] bg-white p-2.5 outline-none font-mono font-normal"
                  />
                </label>

                <label className="font-bold uppercase tracking-wider">
                  Category
                  <select
                    value={productForm.category_id}
                    onChange={(e) => setProductForm({ ...productForm, category_id: e.target.value })}
                    className="mt-1.5 block w-full border border-[#bdb7ad] bg-white p-2.5 outline-none font-normal"
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </label>

                <label className="font-bold uppercase tracking-wider">
                  SKU (Master Code)
                  <input
                    required
                    type="text"
                    value={productForm.sku}
                    onChange={(e) => setProductForm({ ...productForm, sku: e.target.value.toUpperCase() })}
                    className="mt-1.5 block w-full border border-[#bdb7ad] bg-white p-2.5 outline-none font-mono font-normal"
                    placeholder="e.g. FB-SAS-001"
                  />
                </label>

                <label className="font-bold uppercase tracking-wider">
                  Base Price (Rs.)
                  <input
                    required
                    type="number"
                    step="0.01"
                    value={productForm.base_price}
                    onChange={(e) => setProductForm({ ...productForm, base_price: e.target.value })}
                    className="mt-1.5 block w-full border border-[#bdb7ad] bg-white p-2.5 outline-none font-normal"
                    placeholder="3500.00"
                  />
                </label>

                <label className="font-bold uppercase tracking-wider">
                  Sale Price (Rs. - Optional)
                  <input
                    type="number"
                    step="0.01"
                    value={productForm.sale_price}
                    onChange={(e) => setProductForm({ ...productForm, sale_price: e.target.value })}
                    className="mt-1.5 block w-full border border-[#bdb7ad] bg-white p-2.5 outline-none font-normal"
                    placeholder="2999.00"
                  />
                </label>
              </div>

              <label className="block font-bold uppercase tracking-wider">
                Short Description
                <input
                  type="text"
                  value={productForm.short_description}
                  onChange={(e) => setProductForm({ ...productForm, short_description: e.target.value })}
                  className="mt-1.5 block w-full border border-[#bdb7ad] bg-white p-2.5 outline-none font-normal"
                  placeholder="One-line summary for product cards..."
                />
              </label>

              <label className="block font-bold uppercase tracking-wider">
                Full Description & Craft Story
                <textarea
                  required
                  rows={3}
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="mt-1.5 block w-full border border-[#bdb7ad] bg-white p-2.5 outline-none font-normal resize-none"
                  placeholder="Detailed textile composition, fit instructions, and styling notes..."
                />
              </label>

              {/* Dynamic Images */}
              <div className="border-t border-[#d6d0c6] pt-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold uppercase tracking-wider">Product Images (URLs)</span>
                  <button
                    type="button"
                    onClick={() => setProductForm({
                      ...productForm,
                      images: [...productForm.images, { image_url: '', alt_text: '', is_primary: false, sort_order: productForm.images.length }],
                    })}
                    className="text-xs font-bold text-[#c96e4b]"
                  >
                    + Add Image URL
                  </button>
                </div>
                <div className="space-y-2">
                  {productForm.images.map((img, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <input
                        type="text"
                        placeholder="https://... or /images/..."
                        value={img.image_url}
                        onChange={(e) => {
                          const next = [...productForm.images]
                          next[idx].image_url = e.target.value
                          setProductForm({ ...productForm, images: next })
                        }}
                        className="flex-1 border border-[#bdb7ad] bg-white p-2 outline-none font-normal"
                      />
                      <label className="flex items-center gap-1 text-[11px] uppercase font-bold shrink-0">
                        <input
                          type="radio"
                          name="primary_image"
                          checked={img.is_primary}
                          onChange={() => {
                            const next = productForm.images.map((im, i) => ({ ...im, is_primary: i === idx }))
                            setProductForm({ ...productForm, images: next })
                          }}
                        /> Primary
                      </label>
                      {productForm.images.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setProductForm({ ...productForm, images: productForm.images.filter((_, i) => i !== idx) })}
                          className="text-rose-700 p-1"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Dynamic Variants Matrix */}
              <div className="border-t border-[#d6d0c6] pt-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold uppercase tracking-wider">Size & Color Variants</span>
                  <button
                    type="button"
                    onClick={() => setProductForm({
                      ...productForm,
                      variants: [
                        ...productForm.variants,
                        {
                          sku: `${productForm.sku || 'SKU'}-${productForm.variants.length + 1}`,
                          size: 'L',
                          color: 'Sand',
                          price: productForm.base_price || '0',
                          sale_price: '',
                          stock_quantity: 10,
                          is_active: true,
                        },
                      ],
                    })}
                    className="text-xs font-bold text-[#c96e4b]"
                  >
                    + Add Variant
                  </button>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {productForm.variants.map((v, idx) => (
                    <div key={idx} className="grid grid-cols-5 gap-2 items-center bg-white p-2 border border-[#bdb7ad]">
                      <input
                        placeholder="Variant SKU"
                        value={v.sku}
                        onChange={(e) => {
                          const next = [...productForm.variants]
                          next[idx].sku = e.target.value
                          setProductForm({ ...productForm, variants: next })
                        }}
                        className="border border-[#bdb7ad] p-1 font-mono text-[11px]"
                      />
                      <input
                        placeholder="Color"
                        value={v.color}
                        onChange={(e) => {
                          const next = [...productForm.variants]
                          next[idx].color = e.target.value
                          setProductForm({ ...productForm, variants: next })
                        }}
                        className="border border-[#bdb7ad] p-1 text-[11px]"
                      />
                      <input
                        placeholder="Size"
                        value={v.size}
                        onChange={(e) => {
                          const next = [...productForm.variants]
                          next[idx].size = e.target.value
                          setProductForm({ ...productForm, variants: next })
                        }}
                        className="border border-[#bdb7ad] p-1 text-[11px]"
                      />
                      <input
                        type="number"
                        placeholder="Stock Qty"
                        value={v.stock_quantity}
                        onChange={(e) => {
                          const next = [...productForm.variants]
                          next[idx].stock_quantity = e.target.value
                          setProductForm({ ...productForm, variants: next })
                        }}
                        className="border border-[#bdb7ad] p-1 text-[11px]"
                      />
                      <div className="flex items-center justify-end">
                        {productForm.variants.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setProductForm({ ...productForm, variants: productForm.variants.filter((_, i) => i !== idx) })}
                            className="text-rose-700 p-1"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-6 border-t border-[#d6d0c6] pt-4">
                <label className="flex items-center gap-2 font-bold uppercase tracking-wider">
                  <input
                    type="checkbox"
                    checked={productForm.is_featured}
                    onChange={(e) => setProductForm({ ...productForm, is_featured: e.target.checked })}
                    className="accent-[#19332c]"
                  /> Featured on Homepage
                </label>
                <label className="flex items-center gap-2 font-bold uppercase tracking-wider">
                  <input
                    type="checkbox"
                    checked={productForm.is_active}
                    onChange={(e) => setProductForm({ ...productForm, is_active: e.target.checked })}
                    className="accent-[#19332c]"
                  /> Live in Catalog
                </label>
              </div>

              <button
                type="submit"
                className="w-full bg-[#19332c] py-3 text-xs font-bold uppercase tracking-[0.16em] text-white hover:bg-[#254d42] transition"
              >
                {editingProduct ? 'Save Product Changes' : 'Create Product'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: CREATE COUPON */}
      {/* ========================================================= */}
      {couponModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-[#f6f2eb] p-6 border border-[#d6d0c6] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#d6d0c6] pb-3">
              <h2 className="font-serif text-2xl">Create Discount Coupon</h2>
              <button onClick={() => setCouponModalOpen(false)}><X size={18} /></button>
            </div>

            <form onSubmit={handleCreateCoupon} className="mt-5 space-y-4 text-xs">
              <label className="block font-bold uppercase tracking-wider">
                Coupon Code
                <input
                  required
                  type="text"
                  placeholder="e.g. FESTIVE20"
                  value={couponForm.code}
                  onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                  className="mt-1 block w-full border border-[#bdb7ad] bg-white p-2 font-mono"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block font-bold uppercase tracking-wider">
                  Type
                  <select
                    value={couponForm.discount_type}
                    onChange={(e) => setCouponForm({ ...couponForm, discount_type: e.target.value })}
                    className="mt-1 block w-full border border-[#bdb7ad] bg-white p-2"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (Rs.)</option>
                  </select>
                </label>

                <label className="block font-bold uppercase tracking-wider">
                  Discount Value
                  <input
                    required
                    type="number"
                    step="0.01"
                    placeholder="e.g. 15 or 500"
                    value={couponForm.discount_value}
                    onChange={(e) => setCouponForm({ ...couponForm, discount_value: e.target.value })}
                    className="mt-1 block w-full border border-[#bdb7ad] bg-white p-2"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block font-bold uppercase tracking-wider">
                  Min. Order Amount (Rs.)
                  <input
                    type="number"
                    step="0.01"
                    value={couponForm.minimum_order_amount}
                    onChange={(e) => setCouponForm({ ...couponForm, minimum_order_amount: e.target.value })}
                    className="mt-1 block w-full border border-[#bdb7ad] bg-white p-2"
                  />
                </label>

                <label className="block font-bold uppercase tracking-wider">
                  Max. Discount (Rs. - Opt)
                  <input
                    type="number"
                    step="0.01"
                    value={couponForm.maximum_discount}
                    onChange={(e) => setCouponForm({ ...couponForm, maximum_discount: e.target.value })}
                    className="mt-1 block w-full border border-[#bdb7ad] bg-white p-2"
                  />
                </label>
              </div>

              <button
                type="submit"
                className="w-full bg-[#19332c] py-2.5 text-xs font-bold uppercase tracking-wider text-white"
              >
                Create Coupon
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: REPLY TO CUSTOMER INQUIRY */}
      {/* ========================================================= */}
      {replyingContact && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-lg bg-[#f6f2eb] p-6 border border-[#d6d0c6] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#d6d0c6] pb-3">
              <h2 className="font-serif text-2xl">Reply to Customer Inquiry</h2>
              <button onClick={() => setReplyingContact(null)}><X size={18} /></button>
            </div>

            <div className="mt-4 bg-white p-3 border border-[#bdb7ad] text-xs">
              <p className="font-bold text-[#19332c]">{replyingContact.name} ({replyingContact.email})</p>
              <p className="font-serif text-sm mt-1">{replyingContact.subject}</p>
              <p className="mt-1 text-[#48635b]">{replyingContact.message}</p>
            </div>

            <form onSubmit={handleSendReply} className="mt-4 space-y-4 text-xs">
              <label className="block font-bold uppercase tracking-wider">
                Your Official Response
                <textarea
                  required
                  rows={4}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Dear customer, thank you for reaching out..."
                  className="mt-1 block w-full border border-[#bdb7ad] bg-white p-2.5 outline-none font-normal resize-none"
                />
              </label>

              <button
                type="submit"
                className="flex items-center justify-center gap-2 w-full bg-[#19332c] py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#254d42] transition"
              >
                <Send size={13} /> Save Reply & Mark Resolved
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}
