import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import cookieParser from "cookie-parser";
import { v2 as cloudinary } from "cloudinary";

import categoryRouter from "./routes/category.js";
import collectionRouter from "./routes/collection.js";
import productRouter from "./routes/product.js";
import authRouter from "./routes/auth.js";
import cartRouter from "./routes/cart.js";
import orderRouter from "./routes/order.js";
import paymentRouter from "./routes/payment.js";
import engagementRouter from "./routes/engagement.js";
import couponRouter from "./routes/coupon.js";
import adminRouter from "./routes/admin.js";

const app = express();

if (
  process.env.ENVIRONMENT === "production" &&
  (!process.env.JWT_SECRET_KEY || process.env.JWT_SECRET_KEY === "change-me-in-development")
) {
  throw new Error("JWT_SECRET_KEY must be set to a strong secret in production");
}

const allowedOrigins = process.env.FRONTEND_URL
  ? [
      ...process.env.FRONTEND_URL.split(",").map((url) => url.trim().replace(/\/$/, "")).filter(Boolean),
      "http://localhost:5173",
      "http://127.0.0.1:5173",
    ]
  : true;

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(cookieParser());
app.use(
  express.json({
    limit: "50mb",
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  })
);
app.use("/uploads", express.static("uploads"));

// MongoDB Connection
mongoose
  .connect(process.env.DATABASE_URL || "mongodb://localhost:27017/clothing-shop")
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });

// Cloudinary Configuration
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || "demo",
  api_key: process.env.CLOUDINARY_API_KEY || "demo",
  api_secret: process.env.CLOUDINARY_API_SECRET || "demo",
});

function mountApiRoutes(prefix) {
  app.use(`${prefix}/auth`, authRouter);
  app.use(`${prefix}/categories`, categoryRouter);
  app.use(`${prefix}/collections`, collectionRouter);
  app.use(`${prefix}/products`, productRouter);
  app.use(`${prefix}/cart`, cartRouter);
  app.use(`${prefix}/orders`, orderRouter);
  app.use(`${prefix}/payments`, paymentRouter);
  app.use(`${prefix}/coupons`, couponRouter);
  app.use(`${prefix}/admin`, adminRouter);
  app.use(prefix, engagementRouter);
}

mountApiRoutes("/api/v1");
mountApiRoutes("/api");

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "clothing-shop-api",
    db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Error:", err.stack || err);
  res.status(err.status || 500).json({
    success: false,
    detail: err.message || "Internal server error",
    message: err.message || "Internal server error",
  });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
