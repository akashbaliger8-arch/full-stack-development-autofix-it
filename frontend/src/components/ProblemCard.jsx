import React, { useState } from "react";
import {
  AlertOctagon,
  Box,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  ShieldAlert,
  Wrench,
} from "lucide-react";

export default function ProblemCard({
  problem,
  car,
  defaultExpanded = false,
  onInspect3D,
  onSaveLog,
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [checkedSteps, setCheckedSteps] = useState({});
  const [savedFlag, setSavedFlag] = useState(false);

  const steps = problem.howToSolve || problem.repairSteps || [];
  const completedCount = Object.values(checkedSteps).filter(Boolean).length;
  const progressPct = steps.length ? Math.round((completedCount / steps.length) * 100) : 0;

  const sevColor =
    problem.severity === "CRITICAL"
      ? "var(--rose)"
      : problem.severity === "HIGH"
      ? "var(--amber)"
      : problem.severity === "ADVISORY"
      ? "var(--emerald)"
      : "var(--cyan)";

  const handleMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    setTilt({
      rx: -(py - 0.5) * 7,
      ry: (px - 0.5) * 7,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
    });
  };

  const toggleStep = (idx) => {
    setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleSave = async () => {
    if (!onSaveLog) return;
    await onSaveLog(problem);
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 2500);
  };

  return (
    <div
      className="fault-card-3d"
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 })}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        backgroundImage: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(34, 211, 238, 0.11), transparent 55%)`,
      }}
    >
      {/* Header Row */}
      <div
        className="mono"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 8,
          fontSize: 11,
          marginBottom: 8,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            className="badge-pill"
            style={{ color: sevColor, borderColor: sevColor }}
          >
            {problem.id || problem.code} · {problem.severity}
          </span>
          {problem.dtcCode && problem.dtcCode !== problem.id && (
            <span className="badge-pill" style={{ color: "var(--text-muted)" }}>
              OBD: {problem.dtcCode}
            </span>
          )}
        </div>

        <span style={{ color: "var(--amber)", fontWeight: 700 }}>
          EST. COST: {problem.repairCostRange}
        </span>
      </div>

      {/* Title & Meta */}
      <h3 style={{ margin: "2px 0 6px", fontSize: 17 }}>{problem.title}</h3>

      <div
        className="mono"
        style={{
          display: "flex",
          gap: 14,
          flexWrap: "wrap",
          fontSize: 11,
          color: "var(--text-muted)",
          marginBottom: 10,
        }}
      >
        <span>
          <Wrench size={12} style={{ verticalAlign: "-2px", marginRight: 4 }} />
          {problem.diyDifficulty || "DIY Guide"}
        </span>
        <span>
          <Clock size={12} style={{ verticalAlign: "-2px", marginRight: 4 }} />
          {problem.estimatedTime || "30 - 60 mins"}
        </span>
        {problem.confidence && (
          <span style={{ color: "var(--cyan)" }}>
            MATCH CONFIDENCE: {problem.confidence}%
          </span>
        )}
      </div>

      {/* Safety Alert */}
      {problem.safetyAlert && (
        <div
          className="safety-banner"
          style={{
            borderColor: sevColor,
            background:
              problem.severity === "CRITICAL"
                ? "rgba(251, 113, 133, 0.1)"
                : "rgba(251, 191, 36, 0.08)",
          }}
        >
          <AlertOctagon size={15} color={sevColor} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{problem.safetyAlert}</span>
        </div>
      )}

      {/* Car-Specific Guidance */}
      {(problem.carSpecificNotes || car) && (
        <div className="car-tip-box">
          <strong className="mono" style={{ fontSize: 11, color: "var(--cyan-bright)" }}>
            {car?.year} {car?.make} {car?.model}:
          </strong>{" "}
          <span style={{ fontSize: 12.5 }}>
            {problem.carSpecificNotes ||
              (problem.category === "engine_oil"
                ? `Recommended oil: ${car?.oilGrade} (${car?.oilCapacityL}L fill). Current oil health: ${car?.oilHealthPct}%.`
                : `Configured for ${car?.engine} (${car?.fuelType}).`)}
          </span>
        </div>
      )}

      {/* Quick Symptoms List */}
      {problem.symptoms?.length > 0 && (
        <div style={{ marginTop: 10 }}>
          <div className="mono" style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 4 }}>
            SYMPTOMS TO LOOK FOR
          </div>
          <ul className="compact-list">
            {problem.symptoms.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Expandable Step-by-Step How to Solve It Section */}
      {expanded && (
        <div className="solve-section">
          {problem.causes?.length > 0 && (
            <div style={{ marginBottom: 12 }}>
              <div className="mono" style={{ fontSize: 11, color: "var(--amber)", marginBottom: 4 }}>
                ROOT CAUSES
              </div>
              <ul className="compact-list">
                {problem.causes.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          )}

          {problem.toolsNeeded?.length > 0 && (
            <div style={{ marginBottom: 12 }}>
              <div className="mono" style={{ fontSize: 11, color: "var(--cyan)", marginBottom: 6 }}>
                TOOLS &amp; PARTS NEEDED
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {problem.toolsNeeded.map((tool, i) => (
                  <span key={i} className="tool-chip">
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 6,
            }}
          >
            <div className="mono" style={{ fontSize: 11, color: "var(--emerald)" }}>
              HOW TO SOLVE IT — STEP-BY-STEP ({completedCount}/{steps.length} DONE)
            </div>
            <span className="mono" style={{ fontSize: 11, color: "var(--emerald)" }}>
              {progressPct}%
            </span>
          </div>
          <div className="progress-track" style={{ marginBottom: 10 }}>
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>

          <div className="steps-checklist">
            {steps.map((step, idx) => {
              const done = Boolean(checkedSteps[idx]);
              return (
                <label
                  key={idx}
                  className={`step-item ${done ? "done" : ""}`}
                >
                  <input
                    type="checkbox"
                    checked={done}
                    onChange={() => toggleStep(idx)}
                  />
                  <span>
                    <strong className="mono" style={{ color: "var(--cyan)", marginRight: 6 }}>
                      Step {idx + 1}:
                    </strong>
                    {step}
                  </span>
                </label>
              );
            })}
          </div>

          {problem.preventionTips && (
            <div className="prevention-box">
              <ShieldAlert size={14} color="var(--emerald)" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong className="mono" style={{ fontSize: 11, color: "var(--emerald)" }}>
                  PREVENTION:{" "}
                </strong>
                <span style={{ fontSize: 12 }}>{problem.preventionTips}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Action Footer */}
      <div className="card-actions mono">
        <button
          type="button"
          className="btn-primary btn-sm"
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? (
            <>
              <ChevronUp size={14} /> Hide Solution Steps
            </>
          ) : (
            <>
              <ChevronDown size={14} /> How to Solve ({steps.length} Steps)
            </>
          )}
        </button>

        {onInspect3D && (
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => onInspect3D(problem.subsystem, problem.id)}
          >
            <Box size={14} /> Inspect in 3D
          </button>
        )}

        {onSaveLog && (
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={handleSave}
          >
            <CheckCircle2 size={14} />{" "}
            {savedFlag ? "Saved to History!" : "Log to History"}
          </button>
        )}
      </div>
    </div>
  );
}
