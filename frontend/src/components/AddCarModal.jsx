import React, { useState } from "react";
import { Car, X } from "lucide-react";

const POPULAR_MAKES = {
  Toyota: ["Corolla", "Camry", "RAV4", "Fortuner", "GR86"],
  Honda: ["Civic", "City", "Accord", "CR-V"],
  Hyundai: ["Creta", "i20", "Elantra", "Tucson", "Verna"],
  "Maruti Suzuki": ["Swift", "Baleno", "Brezza", "Grand Vitara"],
  Tata: ["Nexon", "Harrier", "Punch", "Altroz"],
  BMW: ["330i", "M340i", "X3", "X5"],
  Ford: ["Mustang GT", "F-150", "Bronco", "Endeavour"],
  Kia: ["Seltos", "Sonet", "Sportage", "K5"],
};

const PAINT_SWATCHES = [
  { label: "Cyan Electric", hex: "#22d3ee" },
  { label: "Cobalt Blue", hex: "#38bdf8" },
  { label: "Crimson Red", hex: "#fb7185" },
  { label: "Solar Amber", hex: "#f59e0b" },
  { label: "Emerald Green", hex: "#34d399" },
  { label: "Arctic Silver", hex: "#cbd5e1" },
  { label: "Violet Matte", hex: "#818cf8" },
];

export default function AddCarModal({ open, onClose, onSave }) {
  const [make, setMake] = useState("Toyota");
  const [model, setModel] = useState("");
  const [nickname, setNickname] = useState("");
  const [year, setYear] = useState(2024);
  const [engine, setEngine] = useState("1.8L 4-Cylinder");
  const [fuelType, setFuelType] = useState("Petrol");
  const [color, setColor] = useState("#22d3ee");
  const [mileageKm, setMileageKm] = useState(24500);
  const [lastOilChangeKm, setLastOilChangeKm] = useState(20000);
  const [oilGrade, setOilGrade] = useState("0W-20 Full Synthetic");
  const [oilCapacityL, setOilCapacityL] = useState(4.3);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  const modelSuggestions = POPULAR_MAKES[make] || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!make.trim() || !model.trim()) {
      setError("Please enter both Car Name (Make) and Car Model.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSave({
        make: make.trim(),
        model: model.trim(),
        nickname: nickname.trim(),
        year: Number(year),
        engine: engine.trim(),
        fuelType,
        color,
        mileageKm: Number(mileageKm),
        lastOilChangeKm: Number(lastOilChangeKm),
        oilGrade: oilGrade.trim(),
        oilCapacityL: Number(oilCapacityL),
      });
      setModel("");
      setNickname("");
      onClose();
    } catch (err) {
      setError(err.message || "Could not save car.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 14,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Car size={18} color="var(--cyan)" />
            <h2 style={{ margin: 0, fontSize: 18 }}>Add Car Name &amp; Car Model</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid-2">
            <div>
              <label className="field-label mono">CAR NAME / BRAND (MAKE)*</label>
              <input
                className="input-dark"
                placeholder="e.g., Toyota, Honda, Hyundai, Tata"
                value={make}
                onChange={(e) => setMake(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="field-label mono">CAR MODEL*</label>
              <input
                className="input-dark"
                placeholder="e.g., Corolla, Civic, Creta, Nexon"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                required
              />
            </div>
          </div>

          <div style={{ marginBottom: 12 }}>
            <div className="mono" style={{ fontSize: 10, color: "var(--text-muted)", marginBottom: 6 }}>
              QUICK PICK CAR NAME:
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {Object.keys(POPULAR_MAKES).map((brand) => (
                <button
                  key={brand}
                  type="button"
                  className={`chip-btn ${make === brand ? "active" : ""}`}
                  onClick={() => {
                    setMake(brand);
                    setModel(POPULAR_MAKES[brand][0] || "");
                  }}
                >
                  {brand}
                </button>
              ))}
            </div>
            {modelSuggestions.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
                <span className="mono" style={{ fontSize: 10, color: "var(--text-muted)", alignSelf: "center" }}>
                  MODELS:
                </span>
                {modelSuggestions.map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`chip-btn ${model === m ? "active" : ""}`}
                    onClick={() => setModel(m)}
                  >
                    {m}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="form-grid-3">
            <div>
              <label className="field-label mono">MODEL YEAR</label>
              <input
                type="number"
                className="input-dark"
                min={1985}
                max={2027}
                value={year}
                onChange={(e) => setYear(e.target.value)}
              />
            </div>
            <div>
              <label className="field-label mono">FUEL TYPE</label>
              <select
                className="input-dark"
                value={fuelType}
                onChange={(e) => setFuelType(e.target.value)}
              >
                <option value="Petrol">Petrol</option>
                <option value="Turbo Petrol">Turbo Petrol</option>
                <option value="Diesel">Diesel</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>
            <div>
              <label className="field-label mono">NICKNAME (OPTIONAL)</label>
              <input
                className="input-dark"
                placeholder="e.g., Family SUV"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div>
              <label className="field-label mono">ENGINE SPEC</label>
              <input
                className="input-dark"
                value={engine}
                onChange={(e) => setEngine(e.target.value)}
              />
            </div>
            <div>
              <label className="field-label mono">RECOMMENDED OIL GRADE</label>
              <select
                className="input-dark"
                value={oilGrade}
                onChange={(e) => setOilGrade(e.target.value)}
              >
                <option value="0W-20 Full Synthetic">0W-20 Full Synthetic</option>
                <option value="5W-30 Full Synthetic">5W-30 Full Synthetic</option>
                <option value="5W-40 Euro Synthetic">5W-40 Euro Synthetic</option>
                <option value="0W-16 Hybrid Synthetic">0W-16 Hybrid Synthetic</option>
                <option value="10W-40 Semi-Synthetic">10W-40 Semi-Synthetic</option>
              </select>
            </div>
          </div>

          <div className="form-grid-3">
            <div>
              <label className="field-label mono">CURRENT KM</label>
              <input
                type="number"
                className="input-dark"
                min={0}
                value={mileageKm}
                onChange={(e) => setMileageKm(e.target.value)}
              />
            </div>
            <div>
              <label className="field-label mono">LAST OIL CHANGE KM</label>
              <input
                type="number"
                className="input-dark"
                min={0}
                value={lastOilChangeKm}
                onChange={(e) => setLastOilChangeKm(e.target.value)}
              />
            </div>
            <div>
              <label className="field-label mono">OIL CAPACITY (L)</label>
              <input
                type="number"
                step="0.1"
                className="input-dark"
                min={2}
                max={12}
                value={oilCapacityL}
                onChange={(e) => setOilCapacityL(e.target.value)}
              />
            </div>
          </div>

          <div style={{ marginBottom: 14 }}>
            <label className="field-label mono">3D CAR BODY COLOR</label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {PAINT_SWATCHES.map((s) => (
                <button
                  key={s.hex}
                  type="button"
                  onClick={() => setColor(s.hex)}
                  title={s.label}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    background: s.hex,
                    border: color === s.hex ? "3px solid #fff" : "2px solid rgba(255,255,255,0.2)",
                    cursor: "pointer",
                  }}
                />
              ))}
            </div>
          </div>

          {error && (
            <div className="mono" style={{ color: "var(--rose)", fontSize: 12, marginBottom: 10 }}>
              {error}
            </div>
          )}

          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? "Adding Car..." : "Save to My Garage & View in 3D"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
