import jwt from "jsonwebtoken";
import User from "../models/user.js";

function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  return authHeader.split(" ")[1];
}

export async function authenticate(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ detail: "Not authenticated", message: "No token provided" });
    }
    const payload = jwt.verify(token, process.env.JWT_SECRET_KEY || "change-me-in-development");
    const user = await User.findById(payload.id).select("-passwordHash");
    if (!user || !user.isActive) {
      return res.status(401).json({ detail: "Invalid or inactive account", message: "Unauthorized" });
    }
    req.user = user;
    req.userId = user._id.toString();
    req.role = user.role;
    next();
  } catch (err) {
    return res.status(401).json({ detail: "Invalid or expired token", message: "Unauthorized" });
  }
}

export async function optionalAuth(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) return next();
    const payload = jwt.verify(token, process.env.JWT_SECRET_KEY || "change-me-in-development");
    const user = await User.findById(payload.id).select("-passwordHash");
    if (user && user.isActive) {
      req.user = user;
      req.userId = user._id.toString();
      req.role = user.role;
    }
  } catch (_) {
    // Proceed as unauthenticated guest
  }
  next();
}

export function requireAdminOrStaff(req, res, next) {
  if (!req.user || (req.role !== "admin" && req.role !== "staff")) {
    return res.status(403).json({ detail: "Administrator privileges required", message: "Forbidden" });
  }
  next();
}
