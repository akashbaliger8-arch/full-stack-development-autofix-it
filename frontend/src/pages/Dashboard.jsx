import React, { useState } from "react";
import {
  Activity,
  AlertTriangle,
  BatteryCharging,
  Car,
  Droplets,
  Plus,
  Search,
  Sparkles,
  Thermometer,
  Wrench,
} from "lucide-react";
import Car3DViewer from "../components/Car3DViewer";
import ProblemCard from "../components/ProblemCard";

export default function Dashboard({
  activeCar,
  theme,
  problems,
  symptomTags,
  matchedProblems,
  selectedSymptoms,
  setSelectedSymptoms,
  customQuery,
  setCustomQuery,
  activeSubsystem,
  onSelectSubsystem,
  activeProblemId,
  setActiveProblemId,
  onDiagnose,
  diagnosing,
  onLogOilChange,
  onSaveProblemLog,
  onOpenAddCar,
  onNavigate,
}) {
  const [symptomFilter, setSymptomFilter] = useState("all");

  const toggleSymptom = (id) => {
    setSelectedSymptoms((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleInspect3D = (subsystem, problemId) => {
    onSelectSubsystem(subsystem);
    setActiveProblemId(problemId);
  };

  const kmSinceOil = Math.max(
    0,
    (Number(activeCar?.mileageKm) || 0) - (Number(activeCar?.lastOilChangeKm) || 0)
  );
  const kmUntilNextOil = Math.max(
    0,
    (Number(activeCar?.oilChangeIntervalKm) || 8000) - kmSinceOil
  );

  const visibleTags =
    symptomFilter === "engine_oil"
      ? symptomTags.filter((t) => t.category === "engine_oil")
      : symptomTags;

  // Show matched problems, or highlight subsystem + engine oil problems by default
  const displayProblems =
    matchedProblems.length > 0
      ? matchedProblems
      : problems.filter(
          (p) => p.subsystem === activeSubsystem || p.category === "engine_oil"
        ).slice(0, 6);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* Active Car Name & Car Model Telemetry Strip */}
      <div className="car-banner-panel">
        <div className="car-banner-title">
          <div
            className="car-swatch-dot"
            style={{ background: activeCar?.color || "var(--cyan)" }}
          />
          <div>
            <div className="mono" style={{ fontSize: 11, color: "var(--cyan)" }}>
              ACTIVE VEHICLE · {activeCar?.vin}
            </div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>
              {activeCar?.year} {activeCar?.make} {activeCar?.model}
              {activeCar?.nickname ? (
                <span style={{ color: "var(--text-muted)", fontWeight: 400, fontSize: 14 }}>
                  {" "}
                  — {activeCar.nickname}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="car-stats-row mono">
          <div className="stat-pill">
            <Droplets
              size={15}
              color={(activeCar?.oilHealthPct ?? 75) <= 35 ? "var(--rose)" : "var(--amber)"}
            />
            <div>
              <div className="stat-label">ENGINE OIL LIFE</div>
              <div
                style={{
                  color: (activeCar?.oilHealthPct ?? 75) <= 35 ? "var(--rose)" : "var(--emerald)",
                  fontWeight: 700,
                }}
              >
                {activeCar?.oilHealthPct ?? 75}% ({kmUntilNextOil.toLocaleString()} km left)
              </div>
            </div>
          </div>

          <div className="stat-pill">
            <Wrench size={15} color="var(--cyan)" />
            <div>
              <div className="stat-label">OIL SPEC</div>
              <div>
                {activeCar?.oilGrade} ({activeCar?.oilCapacityL}L)
              </div>
            </div>
          </div>

          <div className="stat-pill">
            <Thermometer size={15} color="var(--amber)" />
            <div>
              <div className="stat-label">COOLANT / BRAKES</div>
              <div>
                {activeCar?.coolantTemp ?? 90}°C · Pads {activeCar?.brakePadPct ?? 75}%
              </div>
            </div>
          </div>

          <div className="stat-pill">
            <BatteryCharging size={15} color="var(--emerald)" />
            <div>
              <div className="stat-label">BATTERY / MILEAGE</div>
              <div>
                {activeCar?.batteryVoltage ?? 12.6}V ·{" "}
                {(activeCar?.mileageKm || 0).toLocaleString()} km
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => onLogOilChange(activeCar?.carId)}
          >
            <Droplets size={14} /> Log Oil Change
          </button>
          <button type="button" className="btn-secondary btn-sm" onClick={onOpenAddCar}>
            <Plus size={14} /> Change / Add Car
          </button>
        </div>
      </div>

      {/* Main Split: Symptom Troubleshooter + Interactive 3D Car & Engine Viewer */}
      <div className="grid-2">
        <div className="panel" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <div className="mono" style={{ fontSize: 11, color: "var(--cyan)" }}>
              SMART CAR PROBLEM FINDER
            </div>
            <h2 style={{ margin: "2px 0 4px", fontSize: 18 }}>
              What Problem Are You Facing?
            </h2>
            <p style={{ margin: 0, fontSize: 12.5, color: "var(--text-muted)" }}>
              Select symptoms (like low oil, oil leak, milky cap, overheating, or noise) to
              animate the 3D car part and get step-by-step solutions.
            </p>
          </div>

          {/* Search input */}
          <div className="search-box-wrap">
            <Search size={15} color="var(--text-muted)" />
            <input
              type="text"
              className="search-input"
              placeholder="Describe issue (e.g. milky oil, oil light, brake squeal)..."
              value={customQuery}
              onChange={(e) => setCustomQuery(e.target.value)}
            />
          </div>

          {/* Quick filter */}
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              className={`chip-btn ${symptomFilter === "all" ? "active" : ""}`}
              onClick={() => setSymptomFilter("all")}
            >
              All Car Symptoms
            </button>
            <button
              type="button"
              className={`chip-btn ${symptomFilter === "engine_oil" ? "active" : ""}`}
              onClick={() => setSymptomFilter("engine_oil")}
            >
              <Droplets size={13} /> Engine Oil Issues Only
            </button>
          </div>

          {/* Clickable symptom tags */}
          <div className="symptom-chip-grid">
            {visibleTags.map((tag) => {
              const selected = selectedSymptoms.includes(tag.id);
              const isOil = tag.category === "engine_oil";
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => toggleSymptom(tag.id)}
                  className={`symptom-chip ${selected ? "selected" : ""} ${
                    isOil ? "oil-tag" : ""
                  }`}
                >
                  {isOil ? <Droplets size={12} /> : <Activity size={12} />}
                  {tag.label}
                </button>
              );
            })}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: "auto" }}>
            <button
              type="button"
              className="btn-primary"
              style={{ width: "100%", justifyContent: "center" }}
              disabled={diagnosing}
              onClick={() => onDiagnose()}
            >
              <Sparkles size={15} />
              {diagnosing
                ? "Diagnosing & Loading Solutions..."
                : `Diagnose ${activeCar?.make || "Car"} & Show How to Solve`}
            </button>

            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                className="btn-secondary"
                style={{ flex: 1, justifyContent: "center" }}
                onClick={() => {
                  onSelectSubsystem("engine_oil");
                  setActiveProblemId("OIL-02");
                  onNavigate("problems", "engine_oil");
                }}
              >
                <AlertTriangle size={14} /> Engine Oil Solutions (7)
              </button>
              <button
                type="button"
                className="btn-secondary"
                style={{ flex: 1, justifyContent: "center" }}
                onClick={() => {
                  setSelectedSymptoms([]);
                  setCustomQuery("");
                }}
              >
                Clear Symptoms
              </button>
            </div>
          </div>
        </div>

        {/* Real Interactive 3D Car & Engine Bay */}
        <Car3DViewer
          car={activeCar}
          theme={theme}
          activeSubsystem={activeSubsystem}
          onSelectSubsystem={(sub) => {
            onSelectSubsystem(sub);
            setActiveProblemId("");
          }}
          activeProblemId={activeProblemId}
        />
      </div>

      {/* Matched Problems & Step-by-Step How to Solve Them */}
      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 10,
            marginBottom: 12,
          }}
        >
          <div>
            <div className="mono" style={{ fontSize: 11, color: "var(--cyan)" }}>
              STEP-BY-STEP SOLUTIONS FOR {activeCar?.year} {activeCar?.make?.toUpperCase()}{" "}
              {activeCar?.model?.toUpperCase()}
            </div>
            <h2 style={{ margin: "2px 0 0", fontSize: 18 }}>
              {matchedProblems.length > 0
                ? `Diagnosed Problems & How to Solve Them (${displayProblems.length})`
                : `Recommended Checks & Engine Oil Guides (${displayProblems.length})`}
            </h2>
          </div>

          <button
            type="button"
            className="btn-secondary"
            onClick={() => onNavigate("problems")}
          >
            <Car size={14} /> Browse All {problems.length} Problem Guides →
          </button>
        </div>

        <div className="cards-grid">
          {displayProblems.map((prob, idx) => (
            <ProblemCard
              key={prob.id}
              problem={prob}
              car={activeCar}
              defaultExpanded={idx === 0}
              onInspect3D={handleInspect3D}
              onSaveLog={onSaveProblemLog}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
