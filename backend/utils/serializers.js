export function serializeUser(user) {
  if (!user) return null;
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    phone: user.phone || "",
    role: user.role,
    is_active: user.isActive,
    created_at: user.createdAt,
  };
}

export function serializeCategory(cat) {
  if (!cat) return null;
  return {
    id: cat._id.toString(),
    name: cat.name,
    slug: cat.slug,
    description: cat.description || "",
    image_url: cat.imageUrl || "",
    parent_id: cat.parentId ? cat.parentId.toString() : null,
    is_active: cat.isActive,
  };
}

export function serializeCollection(col) {
  if (!col) return null;
  return {
    id: col._id.toString(),
    name: col.name,
    slug: col.slug,
    description: col.description || "",
    image_url: col.imageUrl || "",
    is_active: col.isActive,
  };
}

export function serializeProduct(product) {
  if (!product) return null;
  const categoryObj = product.categoryId && product.categoryId.name
    ? serializeCategory(product.categoryId)
    : null;
  const categoryId = product.categoryId && product.categoryId._id
    ? product.categoryId._id.toString()
    : product.categoryId
      ? product.categoryId.toString()
      : null;

  return {
    id: product._id.toString(),
    name: product.name,
    slug: product.slug,
    description: product.description,
    short_description: product.shortDescription || "",
    brand: product.brand || "Friend's Brand",
    base_price: product.basePrice,
    sale_price: product.salePrice ?? null,
    sku: product.sku,
    gender: product.gender || "unisex",
    is_featured: Boolean(product.isFeatured),
    is_active: Boolean(product.isActive),
    category_id: categoryId,
    category: categoryObj,
    collection_ids: (product.collectionIds || []).map((id) => id.toString()),
    images: (product.images || []).map((img) => ({
      id: img._id ? img._id.toString() : undefined,
      image_url: img.url,
      alt_text: img.altText || product.name,
      sort_order: img.sortOrder || 0,
      is_primary: Boolean(img.isPrimary),
    })),
    variants: (product.variants || []).map((v) => ({
      id: v._id.toString(),
      sku: v.sku,
      size: v.size,
      color: v.color,
      price: v.price,
      sale_price: v.salePrice ?? null,
      stock_quantity: v.stockQuantity ?? 0,
      is_active: Boolean(v.isActive),
    })),
    wishlist_count: product.wishlistCount || 0,
    review_count: product.reviewCount || 0,
    average_rating: product.averageRating || 0,
    created_at: product.createdAt,
  };
}

export function serializeOrder(order) {
  if (!order) return null;
  return {
    id: order._id.toString(),
    user_id: order.userId ? order.userId.toString() : null,
    order_number: order.orderNumber,
    status: order.status,
    payment_status: order.paymentStatus,
    payment_method: order.paymentMethod,
    subtotal: order.subtotal,
    discount: order.discount,
    shipping_charge: order.shippingCharge,
    tax: order.tax,
    total_amount: order.totalAmount,
    coupon_code: order.couponCode || null,
    transaction_id: order.transactionId || null,
    gateway_order_id: order.gatewayOrderId || null,
    shipping_address: order.shippingAddress
      ? {
          full_name: order.shippingAddress.fullName,
          phone: order.shippingAddress.phone,
          address_line1: order.shippingAddress.addressLine1,
          address_line2: order.shippingAddress.addressLine2 || "",
          city: order.shippingAddress.city,
          state: order.shippingAddress.state,
          postal_code: order.shippingAddress.postalCode,
          country: order.shippingAddress.country || "India",
        }
      : null,
    items: (order.items || []).map((item) => ({
      id: item._id.toString(),
      product_id: item.productId ? item.productId.toString() : null,
      product_variant_id: item.productVariantId ? item.productVariantId.toString() : null,
      product_name: item.productName,
      sku: item.sku,
      quantity: item.quantity,
      price: item.price,
      subtotal: item.subtotal,
    })),
    created_at: order.createdAt,
    updated_at: order.updatedAt,
  };
}

export function serializeCoupon(coupon) {
  if (!coupon) return null;
  return {
    id: coupon._id.toString(),
    code: coupon.code,
    discount_type: coupon.discountType,
    discount_value: coupon.discountValue,
    minimum_order_amount: coupon.minimumOrderAmount || 0,
    maximum_discount: coupon.maximumDiscount ?? null,
    usage_limit: coupon.usageLimit ?? null,
    used_count: coupon.usedCount || 0,
    expiry_date: coupon.expiryDate || null,
    is_active: Boolean(coupon.isActive),
  };
}

export function serializeReview(review) {
  if (!review) return null;
  const prod = review.productId && review.productId.name ? review.productId : null;
  const usr = review.userId && review.userId.name ? review.userId : null;
  return {
    id: review._id.toString(),
    product_id: prod ? prod._id.toString() : review.productId?.toString(),
    product_name: prod ? prod.name : undefined,
    user_id: usr ? usr._id.toString() : review.userId?.toString(),
    user_name: usr ? usr.name : undefined,
    rating: review.rating,
    title: review.title || "",
    comment: review.comment,
    is_approved: Boolean(review.isApproved),
    is_verified_purchase: Boolean(review.isVerifiedPurchase),
    created_at: review.createdAt,
  };
}

export function serializeContact(contact) {
  if (!contact) return null;
  return {
    id: contact._id.toString(),
    name: contact.name,
    email: contact.email,
    phone: contact.phone || "",
    subject: contact.subject || "",
    message: contact.message,
    status: contact.status,
    admin_reply: contact.adminReply || "",
    created_at: contact.createdAt,
  };
}
