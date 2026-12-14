import express from "express";
import mongoose from "mongoose";
import User from "../models/user.js";
import Product from "../models/product.js";
import Order from "../models/order.js";
import Review from "../models/review.js";
import Contact from "../models/contact.js";
import Coupon from "../models/coupon.js";
import { authenticate, requireAdminOrStaff } from "../middleware/auth.js";
import { recalculateProductRatings } from "./engagement.js";
import {
  serializeContact,
  serializeCoupon,
  serializeOrder,
  serializeProduct,
  serializeReview,
  serializeUser,
} from "../utils/serializers.js";

const router = express.Router();

router.use(authenticate, requireAdminOrStaff);

// Dashboard KPIs
router.get("/dashboard", async (req, res) => {
  try {
    const [orders, products, pendingReviews, newInquiries] = await Promise.all([
      Order.find({}),
      Product.find({ isActive: true }),
      Review.countDocuments({ isApproved: false }),
      Contact.countDocuments({ status: "new" }),
    ]);

    const revenue = orders
      .filter((o) => o.status !== "cancelled" && o.status !== "refunded")
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

    const pendingOrders = orders.filter((o) => ["pending", "confirmed", "processing"].includes(o.status)).length;

    let lowStockVariants = 0;
    for (const p of products) {
      for (const v of p.variants || []) {
        if (v.isActive && (v.stockQuantity ?? 0) <= 5) {
          lowStockVariants += 1;
        }
      }
    }

    res.json({
      data: {
        revenue: Math.round(revenue * 100) / 100,
        orders: orders.length,
        pending_orders: pendingOrders,
        products: products.length,
        low_stock_variants: lowStockVariants,
        pending_reviews: pendingReviews,
        new_inquiries: newInquiries,
      },
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

// Orders
router.get("/orders", async (req, res) => {
  try {
    const orders = await Order.find({}).sort({ createdAt: -1 });
    res.json(orders.map(serializeOrder));
  } catch (error) {
    console.error("Admin orders error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

// Products
router.get("/products", async (req, res) => {
  try {
    const products = await Product.find({}).populate("categoryId").sort({ createdAt: -1 });
    res.json(products.map(serializeProduct));
  } catch (error) {
    console.error("Admin products error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.post("/products", async (req, res) => {
  try {
    const body = req.body;
    const basePrice = Number(body.base_price ?? body.basePrice);
    if (!body.name || !body.description || Number.isNaN(basePrice) || !body.sku) {
      return res.status(400).json({ detail: "Name, description, base price, and SKU are required" });
    }

    const slug = (body.slug || body.name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const existing = await Product.findOne({ $or: [{ slug }, { sku: body.sku }] });
    if (existing) {
      return res.status(400).json({ detail: "Product with this slug or SKU already exists" });
    }

    const catId = body.category_id ?? body.categoryId;
    const images = (body.images || [])
      .filter((img) => img.image_url || img.url)
      .map((img, i) => ({
        url: img.image_url || img.url,
        altText: img.alt_text || img.altText || body.name,
        sortOrder: img.sort_order ?? img.sortOrder ?? i,
        isPrimary: Boolean(img.is_primary ?? img.isPrimary ?? i === 0),
      }));

    const variants = (body.variants || []).map((v) => ({
      sku: v.sku,
      size: v.size,
      color: v.color,
      price: Number(v.price ?? basePrice),
      salePrice: v.sale_price ?? v.salePrice ?? null,
      stockQuantity: Number(v.stock_quantity ?? v.stockQuantity ?? 0),
      isActive: v.is_active ?? v.isActive ?? true,
    }));

    const created = await Product.create({
      name: body.name,
      slug,
      description: body.description,
      shortDescription: body.short_description ?? body.shortDescription ?? "",
      brand: body.brand || "Friend's Brand",
      basePrice,
      salePrice: body.sale_price ? Number(body.sale_price) : null,
      sku: body.sku,
      gender: body.gender || "women",
      isFeatured: Boolean(body.is_featured ?? body.isFeatured),
      isActive: body.is_active ?? body.isActive ?? true,
      categoryId: catId && mongoose.Types.ObjectId.isValid(catId) ? catId : null,
      images,
      variants,
    });

    const populated = await Product.findById(created._id).populate("categoryId");
    res.status(201).json(serializeProduct(populated));
  } catch (error) {
    console.error("Admin create product error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.put("/products/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ detail: "Product not found" });
    }
    const body = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ detail: "Product not found" });
    }

    if (body.name !== undefined) product.name = body.name;
    if (body.slug !== undefined) product.slug = body.slug;
    if (body.description !== undefined) product.description = body.description;
    if (body.short_description !== undefined) product.shortDescription = body.short_description;
    if (body.brand !== undefined) product.brand = body.brand;
    if (body.base_price !== undefined) product.basePrice = Number(body.base_price);
    if (body.sale_price !== undefined) product.salePrice = body.sale_price ? Number(body.sale_price) : null;
    if (body.sku !== undefined) product.sku = body.sku;
    if (body.gender !== undefined) product.gender = body.gender;
    if (body.is_featured !== undefined) product.isFeatured = Boolean(body.is_featured);
    if (body.is_active !== undefined) product.isActive = Boolean(body.is_active);
    if (body.category_id !== undefined) {
      product.categoryId = body.category_id && mongoose.Types.ObjectId.isValid(body.category_id)
        ? body.category_id
        : null;
    }

    if (Array.isArray(body.images)) {
      product.images = body.images
        .filter((img) => img.image_url || img.url)
        .map((img, i) => ({
          url: img.image_url || img.url,
          altText: img.alt_text || img.altText || product.name,
          sortOrder: img.sort_order ?? i,
          isPrimary: Boolean(img.is_primary ?? i === 0),
        }));
    }

    if (Array.isArray(body.variants)) {
      product.variants = body.variants.map((v) => {
        const existingVar = product.variants.find((ev) => ev.sku === v.sku);
        return {
          ...(existingVar ? { _id: existingVar._id } : {}),
          sku: v.sku,
          size: v.size,
          color: v.color,
          price: Number(v.price ?? product.basePrice),
          salePrice: v.sale_price ? Number(v.sale_price) : null,
          stockQuantity: Number(v.stock_quantity ?? 0),
          isActive: v.is_active ?? true,
        };
      });
    }

    await product.save();
    const populated = await Product.findById(product._id).populate("categoryId");
    res.json(serializeProduct(populated));
  } catch (error) {
    console.error("Admin update product error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.delete("/products/:id", async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!product) return res.status(404).json({ detail: "Product not found" });
    res.json({ success: true, message: "Product deactivated" });
  } catch (error) {
    console.error("Admin delete product error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

// Inventory
router.get("/inventory", async (req, res) => {
  try {
    const products = await Product.find({});
    const variants = [];
    for (const p of products) {
      for (const v of p.variants || []) {
        variants.push({
          id: v._id.toString(),
          product_id: p._id.toString(),
          product_name: p.name,
          sku: v.sku,
          color: v.color,
          size: v.size,
          price: v.price,
          sale_price: v.salePrice ?? null,
          stock_quantity: v.stockQuantity ?? 0,
          is_active: Boolean(v.isActive),
        });
      }
    }
    res.json(variants);
  } catch (error) {
    console.error("Admin inventory error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.put("/inventory/:variantId", async (req, res) => {
  try {
    const { variantId } = req.params;
    const stockQuantity = Number(req.body.stock_quantity ?? req.body.stockQuantity);
    if (Number.isNaN(stockQuantity) || stockQuantity < 0) {
      return res.status(400).json({ detail: "Valid non-negative stock quantity required" });
    }

    const product = await Product.findOneAndUpdate(
      { "variants._id": variantId },
      { $set: { "variants.$.stockQuantity": stockQuantity } },
      { new: true }
    );
    if (!product) {
      return res.status(404).json({ detail: "Variant not found" });
    }
    const v = product.variants.find((item) => item._id.toString() === variantId);
    res.json({
      id: v._id.toString(),
      product_id: product._id.toString(),
      product_name: product.name,
      sku: v.sku,
      color: v.color,
      size: v.size,
      price: v.price,
      sale_price: v.salePrice ?? null,
      stock_quantity: v.stockQuantity,
      is_active: Boolean(v.isActive),
    });
  } catch (error) {
    console.error("Admin inventory update error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

// Customers
router.get("/customers", async (req, res) => {
  try {
    const users = await User.find({}).select("-passwordHash").sort({ createdAt: -1 });
    res.json(users.map(serializeUser));
  } catch (error) {
    console.error("Admin customers error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

// Contacts
router.get("/contacts", async (req, res) => {
  try {
    const contacts = await Contact.find({}).sort({ createdAt: -1 });
    res.json(contacts.map(serializeContact));
  } catch (error) {
    console.error("Admin contacts error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.put("/contacts/:id/reply", async (req, res) => {
  try {
    const { reply, status = "resolved" } = req.body;
    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      { adminReply: reply, status },
      { new: true }
    );
    if (!contact) return res.status(404).json({ detail: "Contact message not found" });
    res.json(serializeContact(contact));
  } catch (error) {
    console.error("Admin contact reply error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

// Reviews
router.get("/reviews", async (req, res) => {
  try {
    const reviews = await Review.find({})
      .populate("productId", "name")
      .populate("userId", "name")
      .sort({ createdAt: -1 });
    res.json(reviews.map(serializeReview));
  } catch (error) {
    console.error("Admin reviews error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.put("/reviews/:id/status", async (req, res) => {
  try {
    const isApproved = Boolean(req.body.is_approved ?? req.body.isApproved);
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { isApproved },
      { new: true }
    )
      .populate("productId", "name")
      .populate("userId", "name");

    if (!review) return res.status(404).json({ detail: "Review not found" });
    await recalculateProductRatings(review.productId._id || review.productId);
    res.json(serializeReview(review));
  } catch (error) {
    console.error("Admin review status error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.delete("/reviews/:id", async (req, res) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) return res.status(404).json({ detail: "Review not found" });
    await recalculateProductRatings(review.productId);
    res.json({ success: true, message: "Review deleted" });
  } catch (error) {
    console.error("Admin delete review error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

// Coupons
router.get("/coupons", async (req, res) => {
  try {
    const coupons = await Coupon.find({}).sort({ createdAt: -1 });
    res.json(coupons.map(serializeCoupon));
  } catch (error) {
    console.error("Admin coupons error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.post("/coupons", async (req, res) => {
  try {
    const b = req.body;
    const code = String(b.code || "").trim().toUpperCase();
    if (!code) return res.status(400).json({ detail: "Coupon code is required" });
    const existing = await Coupon.findOne({ code });
    if (existing) return res.status(400).json({ detail: "Coupon code already exists" });

    const coupon = await Coupon.create({
      code,
      discountType: b.discount_type || "percentage",
      discountValue: Number(b.discount_value),
      minimumOrderAmount: Number(b.minimum_order_amount || 0),
      maximumDiscount: b.maximum_discount ? Number(b.maximum_discount) : null,
      usageLimit: b.usage_limit ? Number(b.usage_limit) : null,
      expiryDate: b.expiry_date || null,
      isActive: b.is_active ?? true,
    });
    res.status(201).json(serializeCoupon(coupon));
  } catch (error) {
    console.error("Admin create coupon error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.put("/coupons/:id", async (req, res) => {
  try {
    const isActive = Boolean(req.body.is_active ?? req.body.isActive);
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, { isActive }, { new: true });
    if (!coupon) return res.status(404).json({ detail: "Coupon not found" });
    res.json(serializeCoupon(coupon));
  } catch (error) {
    console.error("Admin update coupon error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.delete("/coupons/:id", async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) return res.status(404).json({ detail: "Coupon not found" });
    res.json({ success: true, message: "Coupon deleted" });
  } catch (error) {
    console.error("Admin delete coupon error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

export default router;
