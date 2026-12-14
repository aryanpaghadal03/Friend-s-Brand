import express from "express";
import mongoose from "mongoose";
import Order from "../models/order.js";
import Product from "../models/product.js";
import Cart from "../models/cart.js";
import Coupon from "../models/coupon.js";
import { authenticate, requireAdminOrStaff } from "../middleware/auth.js";
import { serializeOrder } from "../utils/serializers.js";

const router = express.Router();

export async function calculateCouponDiscount(code, subtotal) {
  if (!code) return { valid: false, discount: 0, coupon: null, message: "No coupon provided" };
  const coupon = await Coupon.findOne({ code: String(code).trim().toUpperCase() });
  if (!coupon || !coupon.isActive) {
    return { valid: false, discount: 0, coupon: null, message: "Invalid or inactive coupon code" };
  }
  if (coupon.expiryDate && coupon.expiryDate < new Date()) {
    return { valid: false, discount: 0, coupon: null, message: "This coupon has expired" };
  }
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    return { valid: false, discount: 0, coupon: null, message: "Coupon usage limit reached" };
  }
  if (subtotal < (coupon.minimumOrderAmount || 0)) {
    return {
      valid: false,
      discount: 0,
      coupon: null,
      message: `Minimum order amount of Rs. ${coupon.minimumOrderAmount} required`,
    };
  }

  let discount = coupon.discountType === "percentage"
    ? (subtotal * coupon.discountValue) / 100
    : coupon.discountValue;

  if (coupon.maximumDiscount && discount > coupon.maximumDiscount) {
    discount = coupon.maximumDiscount;
  }
  discount = Math.min(subtotal, Math.round(discount * 100) / 100);
  return { valid: true, discount, coupon, message: "Coupon applied" };
}

