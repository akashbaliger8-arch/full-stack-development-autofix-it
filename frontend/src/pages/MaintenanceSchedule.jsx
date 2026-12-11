import React, { useState } from "react";
import { CalendarCheck, CheckCircle2, Droplets, Gauge, Wrench } from "lucide-react";

const SERVICE_ITEMS = [
  {
    id: "srv-oil",
    title: "Engine Oil & OEM Filter Change",
    intervalKm: 8000,
    category: "engine_oil",
    priority: "CRITICAL",
    tip: "Prevents sludge, VVT solenoid clogging, turbo bearing wear, and overheating.",
  },
  {
    id: "srv-tires",
    title: "Tire Rotation, Balancing & PSI Check",
    intervalKm: 10000,
    category: "suspension_tires",
    priority: "MODERATE",
    tip: "Ensures even tread wear and prevents steering pull.",
  },
  {
    id: "srv-air",
    title: "Engine Air Filter & Cabin Filter",
    intervalKm: 15000,
    category: "engine_ignition",
    priority: "MODERATE",
    tip: "Restores MAF airflow accuracy and keeps A/C cabin air fresh.",
  },
  {
    id: "srv-brakes",
    title: "Brake Fluid Flush & Pad Measurement",
    intervalKm: 30000,
    category: "brakes",
    priority: "HIGH",
    tip: "Brake fluid absorbs moisture over time, causing spongy pedals and internal rust.",
  },
  {
    id: "srv-coolant",
    title: "Engine Coolant Flush & Hose Inspection",
    intervalKm: 50000,
    category: "cooling",
    priority: "HIGH",
    tip: "Prevents radiator corrosion, water pump failure, and head gasket leaks.",
  },
  {
    id: "srv-plugs",
    title: "Spark Plugs & Transmission Fluid Service",
    intervalKm: 60000,
    category: "transmission",
    priority: "HIGH",
    tip: "Stops ignition misfires and prevents automatic/CVT gear slipping.",
  },
];

export default function MaintenanceSchedule({
  activeCar,
  onLogOilChange,
  onOpenProblem,
}) {
  const [previewAddKm, setPreviewAddKm] = useState(0);
  const [completedAtKm, setCompletedAtKm] = useState({});

  const baseKm = Number(activeCar?.mileageKm) || 0;
  const simulatedKm = baseKm + previewAddKm;

  const getLastDoneKm = (srv) => {
    const key = `${activeCar?.carId}:${srv.id}`;
    if (completedAtKm[key] !== undefined) return completedAtKm[key];
    if (srv.id === "srv-oil") return Number(activeCar?.lastOilChangeKm) || 0;
    const interval = srv.intervalKm;
    return Math.floor(baseKm / interval) * interval;
  };

  const handleMarkDone = async (srv) => {
    if (srv.id === "srv-oil") {
      await onLogOilChange?.(activeCar?.carId);
    }
    const key = `${activeCar?.carId}:${srv.id}`;
    setCompletedAtKm((prev) => ({ ...prev, [key]: baseKm }));
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className="panel">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 14,
            alignItems: "center",
          }}
        >
          <div>
            <div className="mono" style={{ fontSize: 11, color: "var(--cyan)" }}>
              PREVENTIVE MAINTENANCE ROADMAP · {activeCar?.year} {activeCar?.make}{" "}
              {activeCar?.model}
            </div>
            <h2 style={{ margin: "4px 0 4px", fontSize: 19 }}>
              Oil Change &amp; Mileage Service Schedule
            </h2>
            <p style={{ margin: 0, fontSize: 13, color: "var(--text-muted)" }}>
              Current Odometer: <strong>{baseKm.toLocaleString()} km</strong> · Oil Spec:{" "}
              <strong>{activeCar?.oilGrade}</strong> ({activeCar?.oilCapacityL}L).
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span className="mono" style={{ fontSize: 11, color: "var(--amber)" }}>
              <Gauge size={13} style={{ verticalAlign: "-2px", marginRight: 4 }} />
              SIMULATE FUTURE KM:
            </span>
            {[0, 2500, 5000, 10000, 25000].map((km) => (
              <button
                key={km}
                type="button"
                className={`chip-btn ${previewAddKm === km ? "active" : ""}`}
                onClick={() => setPreviewAddKm(km)}
              >
                {km === 0 ? "Now" : `+${km.toLocaleString()} km`}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="cards-grid">
        {SERVICE_ITEMS.map((srv) => {
          const interval =
            srv.id === "srv-oil"
              ? Number(activeCar?.oilChangeIntervalKm) || srv.intervalKm
              : srv.intervalKm;
          const lastDone = getLastDoneKm(srv);
          const driven = Math.max(0, simulatedKm - lastDone);
          const remaining = interval - driven;
          const pctUsed = Math.min(100, Math.round((driven / interval) * 100));
          const isOverdue = remaining <= 0;
          const isDueSoon = !isOverdue && remaining <= interval * 0.2;

          const statusColor = isOverdue
            ? "var(--rose)"
            : isDueSoon
            ? "var(--amber)"
            : "var(--emerald)";

          return (
            <div key={srv.id} className="fault-card-3d">
              <div
                className="mono"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 11,
                  marginBottom: 8,
                }}
              >
                <span style={{ color: statusColor, fontWeight: 700 }}>
                  {isOverdue ? "OVERDUE NOW" : isDueSoon ? "DUE SOON" : "ON SCHEDULE"}
                </span>
                <span style={{ color: "var(--text-muted)" }}>
                  EVERY {interval.toLocaleString()} KM
                </span>
              </div>

              <h3 style={{ margin: "0 0 6px", fontSize: 16.5 }}>
                {srv.id === "srv-oil" && (
                  <Droplets
                    size={15}
                    color="var(--amber)"
                    style={{ verticalAlign: "-2px", marginRight: 6 }}
                  />
                )}
                {srv.title}
              </h3>

              <p style={{ margin: "0 0 12px", fontSize: 12.5, color: "var(--text-muted)" }}>
                {srv.tip}
              </p>

              <div
                className="mono"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 11,
                  marginBottom: 4,
                }}
              >
                <span>
                  {driven.toLocaleString()} / {interval.toLocaleString()} km
                </span>
                <span style={{ color: statusColor }}>
                  {remaining > 0
                    ? `${remaining.toLocaleString()} km left`
                    : `${Math.abs(remaining).toLocaleString()} km overdue`}
                </span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${pctUsed}%`, background: statusColor }}
                />
              </div>

              <div className="card-actions mono" style={{ marginTop: 12 }}>
                <button
                  type="button"
                  className="btn-primary btn-sm"
                  onClick={() => handleMarkDone(srv)}
                >
                  <CheckCircle2 size={14} /> Mark Done Today
                </button>
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => onOpenProblem?.(srv.category)}
                >
                  <Wrench size={14} /> Related Fixes
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
