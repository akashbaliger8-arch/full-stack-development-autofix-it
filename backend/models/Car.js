import mongoose from "mongoose";

const carSchema = new mongoose.Schema(
  {
    carId: { type: String, required: true, unique: true },
    make: { type: String, required: true },
    model: { type: String, required: true },
    nickname: { type: String, default: "" },
    year: { type: Number, required: true },
    engine: { type: String, required: true },
    fuelType: { type: String, default: "Petrol" },
    color: { type: String, default: "#22d3ee" },
    vin: { type: String, default: "CUSTOM-VIN-0000" },
    mileageKm: { type: Number, default: 32000 },
    oilGrade: { type: String, default: "0W-20 Full Synthetic" },
    oilCapacityL: { type: Number, default: 4.5 },
    lastOilChangeKm: { type: Number, default: 28000 },
    oilChangeIntervalKm: { type: Number, default: 8000 },
    oilHealthPct: { type: Number, default: 75 },
    batteryVoltage: { type: Number, default: 12.6 },
    coolantTemp: { type: Number, default: 90 },
    brakePadPct: { type: Number, default: 78 },
    tirePressurePsi: { type: Number, default: 33 },
  },
  { timestamps: true }
);

export default mongoose.models.Car || mongoose.model("Car", carSchema);
