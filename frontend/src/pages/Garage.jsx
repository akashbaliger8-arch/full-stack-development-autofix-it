import React, { useState } from "react";
import {
  BatteryCharging,
  Car,
  CheckCircle2,
  Disc,
  Droplets,
  Plus,
  Trash2,
  Wrench,
} from "lucide-react";

const OIL_GUIDE = [
  {
    grade: "0W-20 Full Synthetic",
    use: "Modern Toyota, Honda, Mazda, Subaru & Hybrid engines",
    interval: "7,500 - 10,000 km",
    note: "Best cold-start pumpability and fuel economy; never thicken unless factory-approved.",
  },
  {
    grade: "5W-30 Full Synthetic",
    use: "Turbocharged petrol, Ford, Hyundai/Kia & many SUVs",
    interval: "7,500 - 9,000 km",
    note: "Strong high-temperature film strength against turbo heat shear.",
  },
  {
    grade: "5W-40 Euro Synthetic (ACEA C3 / A3/B4)",
    use: "BMW, VW/Audi, Mercedes & performance turbo engines",
    interval: "8,000 - 10,000 km",
    note: "Look for exact OEM approval code (BMW LL, VW 502/504, MB 229.5).",
  },
  {
    grade: "5W-30 ACEA C3 / Low-SAPS Diesel",
    use: "Modern Diesel engines equipped with DPF (Diesel Particulate Filter)",
    interval: "8,000 - 10,000 km",
    note: "Low-ash formula prevents clogging expensive DPF exhaust filters.",
  },
];

