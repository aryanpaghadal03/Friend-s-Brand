import express from "express";
import crypto from "crypto";
import Razorpay from "razorpay";
import Order from "../models/order.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

// Create Razorpay order
router.post("/create", authenticate, async (req, res) => {
  try {
    const orderId = req.body.order_id ?? req.body.orderId;
    if (!orderId) {
      return res.status(400).json({ detail: "Order ID is required" });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ detail: "Order not found" });
    }

    if (order.userId.toString() !== req.userId && req.role !== "admin" && req.role !== "staff") {
      return res.status(403).json({ detail: "Not authorized" });
    }

    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return res.json({
        public_key: "",
        amount: order.totalAmount,
        currency: "INR",
        gateway_order_id: `test_order_${order._id}`,
        test_mode: true,
      });
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const amountPaise = Math.round(order.totalAmount * 100);
    const razorpayOrder = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: order.orderNumber,
      payment_capture: 1,
    });

    order.gatewayOrderId = razorpayOrder.id;
    await order.save();

    res.json({
      public_key: process.env.RAZORPAY_KEY_ID,
      amount: order.totalAmount,
      currency: "INR",
      gateway_order_id: razorpayOrder.id,
    });
  } catch (error) {
    console.error("Error creating payment:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

// Verify Razorpay payment signature
router.post("/verify", authenticate, async (req, res) => {
  try {
    const orderId = req.body.order_id ?? req.body.orderId;
    const razorpayOrderId = req.body.razorpay_order_id ?? req.body.razorpayOrderId;
    const razorpayPaymentId = req.body.razorpay_payment_id ?? req.body.razorpayPaymentId;
    const razorpaySignature = req.body.razorpay_signature ?? req.body.razorpaySignature;

    if (!orderId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return res.status(400).json({ detail: "Missing required payment verification fields" });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ detail: "Order not found" });
    }

    if (order.userId.toString() !== req.userId && req.role !== "admin" && req.role !== "staff") {
      return res.status(403).json({ detail: "Not authorized" });
    }

    if (!process.env.RAZORPAY_KEY_SECRET) {
      return res.status(503).json({ detail: "Razorpay not configured" });
    }

    const sign = `${razorpayOrderId}|${razorpayPaymentId}`;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(sign)
      .digest("hex");

    if (expectedSignature !== razorpaySignature) {
      return res.status(400).json({ detail: "Invalid payment signature" });
    }

    order.paymentStatus = "paid";
    order.status = order.status === "pending" ? "confirmed" : order.status;
    order.transactionId = razorpayPaymentId;
    order.gatewayOrderId = razorpayOrderId;
    order.paymentMethod = "razorpay";
    await order.save();

    res.json({
      success: true,
      order_id: order._id.toString(),
      payment_status: "paid",
      message: "Payment verified successfully",
    });
  } catch (error) {
    console.error("Error verifying payment:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

// Razorpay Webhook endpoint (uses req.rawBody captured in server.js)
router.post("/webhook", async (req, res) => {
  try {
    const signature = req.headers["x-razorpay-signature"];
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET;
    if (!signature || !secret || !req.rawBody) {
      return res.status(400).send("Invalid webhook");
    }

    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(req.rawBody)
      .digest("hex");

    if (expectedSignature !== signature) {
      return res.status(400).send("Invalid signature");
    }

    const event = req.body;
    if (event?.event === "payment.captured") {
      const paymentEntity = event.payload?.payment?.entity;
      if (paymentEntity?.order_id) {
        await Order.updateOne(
          { gatewayOrderId: paymentEntity.order_id },
          { paymentStatus: "paid", status: "confirmed", transactionId: paymentEntity.id }
        );
      }
    }

    res.status(200).send("Webhook processed");
  } catch (error) {
    console.error("Error processing webhook:", error);
    res.status(500).send("Webhook error");
  }
});

export default router;
