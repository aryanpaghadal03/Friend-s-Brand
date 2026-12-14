import express from "express";
import Category from "../models/category.js";
import { authenticate, requireAdminOrStaff } from "../middleware/auth.js";
import { serializeCategory } from "../utils/serializers.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    res.json(categories.map(serializeCategory));
  } catch (error) {
    console.error("Error fetching categories:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ detail: "Category not found" });
    }
    res.json(serializeCategory(category));
  } catch (error) {
    console.error("Error fetching category:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.post("/", authenticate, requireAdminOrStaff, async (req, res) => {
  try {
    const { name, slug, description, imageUrl, image_url, parentId, parent_id } = req.body;
    if (!name) {
      return res.status(400).json({ detail: "Category name is required" });
    }
    const finalSlug = (slug || name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const existingSlug = await Category.findOne({ slug: finalSlug });
    if (existingSlug) {
      return res.status(400).json({ detail: "Slug already exists" });
    }

    const category = await Category.create({
      name,
      slug: finalSlug,
      description,
      imageUrl: image_url || imageUrl,
      parentId: parent_id || parentId || null,
    });
    res.status(201).json(serializeCategory(category));
  } catch (error) {
    console.error("Error creating category:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.put("/:id", authenticate, requireAdminOrStaff, async (req, res) => {
  try {
    const { name, slug, description, imageUrl, image_url, parentId, parent_id, isActive, is_active } = req.body;
    const update = {};
    if (name !== undefined) update.name = name;
    if (slug !== undefined) update.slug = slug;
    if (description !== undefined) update.description = description;
    if (image_url !== undefined || imageUrl !== undefined) update.imageUrl = image_url ?? imageUrl;
    if (parent_id !== undefined || parentId !== undefined) update.parentId = parent_id ?? parentId;
    if (is_active !== undefined || isActive !== undefined) update.isActive = is_active ?? isActive;

    const category = await Category.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!category) {
      return res.status(404).json({ detail: "Category not found" });
    }
    res.json(serializeCategory(category));
  } catch (error) {
    console.error("Error updating category:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.delete("/:id", authenticate, requireAdminOrStaff, async (req, res) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!category) {
      return res.status(404).json({ detail: "Category not found" });
    }
    res.json({ success: true, message: "Category deactivated successfully" });
  } catch (error) {
    console.error("Error deleting category:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

export default router;