// Get all orders for authenticated user
router.get("/", authenticate, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(orders.map(serializeOrder));
  } catch (error) {
    console.error("Error fetching orders:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

// Get single order
router.get("/:id", authenticate, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ detail: "Order not found" });
    }
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ detail: "Order not found" });
    }
    if (order.userId.toString() !== req.userId && req.role !== "admin" && req.role !== "staff") {
      return res.status(403).json({ detail: "Not authorized to view this order" });
    }
    res.json(serializeOrder(order));
  } catch (error) {
    console.error("Error fetching order:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

// Create order
router.post("/", authenticate, async (req, res) => {
  try {
    const rawAddr = req.body.shipping_address ?? req.body.shippingAddress;
    const paymentMethod = req.body.payment_method ?? req.body.paymentMethod ?? "cod";
    const couponCode = req.body.coupon_code ?? req.body.couponCode ?? null;
    const idempotencyKey = req.body.idempotency_key ?? req.body.idempotencyKey ?? null;

    if (idempotencyKey) {
      const existingOrder = await Order.findOne({ userId: req.userId, idempotencyKey });
      if (existingOrder) {
        return res.status(200).json(serializeOrder(existingOrder));
      }
    }

    const shippingAddress = rawAddr
      ? {
          fullName: rawAddr.full_name ?? rawAddr.fullName,
          phone: rawAddr.phone,
          addressLine1: rawAddr.address_line1 ?? rawAddr.addressLine1,
          addressLine2: rawAddr.address_line2 ?? rawAddr.addressLine2 ?? "",
          city: rawAddr.city,
          state: rawAddr.state,
          postalCode: rawAddr.postal_code ?? rawAddr.postalCode,
          country: rawAddr.country || "India",
        }
      : null;

    if (
      !shippingAddress ||
      !shippingAddress.fullName ||
      !shippingAddress.phone ||
      !shippingAddress.addressLine1 ||
      !shippingAddress.city ||
      !shippingAddress.state ||
      !shippingAddress.postalCode
    ) {
      return res.status(400).json({ detail: "Complete shipping address is required" });
    }

    const cart = await Cart.findOne({ userId: req.userId });
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ detail: "Your bag is empty" });
    }

    let subtotal = 0;
    const orderItems = [];
    const stockDeductions = [];

    for (const item of cart.items) {
      const product = await Product.findOne({ "variants._id": item.productVariantId, isActive: true });
      const variantDoc = product?.variants?.find((v) => v._id.toString() === item.productVariantId.toString());

      if (!product || !variantDoc || !variantDoc.isActive) {
        return res.status(400).json({ detail: `Item "${item.productName || "Product"}" is no longer available` });
      }
      if (variantDoc.stockQuantity < item.quantity) {
        return res.status(400).json({
          detail: `Insufficient stock for ${product.name} (${variantDoc.color} / ${variantDoc.size}). Available: ${variantDoc.stockQuantity}`,
        });
      }

      const price = variantDoc.salePrice ?? variantDoc.price ?? product.salePrice ?? product.basePrice;
      const itemSubtotal = Math.round(price * item.quantity * 100) / 100;
      subtotal += itemSubtotal;

      orderItems.push({
        productId: product._id,
        productVariantId: variantDoc._id,
        productName: product.name,
        sku: variantDoc.sku,
        quantity: item.quantity,
        price,
        subtotal: itemSubtotal,
      });

      stockDeductions.push({ product, variantDoc, quantity: item.quantity });
    }

    subtotal = Math.round(subtotal * 100) / 100;

    let discount = 0;
    let appliedCoupon = null;
    if (couponCode) {
      const couponResult = await calculateCouponDiscount(couponCode, subtotal);
      if (!couponResult.valid) {
        return res.status(400).json({ detail: couponResult.message });
      }
      discount = couponResult.discount;
      appliedCoupon = couponResult.coupon;
    }

    const taxableSubtotal = Math.max(0, subtotal - discount);
    const shippingCharge = taxableSubtotal >= 2500 ? 0 : 100;
    const tax = Math.round(taxableSubtotal * 0.05 * 100) / 100;
    const totalAmount = Math.round((taxableSubtotal + shippingCharge + tax) * 100) / 100;

    // Deduct variant stock atomically per product
    for (const { product, variantDoc, quantity } of stockDeductions) {
      const updated = await Product.findOneAndUpdate(
        {
          _id: product._id,
          variants: { $elemMatch: { _id: variantDoc._id, stockQuantity: { $gte: quantity } } },
        },
        { $inc: { "variants.$.stockQuantity": -quantity } },
        { new: true }
      );
      if (!updated) {
        return res.status(400).json({
          detail: `Insufficient stock for ${product.name} (${variantDoc.size})`,
        });
      }
    }

    if (appliedCoupon) {
      await Coupon.updateOne({ _id: appliedCoupon._id }, { $inc: { usedCount: 1 } });
    }

    const orderNumber = `FB-${Date.now().toString().slice(-6)}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

    const order = await Order.create({
      userId: req.userId,
      orderNumber,
      idempotencyKey: idempotencyKey || undefined,
      couponCode: appliedCoupon ? appliedCoupon.code : null,
      status: paymentMethod === "cod" ? "confirmed" : "pending",
      paymentStatus: "pending",
      subtotal,
      discount,
      shippingCharge,
      tax,
      totalAmount,
      paymentMethod,
      shippingAddress,
      items: orderItems,
    });

    // Clear user's cart
    cart.items = [];
    cart.updateSubtotal();
    await cart.save();

    res.status(201).json(serializeOrder(order));
  } catch (error) {
    console.error("Error creating order:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

// Update order status (admin/staff) - restores stock on cancellation
router.put("/:id/status", authenticate, requireAdminOrStaff, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned", "refunded"];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ detail: "Invalid order status" });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ detail: "Order not found" });
    }

    const previousStatus = order.status;
    if (status === "cancelled" && previousStatus !== "cancelled") {
      for (const item of order.items) {
        if (item.productVariantId) {
          await Product.updateOne(
            { "variants._id": item.productVariantId },
            { $inc: { "variants.$.stockQuantity": item.quantity } }
          );
        }
      }
    }

    order.status = status;
    await order.save();

    res.json(serializeOrder(order));
  } catch (error) {
    console.error("Error updating order status:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

export default router;
