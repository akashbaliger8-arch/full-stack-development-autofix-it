
import React, { useMemo, useState } from "react";
import {
  Calculator,
  CheckCircle2,
  IndianRupee,
  Wrench,
} from "lucide-react";

// Currency conversion rate (editable)
// Example: 1 USD = 85 INR
const USD_TO_INR = 85;

// Format currency in Indian Rupees
const formatINR = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount * USD_TO_INR);
};

const REPAIR_JOBS = [
  {
    id: "job-oil-change",
    problemId: "OIL-05",
    name: "Full Synthetic Engine Oil & OEM Filter Change",
    category: "Engine Oil",
    partsBase: 48,
    laborHours: 0.6,
    diyTime: "35 mins",
    notes: "Scales with engine oil capacity (L) and synthetic specification.",
  },
  {
    id: "job-oil-leak",
    problemId: "OIL-03",
    name: "Valve Cover Gasket & PCV Oil Leak Fix",
    category: "Engine Oil",
    partsBase: 65,
    laborHours: 2.2,
    diyTime: "2 hrs",
    notes: "Fixes top-end oil seepage and burnt oil odor on exhaust manifold.",
  },
  {
    id: "job-oil-sensor",
    problemId: "OIL-02",
    name: "Oil Pressure Sensor & Pickup Inspection",
    category: "Engine Oil",
    partsBase: 45,
    laborHours: 1.5,
    diyTime: "1 hr",
    notes: "Essential if Red Oil Light triggers despite full dipstick level.",
  },
  {
    id: "job-oil-cooler",
    problemId: "OIL-04",
    name: "Engine Oil Cooler / Head Gasket Contamination Repair",
    category: "Engine Oil",
    partsBase: 260,
    laborHours: 6.5,
    diyTime: "6+ hrs",
    notes: "Includes coolant & oil flush after fixing milky oil contamination.",
  },
  {
    id: "job-brakes",
    problemId: "BRK-01",
    name: "Front Brake Pads + Rotors + Fluid Bleed",
    category: "Brakes",
    partsBase: 145,
    laborHours: 1.8,
    diyTime: "90 mins",
    notes: "Solves brake squealing, grinding, and steering wheel shake.",
  },
  {
    id: "job-coolant",
    problemId: "COOL-01",
    name: "Thermostat, Radiator Cap & Coolant Flush",
    category: "Cooling",
    partsBase: 75,
    laborHours: 1.6,
    diyTime: "75 mins",
    notes: "Fixes overheating coolant temperature and stuck-closed thermostat.",
  },
  {
    id: "job-battery",
    problemId: "ELEC-01",
    name: "12V Automotive Battery + Terminal Service",
    category: "Electrical",
    partsBase: 135,
    laborHours: 0.5,
    diyTime: "25 mins",
    notes: "AGM batteries for start-stop cars cost ~35% more than flooded lead-acid.",
  },
  {
    id: "job-misfire",
    problemId: "ENG-01",
    name: "Iridium Spark Plugs (Set) + Ignition Coil",
    category: "Ignition",
    partsBase: 110,
    laborHours: 1.2,
    diyTime: "45 mins",
    notes: "Eliminates rough idle, engine shake, and P0300–P0304 misfires.",
  },
];

