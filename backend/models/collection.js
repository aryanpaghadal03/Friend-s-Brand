import mongoose, { Schema, model } from "mongoose";

const collectionSchema = new Schema(
  {
    name: { type: String, required: true, maxLength: 120 },
    slug: { type: String, required: true, unique: true, maxLength: 140, lowercase: true },
    description: { type: String },
    imageUrl: { type: String },
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

collectionSchema.virtual("products", {
  ref: "Product",
  localField: "_id",
  foreignField: "collectionIds",
  justOne: false,
});

export default model("Collection", collectionSchema);