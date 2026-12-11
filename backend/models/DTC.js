import mongoose from "mongoose";

const dtcSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },
    severity: {
      type: String,
      enum: ["MODERATE ALERT", "CRITICAL", "ADVISORY"],
      default: "MODERATE ALERT",
    },
    repairCostRange: { type: String, required: true },
    title: { type: String, required: true },
    summary: { type: String, required: true },
    confidence: { type: Number, default: 91 },
    subsystem: {
      type: String,
      enum: ["intake_maf", "cooling", "ignition", "exhaust"],
      default: "intake_maf",
    },
    repairSteps: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.models.DTC || mongoose.model("DTC", dtcSchema);