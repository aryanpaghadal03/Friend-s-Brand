import mongoose, { Schema, model, Types } from "mongoose";

const productSchema = new Schema(
  {
    name: { type: String, required: true, maxLength: 180 },
    slug: { type: String, required: true, unique: true, maxLength: 200, lowercase: true },
    description: { type: String, required: true },
    shortDescription: { type: String, maxLength: 500 },
    brand: { type: String, default: "Friend's Brand" },
    basePrice: { type: Number, required: true, min: 0 },
    salePrice: { type: Number, min: 0 },
    sku: { type: String, required: true, unique: true, maxLength: 80 },
    gender: { type: String, maxLength: 32 },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    categoryId: { type: Schema.Types.ObjectId, ref: "Category", default: null },
    collectionIds: [{ type: Schema.Types.ObjectId, ref: "Collection" }],
    images: [
      {
        url: { type: String, required: true },
        altText: { type: String },
        sortOrder: { type: Number, default: 0 },
        isPrimary: { type: Boolean, default: false },
      },
    ],
    variants: [
      {
        sku: { type: String, required: true },
        size: { type: String, required: true },
        color: { type: String, required: true },
        price: { type: Number, required: true, min: 0 },
        salePrice: { type: Number, min: 0 },
        stockQuantity: { type: Number, default: 0 },
        weight: { type: Number },
        isActive: { type: Boolean, default: true },
      },
    ],
    wishlistCount: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
  },
  { timestamps: true }
);

export default model("Product", productSchema);