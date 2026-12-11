import { Router } from "express";
import Car from "../models/Car.js";
import { seedCars } from "../data/cars.js";
import { isDbConnected } from "../config/db.js";

const router = Router();
let memoryCars = [...seedCars];

let seededOnce = false;
async function ensureSeedCarsInDb() {
  if (seededOnce) return;
  seededOnce = true;
  const existing = await Car.find({}, { carId: 1 }).lean();
  if (existing.length === 0) {
    await Car.insertMany(seedCars);
    return;
  }
  const existingIds = new Set(existing.map((c) => c.carId));
  const missing = seedCars.filter((c) => !existingIds.has(c.carId));
  if (missing.length > 0) {
    await Car.insertMany(missing);
  }
}

function computeOilHealth(mileageKm, lastOilChangeKm, oilChangeIntervalKm) {
  const interval = Math.max(2000, Number(oilChangeIntervalKm) || 8000);
  const driven = Math.max(0, (Number(mileageKm) || 0) - (Number(lastOilChangeKm) || 0));
  return Math.max(5, Math.min(100, Math.round(100 - (driven / interval) * 100)));
}

function normalizeCar(car) {
  const mileageKm = Number(car.mileageKm ?? 32000);
  const lastOilChangeKm = Number(car.lastOilChangeKm ?? Math.max(0, mileageKm - 3500));
  const oilChangeIntervalKm = Number(car.oilChangeIntervalKm ?? 8000);
  return {
    carId: car.carId,
    make: car.make || "Toyota",
    model: car.model || "Corolla",
    nickname: car.nickname || "",
    year: Number(car.year ?? 2023),
    engine: car.engine || "2.0L 4-Cyl",
    fuelType: car.fuelType || "Petrol",
    color: car.color || "#22d3ee",
    vin: car.vin || "AUTOFIX-CUSTOM",
    mileageKm,
    oilGrade: car.oilGrade || "0W-20 Full Synthetic",
    oilCapacityL: Number(car.oilCapacityL ?? 4.5),
    lastOilChangeKm,
    oilChangeIntervalKm,
    oilHealthPct:
      car.oilHealthPct !== undefined
        ? Number(car.oilHealthPct)
        : computeOilHealth(mileageKm, lastOilChangeKm, oilChangeIntervalKm),
    batteryVoltage: Number(car.batteryVoltage ?? 12.6),
    coolantTemp: Number(car.coolantTemp ?? 90),
    brakePadPct: Number(car.brakePadPct ?? 75),
    tirePressurePsi: Number(car.tirePressurePsi ?? 33),
  };
}

router.get("/", async (_req, res) => {
  if (isDbConnected()) {
    await ensureSeedCarsInDb();
    const cars = await Car.find().sort({ createdAt: 1 }).lean();
    return res.json(cars.map(normalizeCar));
  }
  res.json(memoryCars.map(normalizeCar));
});

router.post("/", async (req, res) => {
  const {
    make,
    model,
    nickname = "",
    year = new Date().getFullYear(),
    engine = "2.0L 4-Cylinder",
    fuelType = "Petrol",
    color = "#22d3ee",
    vin = "",
    mileageKm = 15000,
    oilGrade = "0W-20 Full Synthetic",
    oilCapacityL = 4.5,
    lastOilChangeKm,
    oilChangeIntervalKm = 8000,
  } = req.body || {};

  if (!make || !model) {
    return res.status(400).json({ error: "Car Name (Make) and Car Model are required." });
  }

  const parsedMileage = Number(mileageKm) || 0;
  const parsedLastOil =
    lastOilChangeKm !== undefined && lastOilChangeKm !== ""
      ? Number(lastOilChangeKm)
      : Math.max(0, parsedMileage - 2500);
  const parsedInterval = Number(oilChangeIntervalKm) || 8000;

  const newCar = {
    carId: `CAR-${Date.now().toString().slice(-5)}`,
    make: String(make).trim(),
    model: String(model).trim(),
    nickname: String(nickname).trim(),
    year: Number(year) || new Date().getFullYear(),
    engine: String(engine).trim(),
    fuelType: String(fuelType).trim(),
    color,
    vin: vin ? String(vin).trim().toUpperCase() : `AFX-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
    mileageKm: parsedMileage,
    oilGrade: String(oilGrade).trim(),
    oilCapacityL: Number(oilCapacityL) || 4.5,
    lastOilChangeKm: parsedLastOil,
    oilChangeIntervalKm: parsedInterval,
    oilHealthPct: computeOilHealth(parsedMileage, parsedLastOil, parsedInterval),
    batteryVoltage: 12.6,
    coolantTemp: 90,
    brakePadPct: 82,
    tirePressurePsi: 33,
  };

  if (isDbConnected()) {
    const created = await Car.create(newCar);
    return res.status(201).json(created.toObject());
  }

  memoryCars.push(newCar);
  res.status(201).json(newCar);
});

router.patch("/:carId", async (req, res) => {
  const { carId } = req.params;
  const body = req.body || {};

  let rawExisting = isDbConnected()
    ? await Car.findOne({ carId }).lean()
    : memoryCars.find((c) => c.carId === carId);

  if (!rawExisting) {
    return res.status(404).json({ error: "Vehicle not found." });
  }
  const existing = normalizeCar(rawExisting);

  const patch = {};
  const numericFields = new Set([
    "year",
    "oilCapacityL",
    "mileageKm",
    "lastOilChangeKm",
    "oilChangeIntervalKm",
    "batteryVoltage",
    "coolantTemp",
    "brakePadPct",
    "tirePressurePsi",
  ]);
  const editableFields = [
    "make",
    "model",
    "nickname",
    "year",
    "engine",
    "fuelType",
    "color",
    "oilGrade",
    "oilCapacityL",
    "mileageKm",
    "lastOilChangeKm",
    "oilChangeIntervalKm",
    "batteryVoltage",
    "coolantTemp",
    "brakePadPct",
    "tirePressurePsi",
  ];

  for (const field of editableFields) {
    if (body[field] !== undefined) {
      patch[field] = numericFields.has(field) ? Number(body[field]) : body[field];
    }
  }

  if (body.action === "log_oil_change") {
    const currentKm =
      patch.mileageKm !== undefined ? patch.mileageKm : existing.mileageKm;
    patch.lastOilChangeKm = currentKm;
    patch.oilHealthPct = 100;
  } else {
    const m = patch.mileageKm ?? existing.mileageKm;
    const l = patch.lastOilChangeKm ?? existing.lastOilChangeKm;
    const i = patch.oilChangeIntervalKm ?? existing.oilChangeIntervalKm;
    patch.oilHealthPct = computeOilHealth(m, l, i);
  }

  if (isDbConnected()) {
    const updated = await Car.findOneAndUpdate(
      { carId },
      { ...existing, ...patch },
      { new: true }
    ).lean();
    return res.json(normalizeCar(updated));
  }

  memoryCars = memoryCars.map((c) =>
    c.carId === carId ? normalizeCar({ ...existing, ...patch }) : c
  );
  const updatedCar = memoryCars.find((c) => c.carId === carId);
  res.json(updatedCar);
});

router.delete("/:carId", async (req, res) => {
  const { carId } = req.params;
  if (isDbConnected()) {
    await Car.deleteOne({ carId });
    return res.json({ deleted: true, carId });
  }
  memoryCars = memoryCars.filter((c) => c.carId !== carId);
  res.json({ deleted: true, carId });
});

export default router;
