import express from "express";
import crypto from "crypto";
import mongoose from "mongoose";
import Product from "../models/product.js";
import Cart from "../models/cart.js";
import { optionalAuth } from "../middleware/auth.js";

const router = express.Router();
router.use(optionalAuth);

async function serializeCart(cart) {
  if (!cart) {
    return { id: null, session_id: null, items: [], subtotal: "0.00", item_count: 0 };
  }

  const productIds = [...new Set(cart.items.map((i) => i.productId?.toString()).filter(Boolean))];
  const products = productIds.length > 0
    ? await Product.find({ _id: { $in: productIds } })
    : [];
  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  const serializedItems = [];
  for (const item of cart.items) {
    const product = productMap.get(item.productId?.toString());
    const variant = product?.variants?.find((v) => v._id.toString() === item.productVariantId.toString());

    serializedItems.push({
      id: item._id.toString(),
      product_variant_id: item.productVariantId.toString(),
      quantity: item.quantity,
      price: item.price,
      product_variant: {
        id: item.productVariantId.toString(),
        sku: variant?.sku || item.sku,
        size: variant?.size || item.size || "",
        color: variant?.color || item.color || "",
        price: variant?.price ?? item.price,
        sale_price: variant?.salePrice ?? null,
        stock_quantity: variant?.stockQuantity ?? 0,
        product: {
          id: product ? product._id.toString() : item.productId?.toString(),
          name: product?.name || item.productName || "Item",
          slug: product?.slug || "",
          images: (product?.images || []).map((img) => ({
            image_url: img.url,
            alt_text: img.altText || product.name,
            is_primary: Boolean(img.isPrimary),
          })),
        },
      },
    });
  }

  return {
    id: cart._id.toString(),
    session_id: cart.sessionId || null,
    items: serializedItems,
    subtotal: Number(cart.subtotal || 0).toFixed(2),
    item_count: cart.totalItems || 0,
  };
}

async function resolveCart(req, createIfMissing = true) {
  const sessionHeader = req.headers["x-cart-session"] || req.cookies?.cartSession;

  if (req.userId) {
    let userCart = await Cart.findOne({ userId: req.userId });
    if (sessionHeader) {
      const guestCart = await Cart.findOne({ sessionId: sessionHeader, userId: { $exists: false } });
      if (guestCart && guestCart.items.length > 0) {
        if (!userCart) {
          userCart = new Cart({ userId: req.userId, items: [] });
        }
        for (const gItem of guestCart.items) {
          const idx = userCart.items.findIndex(
            (uItem) => uItem.productVariantId.toString() === gItem.productVariantId.toString()
          );
          if (idx > -1) {
            userCart.items[idx].quantity += gItem.quantity;
          } else {
            userCart.items.push(gItem);
          }
        }
        userCart.updateSubtotal();
        await userCart.save();
        await Cart.deleteOne({ _id: guestCart._id });
      } else if (guestCart) {
        await Cart.deleteOne({ _id: guestCart._id });
      }
    }
    if (!userCart && createIfMissing) {
      userCart = await Cart.create({ userId: req.userId, items: [], subtotal: 0, totalItems: 0 });
    }
    return userCart;
  }

  const sessionId = sessionHeader || crypto.randomUUID();
  let cart = sessionHeader ? await Cart.findOne({ sessionId, userId: { $exists: false } }) : null;
  if (!cart && createIfMissing) {
    cart = await Cart.create({ sessionId, items: [], subtotal: 0, totalItems: 0 });
  }
  return cart;
}

