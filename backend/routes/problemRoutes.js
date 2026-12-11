import { Router } from "express";
import {
  PROBLEM_CATEGORIES,
  SYMPTOM_TAGS,
  WARNING_LIGHTS,
  seedProblems,
} from "../data/problems.js";

const router = Router();

router.get("/", (req, res) => {
  const { category = "all", subsystem = "", q = "" } = req.query;
  let list = [...seedProblems];

  if (category && category !== "all") {
    list = list.filter((p) => p.category === category);
  }
  if (subsystem) {
    list = list.filter((p) => p.subsystem === subsystem);
  }
  if (q && String(q).trim()) {
    const needle = String(q).trim().toLowerCase();
    list = list.filter((p) =>
      [
        p.id,
        p.dtcCode,
        p.title,
        p.safetyAlert,
        ...(p.symptoms || []),
        ...(p.causes || []),
        ...(p.howToSolve || []),
      ]
        .join(" ")
        .toLowerCase()
        .includes(needle)
    );
  }

  res.json({
    problems: list,
    categories: PROBLEM_CATEGORIES,
    symptomTags: SYMPTOM_TAGS,
    warningLights: WARNING_LIGHTS,
  });
});

router.get("/warning-lights", (_req, res) => {
  res.json(WARNING_LIGHTS);
});

export default router;
