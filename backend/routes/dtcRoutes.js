import { Router } from "express";
import DTC from "../models/DTC.js";
import { seedDtcCodes } from "../data/dtcCodes.js";
import { isDbConnected } from "../config/db.js";

const router = Router();

router.get("/", async (_req, res) => {
  if (isDbConnected()) {
    const dbCodes = await DTC.find().lean();
    const byCode = new Map(seedDtcCodes.map((d) => [d.code, d]));
    for (const d of dbCodes) {
      byCode.set(d.code, { ...byCode.get(d.code), ...d });
    }
    return res.json(Array.from(byCode.values()));
  }
  res.json(seedDtcCodes);
});

export default router;
