import mongoose, { Schema, model } from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const userSchema = new Schema(
  {
    name: { type: String, required: true, maxLength: 120 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxLength: 320 },
    phone: { type: String, maxLength: 32, default: "" },
    passwordHash: { type: String, required: true, maxLength: 255 },
    role: { type: String, enum: ["customer", "admin", "staff"], default: "customer" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

userSchema.methods.generateAuthToken = function () {
  const expireMinutes = Number(process.env.JWT_ACCESS_TOKEN_EXPIRE_MINUTES) || 30;
  return jwt.sign(
    { id: this._id.toString(), role: this.role },
    process.env.JWT_SECRET_KEY || "change-me-in-development",
    { expiresIn: expireMinutes * 60 }
  );
};

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

export default model("User", userSchema);
