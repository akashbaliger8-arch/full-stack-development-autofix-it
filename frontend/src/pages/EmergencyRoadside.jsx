import React, { useState } from "react";
import {
  AlertOctagon,
  BatteryCharging,
  Box,
  Disc,
  Droplets,
  Flame,
  ShieldCheck,
  Wrench,
} from "lucide-react";

const EMERGENCIES = [
  {
    id: "sos-oil",
    title: "Red Engine Oil Pressure Light Turned On!",
    severity: "STOP WITHIN 10 SECONDS",
    icon: Droplets,
    color: "var(--rose)",
    subsystem: "engine_oil",
    problemId: "OIL-02",
    doNot: "DO NOT keep driving or rev the engine—bearings can seize in under 30 seconds.",
    steps: [
      "Turn on hazard flashers and coast safely onto the shoulder or nearest safe parking spot.",
      "Shut off the ignition immediately as soon as the vehicle stops.",
      "Wait 5 minutes, open the hood, pull the dipstick, wipe clean, and check oil level.",
      "Look underneath the front engine bay for fresh dripping oil (loose drain plug or oil filter).",
      "If dipstick is dry/low and no gushing leak exists, top up with OEM motor oil before restarting.",
      "If oil level is full and red light stays on after restart, DO NOT drive—call a flatbed tow.",
    ],
  },
  {
    id: "sos-overheat",
    title: "Temperature Gauge in Red / Steam From Hood",
    severity: "PULL OVER & COOL DOWN",
    icon: Flame,
    color: "var(--amber)",
    subsystem: "cooling",
    problemId: "COOL-01",
    doNot: "NEVER open the radiator or coolant pressure cap while hot—boiling steam causes severe burns!",
    steps: [
      "Switch OFF the air conditioning immediately to reduce engine thermal load.",
      "Turn the cabin heater to MAX HEAT and max fan speed—this pulls heat away from the engine.",
      "Pull over safely and shut off the engine if temperature continues climbing.",
      "Wait at least 30–45 minutes with the hood cracked until the upper hose feels cool.",
      "Check the translucent coolant overflow tank; top up 50/50 coolant if empty and look for split hoses.",
    ],
  },
  {
    id: "sos-battery",
    title: "Car Won't Start / Clicking Sound (Jump-Start Guide)",
    severity: "SAFE JUMP PROCEDURE",
    icon: BatteryCharging,
    color: "var(--cyan)",
    subsystem: "battery_electrical",
    problemId: "ELEC-01",
    doNot: "NEVER clamp the final negative black cable onto the dead battery's (-) post—sparks can ignite battery gas.",
    steps: [
      "Park helper car close (vehicles must NOT touch) and turn both ignitions OFF.",
      "Step 1: Clamp RED (+) to the dead car's positive (+) battery terminal.",
      "Step 2: Clamp the other RED (+) to the good donor car's positive (+) terminal.",
      "Step 3: Clamp BLACK (-) to the donor car's negative (-) terminal.",
      "Step 4: Clamp the final BLACK (-) to an unpainted solid metal bolt/strut mount on the dead car's engine frame.",
      "Start donor car, wait 2 minutes, then start dead car. Remove clamps in exact REVERSE order.",
    ],
  },
  {
    id: "sos-brakes",
    title: "Brake Pedal Goes Soft / Sudden Brake Warning",
    severity: "CRITICAL SAFETY",
    icon: Disc,
    color: "var(--rose)",
    subsystem: "brakes",
    problemId: "BRK-01",
    doNot: "Do not panic or turn off the ignition while moving (you would lose power steering and lock the steering wheel).",
    steps: [
      "Pump the brake pedal rapidly several times to rebuild hydraulic line pressure.",
      "Downshift sequentially to lower gears (L / 2 / 1 or paddle-shift down) to use engine braking.",
      "Gradually pull the parking/handbrake (hold release button so rear wheels don't lock in a skid).",
      "Turn on hazards, steer smoothly toward an open shoulder or uphill grade, and inspect brake fluid level.",
    ],
  },
];

const PRE_TRIP_ITEMS = [
  "Engine oil level between MIN & MAX on dipstick",
  "Coolant reservoir at COLD FULL line",
  "Tire tread & cold PSI checked (including spare)",
  "Brake fluid clear & pedal firm",
  "Headlights, brake lights & wipers working",
  "Jumper cables & 1L spare matching engine oil in trunk",
];

