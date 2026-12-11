import { seedProblems } from "../data/problems.js";

function buildCarSpecificAdvice(problem, car) {
  const carTitle = car
    ? `${car.year || ""} ${car.make || "Your"} ${car.model || "Vehicle"}`.trim()
    : "Your Vehicle";

  if (problem.category === "engine_oil") {
    const grade = car?.oilGrade || "manufacturer-recommended synthetic oil";
    const cap = car?.oilCapacityL ? `${car.oilCapacityL}L` : "owner's manual capacity";
    const kmSinceOil =
      car && car.mileageKm !== undefined && car.lastOilChangeKm !== undefined
        ? Math.max(0, Number(car.mileageKm) - Number(car.lastOilChangeKm))
        : null;
    const intervalNote =
      kmSinceOil !== null
        ? ` Current distance since last oil change: ${kmSinceOil.toLocaleString()} km (interval: ${(
            car.oilChangeIntervalKm || 8000
          ).toLocaleString()} km).`
        : "";
    return `${carTitle} (${car?.engine || "Standard Engine"}): Use ${grade} (${cap} total fill).${intervalNote}`;
  }

  if (problem.category === "cooling") {
    return `${carTitle}: Inspect radiator hoses, fan operation, and thermostat housing for your ${
      car?.engine || "engine"
    } cooling circuit.`;
  }

  if (problem.category === "battery_electrical") {
    return `${carTitle}: Current battery reading ${
      car?.batteryVoltage ?? 12.6
    }V. Healthy static is 12.6V; running charging voltage should be 13.8V–14.4V.`;
  }

  if (problem.category === "brakes") {
    return `${carTitle}: Estimated remaining brake pad life ${
      car?.brakePadPct ?? 75
    }%. Inspect inner & outer pads on all wheels.`;
  }

  return `${carTitle} (${car?.engine || "Powertrain"}): Match replacement parts specifically to ${
    car?.year || ""
  } ${car?.make || ""} ${car?.model || ""}${car?.vin ? ` (VIN: ${car.vin})` : ""}.`.trim();
}

const PRIMARY_SYMPTOM_MAP = {
  "OIL-01": ["low_oil"],
  "OIL-02": ["oil_light"],
  "OIL-03": ["oil_puddle"],
  "OIL-04": ["milky_oil"],
  "OIL-05": ["dirty_oil"],
  "OIL-06": ["blue_smoke"],
  "COOL-01": ["overheating"],
  "ELEC-01": ["wont_start"],
  "ELEC-02": ["battery_light"],
  "BRK-01": ["brake_squeal"],
  "BRK-02": ["steering_shake"],
  "ENG-01": ["rough_idle"],
  "ENG-02": ["poor_pickup"],
  "TRN-01": ["gear_slip"],
  "SUS-01": ["car_pulling"],
  "EXH-01": ["rotten_egg"],
};

const SEVERITY_RANK = {
  CRITICAL: 4,
  HIGH: 3,
  "MODERATE ALERT": 2,
  ADVISORY: 1,
};

export function runDiagnosisEngine({
  car = null,
  symptoms = [],
  problemIds = [],
  category = "",
  customQuery = "",
}) {
  const queryLower = String(customQuery || "").trim().toLowerCase();
  const symptomSet = new Set(symptoms);

  const scored = seedProblems.map((problem) => {
    let score = 0;
    const matchReasons = [];

    // Explicit problem selection
    if (problemIds.includes(problem.id)) {
      score += 65;
      matchReasons.push("Selected for inspection");
    }

    // Symptom tag matches (with primary-symptom weighting)
    const matchedTags = (problem.symptomTags || []).filter((tag) => symptomSet.has(tag));
    if (matchedTags.length > 0) {
      const primaryTags = PRIMARY_SYMPTOM_MAP[problem.id] || [];
      const primaryHits = matchedTags.filter((t) => primaryTags.includes(t)).length;
      score += matchedTags.length * 28 + primaryHits * 20;
      matchReasons.push(`Matches ${matchedTags.length} reported symptom(s)`);
    }

    // Category filter match
    if (category && category !== "all" && problem.category === category) {
      score += 18;
    }

    // Free-text query match
    if (queryLower) {
      const haystack = [
        problem.title,
        problem.dtcCode,
        problem.category,
        ...(problem.symptoms || []),
        ...(problem.causes || []),
        ...(problem.howToSolve || []),
      ]
        .join(" ")
        .toLowerCase();

      const words = queryLower.split(/\s+/).filter((w) => w.length > 1);
      let hits = 0;
      for (const word of words) {
        if (haystack.includes(word)) hits += 1;
      }
      if (hits > 0) {
        score += hits * 20;
        matchReasons.push(`Matches search "${customQuery}"`);
      }
    }

    // Vehicle health telemetry heuristics
    if (car) {
      const kmSinceOil = (Number(car.mileageKm) || 0) - (Number(car.lastOilChangeKm) || 0);
      const interval = Number(car.oilChangeIntervalKm) || 8000;
      if (problem.id === "OIL-05" && (car.oilHealthPct <= 35 || kmSinceOil >= interval * 0.85)) {
        score += 32;
        matchReasons.push(
          `Oil health is ${car.oilHealthPct}% (${kmSinceOil.toLocaleString()} km since last change)`
        );
      }
      if (problem.id === "COOL-01" && Number(car.coolantTemp) >= 105) {
        score += 38;
        matchReasons.push(`Coolant temp elevated (${car.coolantTemp}°C)`);
      }
      if (problem.id === "ELEC-01" && Number(car.batteryVoltage) < 12.2) {
        score += 30;
        matchReasons.push(`Low resting battery voltage (${car.batteryVoltage}V)`);
      }
      if (problem.id === "BRK-01" && Number(car.brakePadPct) <= 45) {
        score += 28;
        matchReasons.push(`Brake pads at ${car.brakePadPct}% remaining`);
      }
    }

    // If user didn't pick symptoms or query, surface Engine Oil & top checks
    if (!symptoms.length && !queryLower && !problemIds.length) {
      if (problem.category === "engine_oil") score += 24;
      else if (problem.severity === "CRITICAL") score += 14;
      else score += 8;
    }

    const confidence = Math.min(98, Math.max(48, 45 + Math.round(score * 0.65)));

    return {
      ...problem,
      score,
      confidence,
      matchReasons,
      carSpecificNotes: buildCarSpecificAdvice(problem, car),
    };
  });

  const filtered = scored
    .filter((p) => {
      if (symptoms.length || queryLower || problemIds.length) {
        return p.score > 15;
      }
      if (category && category !== "all") {
        return p.category === category;
      }
      return true;
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return (SEVERITY_RANK[b.severity] || 0) - (SEVERITY_RANK[a.severity] || 0);
    });

  return (filtered.length ? filtered : scored.slice(0, 4)).slice(0, 8);
}
