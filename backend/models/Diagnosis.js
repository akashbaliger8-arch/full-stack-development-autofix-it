import mongoose from "mongoose";

const diagnosisSchema = new mongoose.Schema(
  {
    carId: { type: String, required: true },
    carName: { type: String, required: true },
    carModel: { type: String, required: true },
    year: { type: Number, default: 2024 },
    mileageKm: { type: Number, default: 0 },
    operatorEmail: { type: String, default: "driver@autofix-it.local" },
    symptoms: [{ type: String }],
    customQuery: { type: String, default: "" },
    faults: [{ type: Object }],
    resolved: { type: Boolean, default: false },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.models.Diagnosis ||
  mongoose.model("Diagnosis", diagnosisSchema);
