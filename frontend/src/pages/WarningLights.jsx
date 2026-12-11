import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  BatteryCharging,
  Box,
  Disc,
  Droplets,
  Gauge,
  Search,
  Thermometer,
  Wrench,
} from "lucide-react";
import { fetchDtcCodes } from "../services/api";

const ICON_MAP = {
  "wl-oil": Droplets,
  "wl-temp": Thermometer,
  "wl-battery": BatteryCharging,
  "wl-cel": AlertTriangle,
  "wl-brake": Disc,
  "wl-tpms": Gauge,
};

export default function WarningLights({
  warningLights = [],
  activeCar,
  onOpenProblem,
  onInspect3D,
}) {
  const [dtcList, setDtcList] = useState([]);
  const [selectedLight, setSelectedLight] = useState(warningLights[0] || null);
  const [dtcSearch, setDtcSearch] = useState("");
  const [expandedCode, setExpandedCode] = useState("P0524");

  useEffect(() => {
    fetchDtcCodes().then(setDtcList).catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedLight && warningLights.length > 0) {
      setSelectedLight(warningLights[0]);
    }
  }, [warningLights, selectedLight]);

  const filteredDtc = dtcList.filter((d) => {
    if (!dtcSearch.trim()) return true;
    const q = dtcSearch.trim().toLowerCase();
    return (
      d.code.toLowerCase().includes(q) ||
      d.title.toLowerCase().includes(q) ||
      d.summary.toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* Interactive Dashboard Warning Lights Panel */}
      <div className="panel">
        <div className="mono" style={{ fontSize: 11, color: "var(--cyan)" }}>
          DASHBOARD SYMBOL DECODER · {activeCar?.year} {activeCar?.make} {activeCar?.model}
        </div>
        <h2 style={{ margin: "4px 0 6px", fontSize: 19 }}>
          Car Dashboard Warning Lights — What They Mean &amp; How to Fix
        </h2>
        <p style={{ margin: "0 0 14px", fontSize: 13, color: "var(--text-muted)" }}>
          Click any glowing dashboard symbol below to see whether it is safe to drive and
          jump directly to the step-by-step repair instructions.
        </p>

        <div className="warning-lights-grid">
          {warningLights.map((wl) => {
            const Icon = ICON_MAP[wl.id] || AlertTriangle;
            const isRed = wl.color === "red";
            const isActive = selectedLight?.id === wl.id;
            return (
              <button
                key={wl.id}
                type="button"
                onClick={() => setSelectedLight(wl)}
                className={`warning-light-tile ${isActive ? "active" : ""} ${
                  isRed ? "red" : "amber"
                }`}
              >
                <div className={`wl-icon-circle ${isRed ? "red" : "amber"}`}>
                  <Icon size={24} />
                </div>
                <div style={{ fontWeight: 700, fontSize: 13.5, textAlign: "left" }}>
                  {wl.name}
                </div>
                <div
                  className="mono"
                  style={{
                    fontSize: 10,
                    color: isRed ? "var(--rose)" : "var(--amber)",
                    textAlign: "left",
                  }}
                >
                  {wl.urgency}
                </div>
              </button>
            );
          })}
        </div>

        {selectedLight && (
          <div className="selected-light-detail">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 10,
                alignItems: "center",
              }}
            >
              <div>
                <div
                  className="mono"
                  style={{
                    fontSize: 11,
                    color: selectedLight.color === "red" ? "var(--rose)" : "var(--amber)",
                  }}
                >
                  URGENCY: {selectedLight.urgency}
                </div>
                <h3 style={{ margin: "3px 0", fontSize: 17 }}>{selectedLight.name}</h3>
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="btn-primary btn-sm"
                  onClick={() =>
                    onOpenProblem?.(selectedLight.subsystem, selectedLight.relatedProblemId)
                  }
                >
                  <Wrench size={14} /> Open Full Solution Steps
                </button>
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() =>
                    onInspect3D?.(selectedLight.subsystem, selectedLight.relatedProblemId)
                  }
                >
                  <Box size={14} /> View in 3D Car
                </button>
              </div>
            </div>

            <p style={{ margin: "10px 0 6px", fontSize: 13.5 }}>
              <strong>What it means:</strong> {selectedLight.meaning}
            </p>
            <p style={{ margin: 0, fontSize: 13.5, color: "var(--cyan-bright)" }}>
              <strong>What to do right now:</strong> {selectedLight.immediateAction}
            </p>
          </div>
        )}
      </div>

      {/* OBD-II Fault Code Lookup */}
      <div className="panel">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
            alignItems: "center",
            marginBottom: 12,
          }}
        >
          <div>
            <div className="mono" style={{ fontSize: 11, color: "var(--cyan)" }}>
              OBD-II DIAGNOSTIC TROUBLE CODES (DTC)
            </div>
            <h2 style={{ margin: "2px 0 0", fontSize: 18 }}>
              Check Engine &amp; Oil Pressure Code Decoder
            </h2>
          </div>

          <div className="search-box-wrap" style={{ minWidth: 260 }}>
            <Search size={15} color="var(--text-muted)" />
            <input
              className="search-input"
              placeholder="Search code (P0524, P0011, P0171, oil, misfire)..."
              value={dtcSearch}
              onChange={(e) => setDtcSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="cards-grid">
          {filteredDtc.map((d) => {
            const isExpanded = expandedCode === d.code;
            const sevColor =
              d.severity === "CRITICAL"
                ? "var(--rose)"
                : d.severity === "HIGH"
                ? "var(--amber)"
                : "var(--cyan)";
            return (
              <div key={d.code} className="fault-card-3d">
                <div
                  className="mono"
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 11,
                    marginBottom: 6,
                  }}
                >
                  <span style={{ color: sevColor, fontWeight: 700 }}>
                    {d.code} · {d.severity}
                  </span>
                  <span style={{ color: "var(--amber)" }}>EST: {d.repairCostRange}</span>
                </div>

                <h3 style={{ margin: "0 0 6px", fontSize: 16 }}>{d.title}</h3>
                <p style={{ margin: "0 0 10px", fontSize: 13, color: "var(--text-muted)" }}>
                  {d.summary}
                </p>

                {isExpanded && d.repairSteps?.length > 0 && (
                  <ol className="compact-ol">
                    {d.repairSteps.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ol>
                )}

                <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                  <button
                    type="button"
                    className="btn-secondary btn-sm"
                    onClick={() => setExpandedCode(isExpanded ? "" : d.code)}
                  >
                    {isExpanded ? "Hide Repair Steps" : "Show Repair Steps"}
                  </button>
                  <button
                    type="button"
                    className="btn-secondary btn-sm"
                    onClick={() => onInspect3D?.(d.subsystem, "")}
                  >
                    <Box size={13} /> 3D View
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