export default function EmergencyRoadside({
  activeCar,
  onOpenProblem,
  onInspect3D,
}) {
  const [selectedId, setSelectedId] = useState(EMERGENCIES[0].id);
  const [preTrip, setPreTrip] = useState({});

  const activeSos = EMERGENCIES.find((e) => e.id === selectedId) || EMERGENCIES[0];
  const checkedCount = Object.values(preTrip).filter(Boolean).length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className="panel" style={{ borderColor: "rgba(251, 113, 133, 0.4)" }}>
        <div className="mono" style={{ fontSize: 11, color: "var(--rose)" }}>
          ROADSIDE EMERGENCY RESPONSE · {activeCar?.year} {activeCar?.make}{" "}
          {activeCar?.model}
        </div>
        <h2 style={{ margin: "4px 0 6px", fontSize: 20 }}>
          60-Second Breakdown &amp; Emergency SOS Guide
        </h2>
        <p style={{ margin: 0, fontSize: 13, color: "var(--text-muted)" }}>
          Immediate step-by-step roadside actions when a warning light or failure occurs
          while driving.
        </p>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
          {EMERGENCIES.map((em) => {
            const Icon = em.icon;
            return (
              <button
                key={em.id}
                type="button"
                onClick={() => setSelectedId(em.id)}
                className={`nav-btn ${selectedId === em.id ? "active" : ""}`}
              >
                <Icon size={14} /> {em.title.split("(")[0].trim()}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid-2">
        {/* Emergency Action Card */}
        <div className="panel" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div className="mono" style={{ fontSize: 11, color: activeSos.color }}>
            {activeSos.severity}
          </div>
          <h3 style={{ margin: 0, fontSize: 18 }}>{activeSos.title}</h3>

          <div
            className="safety-banner"
            style={{
              borderColor: "var(--rose)",
              background: "rgba(251, 113, 133, 0.1)",
            }}
          >
            <AlertOctagon size={16} color="var(--rose)" style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              <strong>CRITICAL WARNING:</strong> {activeSos.doNot}
            </span>
          </div>

          <div className="steps-checklist">
            {activeSos.steps.map((step, i) => (
              <div key={i} className="step-item">
                <strong className="mono" style={{ color: "var(--cyan)", flexShrink: 0 }}>
                  #{i + 1}
                </strong>
                <span>{step}</span>
              </div>
            ))}
          </div>

          <div className="card-actions mono">
            <button
              type="button"
              className="btn-primary btn-sm"
              onClick={() => onOpenProblem?.(activeSos.subsystem, activeSos.problemId)}
            >
              <Wrench size={14} /> Full How-To-Solve Guide
            </button>
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => onInspect3D?.(activeSos.subsystem, activeSos.problemId)}
            >
              <Box size={14} /> Simulate in 3D Car
            </button>
          </div>
        </div>

        {/* Pre-Trip Safety Checklist */}
        <div className="panel" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <div className="mono" style={{ fontSize: 11, color: "var(--emerald)" }}>
                PRE-DRIVE SAFETY CHECK
              </div>
              <h3 style={{ margin: "2px 0 0", fontSize: 17 }}>
                Highway Readiness Checklist ({checkedCount}/{PRE_TRIP_ITEMS.length})
              </h3>
            </div>
            <ShieldCheck size={22} color="var(--emerald)" />
          </div>

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${Math.round((checkedCount / PRE_TRIP_ITEMS.length) * 100)}%`,
              }}
            />
          </div>

          <div className="steps-checklist">
            {PRE_TRIP_ITEMS.map((item, idx) => {
              const done = Boolean(preTrip[idx]);
              return (
                <label key={idx} className={`step-item ${done ? "done" : ""}`}>
                  <input
                    type="checkbox"
                    checked={done}
                    onChange={() =>
                      setPreTrip((prev) => ({ ...prev, [idx]: !prev[idx] }))
                    }
                  />
                  <span>{item}</span>
                </label>
              );
            })}
          </div>

          <div className="car-tip-box">
            <strong className="mono" style={{ fontSize: 11, color: "var(--cyan-bright)" }}>
              TRUNK KIT FOR {activeCar?.make?.toUpperCase()} {activeCar?.model?.toUpperCase()}:
            </strong>{" "}
            <span style={{ fontSize: 12.5 }}>
              Keep 1 liter of <strong>{activeCar?.oilGrade}</strong>, a clean funnel, rag,
              and jumper cables in your boot for long trips.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
