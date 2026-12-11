import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, default: "Vehicle Owner" },
    bayId: { type: String, default: "GARAGE-01" },
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model("User", userSchema);
