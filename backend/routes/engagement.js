import express from "express";
import mongoose from "mongoose";
import Product from "../models/product.js";
import Wishlist from "../models/wishlist.js";
import Review from "../models/review.js";
import Contact from "../models/contact.js";
import Order from "../models/order.js";
import { authenticate } from "../middleware/auth.js";
import { serializeContact, serializeProduct, serializeReview } from "../utils/serializers.js";

const router = express.Router();

export async function recalculateProductRatings(productId) {
  const approved = await Review.find({ productId, isApproved: true });
  const reviewCount = approved.length;
  const averageRating = reviewCount > 0
    ? Math.round((approved.reduce((sum, r) => sum + r.rating, 0) / reviewCount) * 100) / 100
    : 0;
  await Product.updateOne({ _id: productId }, { reviewCount, averageRating });
}

// Get user's wishlist
router.get("/wishlist", authenticate, async (req, res) => {
  try {
    const entries = await Wishlist.find({ userId: req.userId })
      .populate({ path: "productId", populate: { path: "categoryId" } })
      .sort({ createdAt: -1 });

    const data = entries
      .filter((entry) => entry.productId && entry.productId.isActive)
      .map((entry) => ({
        id: entry._id.toString(),
        product_id: entry.productId._id.toString(),
        product: serializeProduct(entry.productId),
      }));

    res.json(data);
  } catch (error) {
    console.error("Error fetching wishlist:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

// Add product to wishlist
router.post("/wishlist/:productId", authenticate, async (req, res) => {
  try {
    const { productId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ detail: "Invalid product ID" });
    }

    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({ detail: "Product not found" });
    }

    let entry = await Wishlist.findOne({ userId: req.userId, productId });
    if (!entry) {
      entry = await Wishlist.create({ userId: req.userId, productId });
      await Product.updateOne({ _id: productId }, { $inc: { wishlistCount: 1 } });
    }

    res.status(201).json({
      id: entry._id.toString(),
      product_id: product._id.toString(),
      product: serializeProduct(product),
    });
  } catch (error) {
    console.error("Error adding to wishlist:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

// Remove product from wishlist
router.delete("/wishlist/:productId", authenticate, async (req, res) => {
  try {
    const { productId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ detail: "Invalid product ID" });
    }

    const deleted = await Wishlist.findOneAndDelete({ userId: req.userId, productId });
    if (deleted) {
      await Product.updateOne({ _id: productId, wishlistCount: { $gt: 0 } }, { $inc: { wishlistCount: -1 } });
    }

    res.json({ success: true, product_id: productId });
  } catch (error) {
    console.error("Error removing from wishlist:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

// Get approved product reviews
router.get("/products/:productId/reviews", async (req, res) => {
  try {
    const { productId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.json([]);
    }
    const reviews = await Review.find({ productId, isApproved: true })
      .populate("userId", "name")
      .sort({ createdAt: -1 });
    res.json(reviews.map(serializeReview));
  } catch (error) {
    console.error("Error fetching reviews:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

// Create product review
router.post("/products/:productId/reviews", authenticate, async (req, res) => {
  try {
    const { productId } = req.params;
    const { rating, title, comment } = req.body;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(404).json({ detail: "Product not found" });
    }
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ detail: "Product not found" });
    }

    const numRating = Number(rating);
    if (!numRating || numRating < 1 || numRating > 5) {
      return res.status(400).json({ detail: "Rating must be between 1 and 5" });
    }
    if (!comment || !String(comment).trim()) {
      return res.status(400).json({ detail: "Comment is required" });
    }

    const verifiedOrder = await Order.findOne({
      userId: req.userId,
      "items.productId": productId,
      status: { $ne: "cancelled" },
    });

    const review = await Review.create({
      productId,
      userId: req.userId,
      rating: numRating,
      title: title ? String(title).trim() : "",
      comment: String(comment).trim(),
      isApproved: true,
      isVerifiedPurchase: Boolean(verifiedOrder),
    });

    await recalculateProductRatings(productId);
    const populated = await Review.findById(review._id).populate("userId", "name");
    res.status(201).json(serializeReview(populated));
  } catch (error) {
    console.error("Error creating review:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

// Contact form submission
router.post("/contact", async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ detail: "Name, email and message are required" });
    }

    const contact = await Contact.create({
      name: String(name).trim(),
      email: String(email).trim(),
      phone: phone ? String(phone).trim() : "",
      subject: subject ? String(subject).trim() : "General Inquiry",
      message: String(message).trim(),
      status: "new",
    });

    res.status(201).json(serializeContact(contact));
  } catch (error) {
    console.error("Error handling contact form:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

export default router;