export default function ServiceCostEstimator({
  activeCar,
  onOpenProblem,
  onSaveEstimateLog,
}) {
  const [selectedJobId, setSelectedJobId] = useState(REPAIR_JOBS[0].id);
  const [serviceTier, setServiceTier] = useState("diy");
  const [partsGrade, setPartsGrade] = useState("oem");
  const [saved, setSaved] = useState(false);

  const selectedJob =
    REPAIR_JOBS.find((j) => j.id === selectedJobId) || REPAIR_JOBS[0];

  const estimate = useMemo(() => {
    const capacityMultiplier =
      selectedJob.category === "Engine Oil"
        ? Math.max(0.85, (activeCar?.oilCapacityL || 4.5) / 4.5)
        : 1;

    const isEuroOrLuxury = ["BMW", "Mercedes", "Audi"].includes(
      activeCar?.make
    );

    const makeMult = isEuroOrLuxury ? 1.28 : 1;

    const gradeMult =
      partsGrade === "standard"
        ? 0.82
        : partsGrade === "performance"
        ? 1.32
        : 1.0;

    // Original base costs are USD
    const partsCost =
      Math.round(
        selectedJob.partsBase *
          capacityMultiplier *
          makeMult *
          gradeMult
      );

    const hourlyRate =
      serviceTier === "diy"
        ? 0
        : serviceTier === "local"
        ? 95
        : 165;

    const laborCost = Math.round(
      selectedJob.laborHours * hourlyRate
    );

    const total = partsCost + laborCost;

    const dealerBaseline =
      Math.round(
        selectedJob.partsBase *
          capacityMultiplier *
          makeMult *
          1.15
      ) +
      Math.round(selectedJob.laborHours * 165);

    const savingsVsDealer = Math.max(
      0,
      dealerBaseline - total
    );

    return {
      partsCost,
      laborCost,
      total,
      savingsVsDealer,
      hourlyRate,
    };
  }, [selectedJob, serviceTier, partsGrade, activeCar]);

  // SAVE ESTIMATE
  const handleSave = async () => {
    if (!onSaveEstimateLog) return;

    await onSaveEstimateLog({
      id: selectedJob.problemId,
      title: `${selectedJob.name} (${serviceTier.toUpperCase()} / ${partsGrade.toUpperCase()})`,
      repairCostRange: formatINR(estimate.total),
      symptomTags: [selectedJob.category.toLowerCase()],
    });

    setSaved(true);

    setTimeout(() => setSaved(false), 2400);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>

      {/* HEADER */}
      <div className="panel">
        <div className="mono" style={{ fontSize: 11, color: "var(--cyan)" }}>
          REPAIR COST &amp; PARTS CALCULATOR · {activeCar?.year}{" "}
          {activeCar?.make} {activeCar?.model}
        </div>

        <h2 style={{ margin: "4px 0 6px", fontSize: 19 }}>
          DIY vs. Mechanic Repair Cost Estimator
        </h2>

        <p style={{ margin: 0, fontSize: 13, color: "var(--text-muted)" }}>
          Compare parts + labor costs in Indian Rupees (INR), tailored to your{" "}
          <strong>
            {activeCar?.make} {activeCar?.model}
          </strong>{" "}
          ({activeCar?.engine}, {activeCar?.oilCapacityL}L oil capacity).
        </p>

        <div
          className="mono"
          style={{ marginTop: 8, color: "var(--emerald)", fontSize: 11 }}
        >
          CURRENCY: INDIAN RUPEE (₹)
        </div>
      </div>

      <div className="grid-2">

        {/* LEFT: REPAIR SELECTOR */}
        <div
          className="panel"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div className="mono" style={{ fontSize: 11, color: "var(--amber)" }}>
            1. SELECT REPAIR JOB
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {REPAIR_JOBS.map((job) => (
              <button
                key={job.id}
                type="button"
                onClick={() => setSelectedJobId(job.id)}
                className={`step-item ${
                  selectedJobId === job.id ? "selected-job" : ""
                }`}
                style={{
                  justifyContent: "space-between",
                  textAlign: "left",
                  borderColor:
                    selectedJobId === job.id
                      ? "var(--cyan)"
                      : undefined,
                  background:
                    selectedJobId === job.id
                      ? "rgba(56, 189, 248, 0.14)"
                      : undefined,
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>
                    {job.name}
                  </div>

                  <div
                    className="mono"
                    style={{ fontSize: 11, color: "var(--text-muted)" }}
                  >
                    {job.category} · Est. {job.diyTime}
                  </div>
                </div>

                <span
                  className="mono"
                  style={{ color: "var(--amber)", fontSize: 12 }}
                >
                  ~{formatINR(job.partsBase)}+
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* RIGHT: OPTIONS AND COST BREAKDOWN */}
        <div
          className="panel"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >

          {/* SERVICE TYPE */}
          <div>
            <div
              className="mono"
              style={{
                fontSize: 11,
                color: "var(--cyan)",
                marginBottom: 8,
              }}
            >
              2. WHO IS DOING THE REPAIR?
            </div>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {[
                { id: "diy", label: "DIY Self-Repair (₹0 Labor)" },
                {
                  id: "local",
                  label: `Local Mechanic (${formatINR(95)}/hr)`,
                },
                {
                  id: "dealer",
                  label: `Dealership (${formatINR(165)}/hr)`,
                },
              ].map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  className={`nav-btn ${
                    serviceTier === tier.id ? "active" : ""
                  }`}
                  onClick={() => setServiceTier(tier.id)}
                >
                  {tier.label}
                </button>
              ))}
            </div>
          </div>

          {/* PARTS QUALITY */}
          <div>
            <div
              className="mono"
              style={{
                fontSize: 11,
                color: "var(--cyan)",
                marginBottom: 8,
              }}
            >
              3. PARTS &amp; OIL QUALITY GRADE
            </div>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {[
                { id: "standard", label: "Standard Aftermarket" },
                { id: "oem", label: "OEM Factory Spec" },
                {
                  id: "performance",
                  label: "Premium / Full Synthetic+",
                },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  className={`chip-btn ${
                    partsGrade === g.id ? "active" : ""
                  }`}
                  onClick={() => setPartsGrade(g.id)}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          {/* COST RESULT */}
          <div className="fault-card-3d" style={{ marginTop: 4 }}>
            <div className="mono" style={{ fontSize: 11, color: "var(--amber)" }}>
              ESTIMATED TOTAL FOR {activeCar?.year}{" "}
              {activeCar?.make?.toUpperCase()}{" "}
              {activeCar?.model?.toUpperCase()}
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                justifyContent: "space-between",
                margin: "10px 0",
                flexWrap: "wrap",
                gap: 10,
              }}
            >
              <div
                style={{
                  fontSize: 36,
                  fontWeight: 800,
                  color: "var(--cyan)",
                }}
              >
                {formatINR(estimate.total)}
              </div>

              {estimate.savingsVsDealer > 0 && (
                <span
                  className="badge-pill mono"
                  style={{
                    color: "var(--emerald)",
                    borderColor: "var(--emerald)",
                  }}
                >
                  YOU SAVE ~{formatINR(estimate.savingsVsDealer)} VS DEALERSHIP
                </span>
              )}
            </div>

            {/* ITEMIZED BREAKDOWN */}
            <div className="garage-meta-grid mono">
              <div>
                <span className="stat-label">PARTS &amp; FLUIDS</span>
                <div>{formatINR(estimate.partsCost)}</div>
              </div>

              <div>
                <span className="stat-label">
                  LABOR ({selectedJob.laborHours} hrs)
                </span>

                <div>
                  {formatINR(estimate.laborCost)} (
                  {formatINR(estimate.hourlyRate)}/hr)
                </div>
              </div>

              <div>
                <span className="stat-label">DIY TIME</span>
                <div>{selectedJob.diyTime}</div>
              </div>

              <div>
                <span className="stat-label">VEHICLE OIL SPEC</span>
                <div>
                  {activeCar?.oilGrade} ({activeCar?.oilCapacityL}L)
                </div>
              </div>
            </div>

            <p
              style={{
                margin: "12px 0 0",
                fontSize: 13,
                color: "var(--text-muted)",
              }}
            >
              <Calculator
                size={14}
                style={{
                  verticalAlign: "-2px",
                  marginRight: 5,
                }}
              />
              {selectedJob.notes}
            </p>
          </div>

          {/* ACTION BUTTONS */}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn-primary"
              onClick={() =>
                onOpenProblem?.("all", selectedJob.problemId)
              }
            >
              <Wrench size={15} />
              View How-To-Solve Guide
            </button>

            <button
              type="button"
              className="btn-secondary"
              onClick={handleSave}
            >
              <CheckCircle2 size={15} />
              {saved ? "Estimate Saved!" : "Save Estimate to History"}
            </button>

            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setServiceTier("diy");
                setPartsGrade("oem");
              }}
            >
              <IndianRupee size={14} />
              Reset to DIY OEM
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
