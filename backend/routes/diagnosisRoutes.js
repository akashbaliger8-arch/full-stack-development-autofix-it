import { Router } from "express";
import Diagnosis from "../models/Diagnosis.js";
import Car from "../models/Car.js";
import { seedCars } from "../data/cars.js";
import { runDiagnosisEngine } from "../services/diagnosisEngine.js";
import { isDbConnected } from "../config/db.js";

const router = Router();
let memoryHistory = [];

router.get("/history", async (_req, res) => {
  if (isDbConnected()) {
    const docs = await Diagnosis.find().sort({ createdAt: -1 }).limit(40).lean();
    return res.json(docs);
  }
  res.json(memoryHistory.slice(0, 40));
});

router.post("/sweep", async (req, res) => {
  const {
    carId = "CAR-001",
    carName,
    carModel,
    year,
    mileageKm,
    operatorEmail = "driver@autofix-it.local",
    symptoms = [],
    problemIds = [],
    category = "",
    customQuery = "",
    car: carPayload = null,
  } = req.body || {};

  let car = carPayload;
  if (!car) {
    car = isDbConnected()
      ? await Car.findOne({ carId }).lean()
      : seedCars.find((c) => c.carId === carId);
  }

  const resolvedCarName = carName || car?.make || "Toyota";
  const resolvedCarModel = carModel || car?.model || "Corolla Altis";

  const faults = runDiagnosisEngine({
    car,
    symptoms,
    problemIds,
    category,
    customQuery,
  });

  const record = {
    _id: `LOG-${Date.now()}`,
    carId,
    carName: resolvedCarName,
    carModel: resolvedCarModel,
    year: year || car?.year || 2024,
    mileageKm: mileageKm ?? car?.mileageKm ?? 0,
    operatorEmail,
    symptoms,
    customQuery,
    faults,
    resolved: false,
    notes: "",
    createdAt: new Date().toISOString(),
  };

  if (isDbConnected()) {
    const { _id, ...docData } = record;
    const saved = await Diagnosis.create(docData);
    return res.status(201).json(saved.toObject());
  }

  memoryHistory.unshift(record);
  res.status(201).json(record);
});

router.patch("/:id/resolve", async (req, res) => {
  const { id } = req.params;
  const { resolved = true, notes = "" } = req.body || {};

  if (isDbConnected()) {
    const updated = await Diagnosis.findByIdAndUpdate(
      id,
      { resolved: Boolean(resolved), ...(notes ? { notes } : {}) },
      { new: true }
    ).lean();
    if (!updated) return res.status(404).json({ error: "History entry not found." });
    return res.json(updated);
  }

  memoryHistory = memoryHistory.map((item) =>
    item._id === id
      ? { ...item, resolved: Boolean(resolved), notes: notes || item.notes }
      : item
  );
  const found = memoryHistory.find((item) => item._id === id);
  if (!found) return res.status(404).json({ error: "History entry not found." });
  res.json(found);
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  if (isDbConnected()) {
    await Diagnosis.findByIdAndDelete(id);
    return res.json({ deleted: true, id });
  }
  memoryHistory = memoryHistory.filter((item) => item._id !== id);
  res.json({ deleted: true, id });
});

export default router;
