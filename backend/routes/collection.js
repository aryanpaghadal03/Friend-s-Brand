import express from "express";
import Collection from "../models/collection.js";
import { authenticate, requireAdminOrStaff } from "../middleware/auth.js";
import { serializeCollection } from "../utils/serializers.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const collections = await Collection.find({ isActive: true }).sort({ name: 1 });
    res.json(collections.map(serializeCollection));
  } catch (error) {
    console.error("Error fetching collections:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const collection = await Collection.findById(req.params.id);
    if (!collection) {
      return res.status(404).json({ detail: "Collection not found" });
    }
    res.json(serializeCollection(collection));
  } catch (error) {
    console.error("Error fetching collection:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.post("/", authenticate, requireAdminOrStaff, async (req, res) => {
  try {
    const { name, slug, description, imageUrl, image_url } = req.body;
    if (!name) {
      return res.status(400).json({ detail: "Collection name is required" });
    }
    const finalSlug = (slug || name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const existingSlug = await Collection.findOne({ slug: finalSlug });
    if (existingSlug) {
      return res.status(400).json({ detail: "Slug already exists" });
    }

    const collection = await Collection.create({
      name,
      slug: finalSlug,
      description,
      imageUrl: image_url || imageUrl,
    });
    res.status(201).json(serializeCollection(collection));
  } catch (error) {
    console.error("Error creating collection:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.delete("/:id", authenticate, requireAdminOrStaff, async (req, res) => {
  try {
    const collection = await Collection.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!collection) {
      return res.status(404).json({ detail: "Collection not found" });
    }
    res.json({ success: true, message: "Collection deactivated successfully" });
  } catch (error) {
    console.error("Error deleting collection:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

export default router;