export default function Garage({
  cars,
  activeCarId,
  onSelectCar,
  onOpenAddCar,
  onUpdateCar,
  onLogOilChange,
  onDeleteCar,
  onNavigate,
}) {
  const [mileageDrafts, setMileageDrafts] = useState({});

  const handleMileageSave = async (car) => {
    const val = mileageDrafts[car.carId];
    if (val === undefined || val === "") return;
    await onUpdateCar(car.carId, { mileageKm: Number(val) });
  };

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
              VEHICLE GARAGE &amp; MAINTENANCE TRACKER
            </div>
            <h2 style={{ margin: "2px 0 4px", fontSize: 19 }}>
              My Cars (Car Name, Car Model &amp; Oil Health)
            </h2>
            <p style={{ margin: 0, fontSize: 13, color: "var(--text-muted)" }}>
              Add your Car Name and Car Model, track mileage &amp; engine oil intervals, and
              launch 3D inspections for any car.
            </p>
          </div>

          <button type="button" className="btn-primary" onClick={onOpenAddCar}>
            <Plus size={15} /> Add New Car Name &amp; Model
          </button>
        </div>
      </div>

      <div className="cards-grid">
        {cars.map((car) => {
          const isActive = car.carId === activeCarId;
          const drivenSinceOil = Math.max(
            0,
            (car.mileageKm || 0) - (car.lastOilChangeKm || 0)
          );
          const oilDue = drivenSinceOil >= (car.oilChangeIntervalKm || 8000) * 0.85;
          const oilColor =
            car.oilHealthPct <= 30
              ? "var(--rose)"
              : car.oilHealthPct <= 55
              ? "var(--amber)"
              : "var(--emerald)";

          return (
            <div
              key={car.carId}
              className="fault-card-3d"
              style={{
                borderColor: isActive ? "var(--cyan-bright)" : undefined,
                boxShadow: isActive ? "0 0 24px rgba(34, 211, 238, 0.18)" : undefined,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: 10,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div
                    className="car-swatch-dot"
                    style={{ background: car.color || "var(--cyan)", width: 16, height: 16 }}
                  />
                  <div>
                    <div className="mono" style={{ fontSize: 11, color: "var(--cyan)" }}>
                      {car.year} · {car.fuelType}
                    </div>
                    <h3 style={{ margin: 0, fontSize: 17 }}>
                      {car.make} {car.model}
                    </h3>
                    <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                      {car.engine}
                      {car.nickname ? ` · "${car.nickname}"` : ""}
                    </div>
                  </div>
                </div>

                {isActive && (
                  <span className="badge-pill mono" style={{ color: "var(--emerald)", borderColor: "var(--emerald)" }}>
                    ACTIVE IN 3D
                  </span>
                )}
              </div>

              {/* Oil Health Progress Bar */}
              <div style={{ marginTop: 14 }}>
                <div
                  className="mono"
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 11,
                    marginBottom: 4,
                  }}
                >
                  <span style={{ color: oilColor }}>
                    <Droplets size={12} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                    ENGINE OIL HEALTH: {car.oilHealthPct}%
                  </span>
                  <span style={{ color: "var(--text-muted)" }}>
                    {drivenSinceOil.toLocaleString()} /{" "}
                    {(car.oilChangeIntervalKm || 8000).toLocaleString()} km
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${car.oilHealthPct}%`, background: oilColor }}
                  />
                </div>
                {oilDue && (
                  <div className="mono" style={{ fontSize: 11, color: "var(--rose)", marginTop: 4 }}>
                    ● OIL CHANGE DUE SOON — Check Problem Solver (OIL-05)
                  </div>
                )}
              </div>

              {/* Specs */}
              <div className="garage-meta-grid mono">
                <div>
                  <span className="stat-label">OIL GRADE</span>
                  <div>{car.oilGrade}</div>
                </div>
                <div>
                  <span className="stat-label">FILL CAPACITY</span>
                  <div>{car.oilCapacityL} Liters</div>
                </div>
                <div>
                  <span className="stat-label">
                    <BatteryCharging size={11} /> BATTERY
                  </span>
                  <div>{car.batteryVoltage ?? 12.6}V</div>
                </div>
                <div>
                  <span className="stat-label">
                    <Disc size={11} /> BRAKE PADS
                  </span>
                  <div>{car.brakePadPct ?? 75}%</div>
                </div>
              </div>

              {/* Update Mileage */}
              <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                <input
                  type="number"
                  className="input-dark mono"
                  style={{ marginBottom: 0, flex: 1 }}
                  placeholder={`Mileage (${(car.mileageKm || 0).toLocaleString()} km)`}
                  value={mileageDrafts[car.carId] ?? car.mileageKm}
                  onChange={(e) =>
                    setMileageDrafts((d) => ({ ...d, [car.carId]: e.target.value }))
                  }
                />
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => handleMileageSave(car)}
                >
                  Update km
                </button>
              </div>

              {/* Actions */}
              <div className="card-actions mono" style={{ marginTop: 12 }}>
                <button
                  type="button"
                  className="btn-primary btn-sm"
                  onClick={() => {
                    onSelectCar(car.carId);
                    onNavigate("dashboard");
                  }}
                >
                  <Car size={14} /> Inspect in 3D
                </button>

                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => onLogOilChange(car.carId)}
                >
                  <CheckCircle2 size={14} /> Log Oil Change
                </button>

                {cars.length > 1 && (
                  <button
                    type="button"
                    className="btn-secondary btn-sm"
                    style={{ color: "var(--rose)", borderColor: "rgba(251,113,133,0.35)" }}
                    onClick={() => onDeleteCar(car.carId)}
                    title="Remove vehicle"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Engine Oil Viscosity Quick Reference */}
      <div className="panel">
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
          <Wrench size={16} color="var(--amber)" />
          <h3 style={{ margin: 0, fontSize: 16 }}>
            Engine Oil Grade &amp; Change Interval Quick Reference
          </h3>
        </div>
        <div className="cards-grid">
          {OIL_GUIDE.map((item) => (
            <div key={item.grade} className="fault-card-3d" style={{ padding: 14 }}>
              <div className="mono" style={{ fontSize: 13, color: "var(--amber)", fontWeight: 700 }}>
                {item.grade}
              </div>
              <div style={{ fontSize: 12.5, marginTop: 4 }}>
                <strong>Best for:</strong> {item.use}
              </div>
              <div className="mono" style={{ fontSize: 11, color: "var(--cyan)", marginTop: 4 }}>
                Typical Interval: {item.interval}
              </div>
              <p style={{ margin: "6px 0 0", fontSize: 12, color: "var(--text-muted)" }}>
                {item.note}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
