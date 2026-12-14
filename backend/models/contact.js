import { Schema, model } from "mongoose";

const contactSchema = new Schema(
  {
    name: { type: String, required: true, maxLength: 120 },
    email: { type: String, required: true, maxLength: 320 },
    phone: { type: String, default: "", maxLength: 32 },
    subject: { type: String, default: "General Inquiry", maxLength: 200 },
    message: { type: String, required: true, maxLength: 3000 },
    status: { type: String, enum: ["new", "in_progress", "resolved"], default: "new" },
    adminReply: { type: String, default: "" },
  },
  { timestamps: true }
);

export default model("Contact", contactSchema);
