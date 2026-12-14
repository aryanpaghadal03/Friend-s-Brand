import express from "express";
import mongoose from "mongoose";
import Product from "../models/product.js";
import { authenticate, requireAdminOrStaff } from "../middleware/auth.js";
import { serializeProduct } from "../utils/serializers.js";

const router = express.Router();

// Get all products with filters, search, sorting, pagination
router.get("/", async (req, res) => {
  try {
    const {
      page = 1,
      page_size,
      pageSize,
      search,
      category_id,
      category,
      collection_id,
      collection,
      gender,
      size,
      color,
      min_price,
      minPrice,
      max_price,
      maxPrice,
      available_only,
      sort = "newest",
    } = req.query;

    const limit = Math.max(1, Math.min(100, Number(page_size || pageSize || 20)));
    const currentPage = Math.max(1, Number(page) || 1);
    const skip = (currentPage - 1) * limit;

    const filters = { isActive: true };

    if (search) {
      filters.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { shortDescription: { $regex: search, $options: "i" } },
        { sku: { $regex: search, $options: "i" } },
      ];
    }

    const catFilter = category_id || category;
    if (catFilter && mongoose.Types.ObjectId.isValid(catFilter)) {
      filters.categoryId = new mongoose.Types.ObjectId(catFilter);
    }

    const colFilter = collection_id || collection;
    if (colFilter && mongoose.Types.ObjectId.isValid(colFilter)) {
      filters.collectionIds = new mongoose.Types.ObjectId(colFilter);
    }

    if (gender) filters.gender = gender;

    const minP = min_price ?? minPrice;
    const maxP = max_price ?? maxPrice;
    if (minP || maxP) {
      filters.basePrice = {};
      if (minP !== undefined && minP !== "") filters.basePrice.$gte = Number(minP);
      if (maxP !== undefined && maxP !== "") filters.basePrice.$lte = Number(maxP);
    }

    const variantMatch = {};
    if (size) variantMatch.size = size;
    if (color) variantMatch.color = { $regex: color, $options: "i" };
    if (available_only === "true" || available_only === true) {
      variantMatch.isActive = true;
      variantMatch.stockQuantity = { $gt: 0 };
    }
    if (Object.keys(variantMatch).length > 0) {
      filters.variants = { $elemMatch: variantMatch };
    }

    let sortOption = { createdAt: -1 };
    if (sort === "price_asc") sortOption = { basePrice: 1 };
    else if (sort === "price_desc") sortOption = { basePrice: -1 };
    else if (sort === "name") sortOption = { name: 1 };

    const [products, total] = await Promise.all([
      Product.find(filters)
        .populate("categoryId")
        .sort(sortOption)
        .skip(skip)
        .limit(limit),
      Product.countDocuments(filters),
    ]);

    res.json({
      items: products.map(serializeProduct),
      total,
      page: currentPage,
      page_size: limit,
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

// Get single product
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ detail: "Product not found" });
    }
    const product = await Product.findById(req.params.id).populate("categoryId");
    if (!product || !product.isActive) {
      return res.status(404).json({ detail: "Product not found" });
    }
    res.json(serializeProduct(product));
  } catch (error) {
    console.error("Error fetching product:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

// Create product (admin/staff)
router.post("/", authenticate, requireAdminOrStaff, async (req, res) => {
  try {
    const body = req.body;
    const name = body.name;
    const description = body.description;
    const basePrice = body.base_price ?? body.basePrice;
    const sku = body.sku;

    if (!name || !description || basePrice === undefined || !sku) {
      return res.status(400).json({ detail: "Name, description, base price, and SKU are required" });
    }

    const slug = (body.slug || name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const existing = await Product.findOne({ $or: [{ slug }, { sku }] });
    if (existing) {
      return res.status(400).json({ detail: "A product with this slug or SKU already exists" });
    }

    const catId = body.category_id ?? body.categoryId;
    const colIds = body.collection_ids ?? body.collectionIds ?? [];

    const images = (body.images || [])
      .filter((img) => img.image_url || img.url)
      .map((img, i) => ({
        url: img.image_url || img.url,
        altText: img.alt_text || img.altText || name,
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

    const product = await Product.create({
      name,
      slug,
      description,
      shortDescription: body.short_description ?? body.shortDescription ?? "",
      brand: body.brand || "Friend's Brand",
      basePrice: Number(basePrice),
      salePrice: body.sale_price ?? body.salePrice ?? null,
      sku,
      gender: body.gender || "women",
      isFeatured: Boolean(body.is_featured ?? body.isFeatured),
      isActive: body.is_active ?? body.isActive ?? true,
      categoryId: catId && mongoose.Types.ObjectId.isValid(catId) ? catId : null,
      collectionIds: Array.isArray(colIds) ? colIds.filter((id) => mongoose.Types.ObjectId.isValid(id)) : [],
      images,
      variants,
    });

    const populated = await Product.findById(product._id).populate("categoryId");
    res.status(201).json(serializeProduct(populated));
  } catch (error) {
    console.error("Error creating product:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

// Update product (admin/staff)
router.put("/:id", authenticate, requireAdminOrStaff, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ detail: "Product not found" });
    }
    const body = req.body;
    const update = {};
    if (body.name !== undefined) update.name = body.name;
    if (body.slug !== undefined) update.slug = body.slug;
    if (body.description !== undefined) update.description = body.description;
    if (body.short_description !== undefined || body.shortDescription !== undefined) {
      update.shortDescription = body.short_description ?? body.shortDescription;
    }
    if (body.brand !== undefined) update.brand = body.brand;
    if (body.base_price !== undefined || body.basePrice !== undefined) {
      update.basePrice = Number(body.base_price ?? body.basePrice);
    }
    if (body.sale_price !== undefined || body.salePrice !== undefined) {
      const sp = body.sale_price ?? body.salePrice;
      update.salePrice = sp === "" || sp === null ? null : Number(sp);
    }
    if (body.sku !== undefined) update.sku = body.sku;
    if (body.gender !== undefined) update.gender = body.gender;
    if (body.is_featured !== undefined || body.isFeatured !== undefined) {
      update.isFeatured = Boolean(body.is_featured ?? body.isFeatured);
    }
    if (body.is_active !== undefined || body.isActive !== undefined) {
      update.isActive = Boolean(body.is_active ?? body.isActive);
    }
    const catId = body.category_id ?? body.categoryId;
    if (catId !== undefined) {
      update.categoryId = catId && mongoose.Types.ObjectId.isValid(catId) ? catId : null;
    }
    if (Array.isArray(body.images)) {
      update.images = body.images
        .filter((img) => img.image_url || img.url)
        .map((img, i) => ({
          url: img.image_url || img.url,
          altText: img.alt_text || img.altText || body.name || "",
          sortOrder: img.sort_order ?? img.sortOrder ?? i,
          isPrimary: Boolean(img.is_primary ?? img.isPrimary ?? i === 0),
        }));
    }
    if (Array.isArray(body.variants)) {
      update.variants = body.variants.map((v) => ({
        sku: v.sku,
        size: v.size,
        color: v.color,
        price: Number(v.price ?? update.basePrice ?? 0),
        salePrice: v.sale_price ?? v.salePrice ?? null,
        stockQuantity: Number(v.stock_quantity ?? v.stockQuantity ?? 0),
        isActive: v.is_active ?? v.isActive ?? true,
      }));
    }

    const product = await Product.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true }).populate("categoryId");
    if (!product) {
      return res.status(404).json({ detail: "Product not found" });
    }
    res.json(serializeProduct(product));
  } catch (error) {
    console.error("Error updating product:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

// Soft delete product (admin/staff)
router.delete("/:id", authenticate, requireAdminOrStaff, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!product) {
      return res.status(404).json({ detail: "Product not found" });
    }
    res.json({ success: true, message: "Product deactivated successfully" });
  } catch (error) {
    console.error("Error deleting product:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

export default router;
