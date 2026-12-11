import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  ClipboardCheck,
  ShieldCheck,
  Wrench,
} from "lucide-react";

const INSPECTION_STEPS = [
  {
    stepTitle: "Step 1: Engine Oil & Under-Hood Check",
    checks: [
      {
        id: "chk-oil-level",
        label: "Dipstick oil level is cleanly between MIN and MAX",
        failProblemId: "OIL-01",
        subsystem: "engine_oil",
      },
      {
        id: "chk-oil-color",
        label: "Oil looks clean amber/brown (not milky milkshake or black tar sludge)",
        failProblemId: "OIL-04",
        subsystem: "engine_oil",
      },
      {
        id: "chk-oil-leaks",
        label: "No fresh oil puddles under parked car or burnt-oil smell",
        failProblemId: "OIL-03",
        subsystem: "engine_oil",
      },
    ],
  },
  {
    stepTitle: "Step 2: Cooling, Battery & Electrical",
    checks: [
      {
        id: "chk-coolant",
        label: "Coolant reservoir full & temp gauge stays steady near midpoint",
        failProblemId: "COOL-01",
        subsystem: "cooling",
      },
      {
        id: "chk-battery",
        label: "Engine cranks strongly & battery terminals have zero corrosion",
        failProblemId: "ELEC-01",
        subsystem: "battery_electrical",
      },
    ],
  },
  {
    stepTitle: "Step 3: Brakes, Tires & Exhaust",
    checks: [
      {
        id: "chk-brakes",
        label: "Brakes stop smoothly with zero squealing, grinding, or steering shake",
        failProblemId: "BRK-01",
        subsystem: "brakes",
      },
      {
        id: "chk-tires",
        label: "Car drives straight without pulling & tire pressures are balanced",
        failProblemId: "SUS-01",
        subsystem: "suspension_tires",
      },
      {
        id: "chk-smoke",
        label: "Exhaust is clean (no blue oil smoke or sulfur rotten-egg smell)",
        failProblemId: "OIL-06",
        subsystem: "exhaust",
      },
    ],
  },
];

