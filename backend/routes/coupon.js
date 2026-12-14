import express from "express";
import { calculateCouponDiscount } from "./order.js";

const router = express.Router();

router.post("/validate", async (req, res) => {
  try {
    const { code, subtotal = 0 } = req.body;
    const numericSubtotal = Number(subtotal) || 0;
    const result = await calculateCouponDiscount(code, numericSubtotal);

    if (!result.valid) {
      return res.json({
        valid: false,
        code: code ? String(code).trim().toUpperCase() : "",
        discount: "0.00",
        message: result.message,
      });
    }

    res.json({
      valid: true,
      code: result.coupon.code,
      discount: result.discount.toFixed(2),
      message: result.message,
    });
  } catch (error) {
    console.error("Error validating coupon:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

export default router;
