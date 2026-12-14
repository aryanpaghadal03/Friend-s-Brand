import { Schema, model } from "mongoose";

const cartSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    sessionId: { type: String, index: true },
    items: [
      {
        productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
        productVariantId: { type: Schema.Types.ObjectId, required: true },
        quantity: { type: Number, required: true, min: 1, default: 1 },
        price: { type: Number, required: true, min: 0 },
        productName: { type: String },
        sku: { type: String },
        color: { type: String },
        size: { type: String },
      },
    ],
    subtotal: { type: Number, default: 0 },
    totalItems: { type: Number, default: 0 },
  },
  { timestamps: true }
);

cartSchema.methods.updateSubtotal = function () {
  const items = this.items || [];
  this.subtotal = Math.round(items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) / 100;
  this.totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
};

export default model("Cart", cartSchema);
