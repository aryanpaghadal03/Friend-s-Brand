import { Schema, model } from "mongoose";

const orderStatus = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned", "refunded"];
const paymentStatus = ["pending", "paid", "failed", "refunded"];

const orderSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    orderNumber: { type: String, unique: true, required: true },
    idempotencyKey: { type: String, sparse: true, index: true },
    couponCode: { type: String, default: null },
    status: { type: String, enum: orderStatus, default: "pending" },
    paymentStatus: { type: String, enum: paymentStatus, default: "pending" },
    subtotal: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    shippingCharge: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    totalAmount: { type: Number, default: 0 },
    paymentMethod: { type: String, enum: ["cod", "razorpay"], default: "cod" },
    transactionId: { type: String, default: null },
    gatewayOrderId: { type: String, default: null },
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      addressLine1: { type: String, required: true },
      addressLine2: { type: String, default: "" },
      city: { type: String, required: true },
      state: { type: String, required: true },
      postalCode: { type: String, required: true },
      country: { type: String, default: "India" },
    },
    items: [
      {
        productId: { type: Schema.Types.ObjectId, ref: "Product" },
        productVariantId: { type: Schema.Types.ObjectId },
        productName: { type: String, required: true },
        sku: { type: String, required: true },
        quantity: { type: Number, required: true, min: 1 },
        price: { type: Number, required: true, min: 0 },
        subtotal: { type: Number, required: true, min: 0 },
      },
    ],
  },
  { timestamps: true }
);

export default model("Order", orderSchema);
