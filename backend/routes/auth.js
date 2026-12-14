import express from "express";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import User from "../models/user.js";
import RefreshToken from "../models/refreshToken.js";
import { authenticate } from "../middleware/auth.js";
import { serializeUser } from "../utils/serializers.js";

const router = express.Router();

function hashToken(rawToken) {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

async function issueTokens(user) {
  const accessToken = user.generateAuthToken();
  const rawRefreshToken = crypto.randomBytes(40).toString("hex");
  const refreshDays = Number(process.env.JWT_REFRESH_TOKEN_EXPIRE_DAYS) || 14;
  const expiresAt = new Date(Date.now() + refreshDays * 24 * 60 * 60 * 1000);

  await RefreshToken.create({
    userId: user._id,
    tokenHash: hashToken(rawRefreshToken),
    expiresAt,
  });

  return {
    access_token: accessToken,
    refresh_token: rawRefreshToken,
    token_type: "bearer",
    user: serializeUser(user),
  };
}

router.post("/register", async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ detail: "Name, email and password are required" });
    }
    if (String(password).length < 8) {
      return res.status(400).json({ detail: "Password must be at least 8 characters long" });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ detail: "An account with this email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      phone: phone || "",
      passwordHash: hashedPassword,
      role: "customer",
    });

    const tokens = await issueTokens(user);
    res.status(201).json(tokens);
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ detail: "Email and password are required" });
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() });
    if (!user) {
      return res.status(401).json({ detail: "Invalid email or password" });
    }

    const isValid = await user.comparePassword(password);
    if (!isValid) {
      return res.status(401).json({ detail: "Invalid email or password" });
    }

    if (!user.isActive) {
      return res.status(401).json({ detail: "Account is disabled" });
    }

    const tokens = await issueTokens(user);
    res.json(tokens);
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.post("/refresh", async (req, res) => {
  try {
    const { refresh_token: refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(401).json({ detail: "Refresh token required" });
    }

    const tokenHash = hashToken(refreshToken);
    const stored = await RefreshToken.findOne({ tokenHash });
    if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
      return res.status(401).json({ detail: "Invalid or expired refresh token" });
    }

    stored.revokedAt = new Date();
    await stored.save();

    const user = await User.findById(stored.userId);
    if (!user || !user.isActive) {
      return res.status(401).json({ detail: "Account unavailable" });
    }

    const tokens = await issueTokens(user);
    res.json(tokens);
  } catch (error) {
    console.error("Refresh token error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.post("/logout", async (req, res) => {
  try {
    const { refresh_token: refreshToken } = req.body || {};
    if (refreshToken) {
      await RefreshToken.updateOne(
        { tokenHash: hashToken(refreshToken), revokedAt: null },
        { revokedAt: new Date() }
      );
    }
    res.json({ success: true, message: "Logged out" });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.get("/me", authenticate, async (req, res) => {
  res.json(serializeUser(req.user));
});

router.put("/profile", authenticate, async (req, res) => {
  try {
    const { name, phone } = req.body;
    const updateData = {};
    if (name !== undefined && String(name).trim()) updateData.name = String(name).trim();
    if (phone !== undefined) updateData.phone = String(phone).trim();

    const user = await User.findByIdAndUpdate(req.userId, updateData, { new: true }).select("-passwordHash");
    if (!user) {
      return res.status(404).json({ detail: "User not found" });
    }
    res.json(serializeUser(user));
  } catch (error) {
    console.error("Profile update error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.put("/password", authenticate, async (req, res) => {
  try {
    const currentPassword = req.body.current_password ?? req.body.currentPassword;
    const newPassword = req.body.new_password ?? req.body.newPassword;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ detail: "Current and new passwords are required" });
    }
    if (String(newPassword).length < 8) {
      return res.status(400).json({ detail: "New password must be at least 8 characters long" });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ detail: "User not found" });
    }

    const isValid = await user.comparePassword(currentPassword);
    if (!isValid) {
      return res.status(400).json({ detail: "Current password is incorrect" });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({ success: true, message: "Password updated successfully" });
  } catch (error) {
    console.error("Password change error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

export default router;