export default function VehicleInspector({
  activeCar,
  problems = [],
  onOpenProblem,
  onInspect3D,
  onSaveInspection,
}) {
  const [wizardStep, setWizardStep] = useState(0);
  const [results, setResults] = useState({}); // id -> "pass" | "fail"
  const [saved, setSaved] = useState(false);

  const allChecks = INSPECTION_STEPS.flatMap((s) => s.checks);

  const summary = useMemo(() => {
    const failed = allChecks.filter((c) => results[c.id] === "fail");
    const passed = allChecks.filter((c) => results[c.id] === "pass");
    const score = Math.max(
      15,
      Math.round(((allChecks.length - failed.length) / allChecks.length) * 100)
    );
    return { failed, passed, score };
  }, [results]);

  const setCheck = (id, status) => {
    setResults((prev) => ({ ...prev, [id]: status }));
  };

  const handleSaveReport = async () => {
    if (!onSaveInspection) return;
    const failedIds = summary.failed.map((f) => f.failProblemId);
    await onSaveInspection({
      problemIds: failedIds.length ? failedIds : ["OIL-01"],
      customQuery: `360° Car Inspection Score: ${summary.score}% (${summary.failed.length} issues flagged)`,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const currentStep = INSPECTION_STEPS[wizardStep];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className="panel">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
            alignItems: "center",
          }}
        >
          <div>
            <div className="mono" style={{ fontSize: 11, color: "var(--cyan)" }}>
              360° GUIDED CAR HEALTH CHECKUP · {activeCar?.year} {activeCar?.make}{" "}
              {activeCar?.model}
            </div>
            <h2 style={{ margin: "4px 0 4px", fontSize: 19 }}>
              Interactive Vehicle Pre-Check &amp; Mechanic Report
            </h2>
            <p style={{ margin: 0, fontSize: 13, color: "var(--text-muted)" }}>
              Walk through 3 quick physical checks to score your car's health and surface
              exact repair instructions for anything marked "Needs Fix".
            </p>
          </div>

          <div className="oil-spec-badge mono">
            <ClipboardCheck size={20} color="var(--emerald)" />
            <div>
              <div style={{ fontSize: 10, color: "var(--text-muted)" }}>HEALTH SCORE</div>
              <div
                style={{
                  fontSize: 18,
                  fontWeight: 800,
                  color:
                    summary.score >= 85
                      ? "var(--emerald)"
                      : summary.score >= 60
                      ? "var(--amber)"
                      : "var(--rose)",
                }}
              >
                {summary.score}%
              </div>
            </div>
          </div>
        </div>

        {/* Stepper Pills */}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
          {INSPECTION_STEPS.map((s, idx) => (
            <button
              key={s.stepTitle}
              type="button"
              onClick={() => setWizardStep(idx)}
              className={`nav-btn ${wizardStep === idx ? "active" : ""}`}
            >
              {s.stepTitle}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setWizardStep(3)}
            className={`nav-btn ${wizardStep === 3 ? "active" : ""}`}
          >
            Step 4: Final Report ({summary.failed.length} Alerts)
          </button>
        </div>
      </div>

      {/* Step Content */}
      {wizardStep < 3 ? (
        <div className="panel" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <h3 style={{ margin: 0, fontSize: 17 }}>{currentStep.stepTitle}</h3>

          {currentStep.checks.map((chk) => {
            const state = results[chk.id];
            return (
              <div key={chk.id} className="fault-card-3d" style={{ padding: 14 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 12,
                  }}
                >
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{chk.label}</div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      type="button"
                      className={`chip-btn ${state === "pass" ? "active" : ""}`}
                      onClick={() => setCheck(chk.id, "pass")}
                    >
                      <CheckCircle2 size={13} /> Pass / OK
                    </button>
                    <button
                      type="button"
                      className={`chip-btn ${state === "fail" ? "active-warn" : ""}`}
                      onClick={() => setCheck(chk.id, "fail")}
                    >
                      <AlertTriangle size={13} /> Needs Fix
                    </button>
                    <button
                      type="button"
                      className="chip-btn"
                      onClick={() => onInspect3D?.(chk.subsystem, chk.failProblemId)}
                    >
                      <Box size={13} /> 3D View
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 6,
            }}
          >
            <button
              type="button"
              className="btn-secondary"
              disabled={wizardStep === 0}
              onClick={() => setWizardStep((w) => Math.max(0, w - 1))}
            >
              ← Previous Check
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={() => setWizardStep((w) => Math.min(3, w + 1))}
            >
              {wizardStep === 2 ? "View Final Health Report →" : "Next Check →"}
            </button>
          </div>
        </div>
      ) : (
        <div className="panel" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 10,
            }}
          >
            <div>
              <h3 style={{ margin: 0, fontSize: 18 }}>
                Inspection Summary for {activeCar?.year} {activeCar?.make} {activeCar?.model}
              </h3>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: "var(--text-muted)" }}>
                Passed {summary.passed.length} checks · Flagged {summary.failed.length} issue(s)
              </p>
            </div>
            <button type="button" className="btn-primary" onClick={handleSaveReport}>
              <ShieldCheck size={15} />{" "}
              {saved ? "Report Saved to History!" : "Save Inspection Report"}
            </button>
          </div>

          {summary.failed.length === 0 ? (
            <div className="prevention-box">
              <ShieldCheck size={18} color="var(--emerald)" />
              <div>
                <strong>All Checked Systems Look Healthy!</strong> Keep tracking your
                next oil change interval for <strong>{activeCar?.oilGrade}</strong>.
              </div>
            </div>
          ) : (
            <div className="cards-grid">
              {summary.failed.map((f) => {
                const matched = problems.find((p) => p.id === f.failProblemId);
                return (
                  <div key={f.id} className="fault-card-3d">
                    <div className="mono" style={{ fontSize: 11, color: "var(--amber)" }}>
                      FLAGGED CHECK · {f.failProblemId}
                    </div>
                    <h4 style={{ margin: "4px 0 6px", fontSize: 15 }}>
                      {matched?.title || f.label}
                    </h4>
                    <p style={{ margin: "0 0 10px", fontSize: 12.5, color: "var(--text-muted)" }}>
                      {matched?.safetyAlert}
                    </p>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        type="button"
                        className="btn-primary btn-sm"
                        onClick={() => onOpenProblem?.(f.subsystem, f.failProblemId)}
                      >
                        <Wrench size={13} /> How to Solve It
                      </button>
                      <button
                        type="button"
                        className="btn-secondary btn-sm"
                        onClick={() => onInspect3D?.(f.subsystem, f.failProblemId)}
                      >
                        <Box size={13} /> 3D View
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