// Get cart
router.get("/", async (req, res) => {
  try {
    const cart = await resolveCart(req, true);
    res.json(await serializeCart(cart));
  } catch (error) {
    console.error("Error fetching cart:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

// Add item to cart
router.post("/items", async (req, res) => {
  try {
    const productVariantId = req.body.product_variant_id ?? req.body.productVariantId;
    const quantity = Number(req.body.quantity ?? 1);

    if (!productVariantId || !mongoose.Types.ObjectId.isValid(productVariantId)) {
      return res.status(400).json({ detail: "Valid product variant ID is required" });
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ detail: "Quantity must be at least 1" });
    }

    const product = await Product.findOne({ "variants._id": productVariantId, isActive: true });
    if (!product) {
      return res.status(404).json({ detail: "Product variant not found" });
    }

    const variantDoc = product.variants.find((v) => v._id.toString() === String(productVariantId));
    if (!variantDoc || !variantDoc.isActive) {
      return res.status(404).json({ detail: "Variant is unavailable" });
    }

    if (variantDoc.stockQuantity < quantity) {
      return res.status(400).json({ detail: `Only ${variantDoc.stockQuantity} left in stock` });
    }

    const cart = await resolveCart(req, true);
    const unitPrice = variantDoc.salePrice ?? variantDoc.price ?? product.salePrice ?? product.basePrice;

    const existingIdx = cart.items.findIndex(
      (item) => item.productVariantId.toString() === String(productVariantId)
    );

    if (existingIdx > -1) {
      const nextQty = cart.items[existingIdx].quantity + quantity;
      if (nextQty > variantDoc.stockQuantity) {
        return res.status(400).json({ detail: `Maximum available quantity is ${variantDoc.stockQuantity}` });
      }
      cart.items[existingIdx].quantity = nextQty;
      cart.items[existingIdx].price = unitPrice;
    } else {
      cart.items.push({
        productId: product._id,
        productVariantId: variantDoc._id,
        quantity,
        price: unitPrice,
        productName: product.name,
        sku: variantDoc.sku,
        color: variantDoc.color,
        size: variantDoc.size,
      });
    }

    cart.updateSubtotal();
    await cart.save();

    res.json(await serializeCart(cart));
  } catch (error) {
    console.error("Error adding to cart:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

// Update item quantity
router.put("/items/:itemId", async (req, res) => {
  try {
    const quantity = Number(req.body.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ detail: "Quantity must be at least 1" });
    }

    const cart = await resolveCart(req, false);
    if (!cart) {
      return res.status(404).json({ detail: "Cart not found" });
    }

    const item = cart.items.find((i) => i._id.toString() === req.params.itemId);
    if (!item) {
      return res.status(404).json({ detail: "Cart item not found" });
    }

    const product = await Product.findOne({ "variants._id": item.productVariantId });
    const variantDoc = product?.variants?.find((v) => v._id.toString() === item.productVariantId.toString());
    if (!product || !variantDoc || !variantDoc.isActive) {
      return res.status(400).json({ detail: "Product variant is no longer available" });
    }
    if (quantity > variantDoc.stockQuantity) {
      return res.status(400).json({ detail: `Only ${variantDoc.stockQuantity} left in stock` });
    }

    item.quantity = quantity;
    item.price = variantDoc.salePrice ?? variantDoc.price ?? product.salePrice ?? product.basePrice;
    cart.updateSubtotal();
    await cart.save();

    res.json(await serializeCart(cart));
  } catch (error) {
    console.error("Error updating cart item:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

// Remove item from cart
router.delete("/items/:itemId", async (req, res) => {
  try {
    const cart = await resolveCart(req, false);
    if (!cart) {
      return res.status(404).json({ detail: "Cart not found" });
    }

    cart.items = cart.items.filter((item) => item._id.toString() !== req.params.itemId);
    cart.updateSubtotal();
    await cart.save();

    res.json(await serializeCart(cart));
  } catch (error) {
    console.error("Error removing from cart:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

// Clear cart
router.delete("/", async (req, res) => {
  try {
    const cart = await resolveCart(req, false);
    if (cart) {
      cart.items = [];
      cart.updateSubtotal();
      await cart.save();
    }
    res.json(await serializeCart(cart));
  } catch (error) {
    console.error("Error clearing cart:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

export default router;
