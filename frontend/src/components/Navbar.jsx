import React from "react";
import {
  AlertTriangle,
  Box,
  Calculator,
  CalendarCheck,
  Car,
  ClipboardCheck,
  ClipboardList,
  LogOut,
  Palette,
  Plus,
  ShieldAlert,
  Wrench,
} from "lucide-react";

export const APP_PAGES = [
  { id: "dashboard", label: "3D Car Lab", icon: Box },
  { id: "problems", label: "Problem Solver", icon: Wrench },
  { id: "obd", label: "Warning Lights", icon: AlertTriangle },
  { id: "estimator", label: "Cost Estimator", icon: Calculator },
  { id: "schedule", label: "Oil Schedule", icon: CalendarCheck },
  { id: "inspector", label: "360° Checkup", icon: ClipboardCheck },
  { id: "sos", label: "Roadside SOS", icon: ShieldAlert },
  { id: "garage", label: "My Garage", icon: Car },
  { id: "history", label: "History", icon: ClipboardList },
];

const THEMES = [
  { id: "midnight", label: "Slate Blue", swatch: "#1e293b" },
  { id: "daylight", label: "Light Garage", swatch: "#e2e8f0" },
  { id: "graphite", label: "Carbon Dark", swatch: "#27272a" },
  { id: "emerald", label: "Emerald Pit", swatch: "#134e4a" },
];

export default function Navbar({
  activePage,
  onNavigate,
  cars,
  activeCar,
  onSelectCar,
  onOpenAddCar,
  theme,
  onChangeTheme,
  session,
  onLogout,
}) {
  return (
    <header className="top-nav">
      <div className="nav-top-row">
        <div className="brand-block">
          <div className="mono" style={{ fontSize: 11, color: "var(--cyan)", letterSpacing: 1 }}>
            AUTOFIX-IT · {session?.name ? session.name.toUpperCase() : "DRIVER"} ({session?.bayId || "GARAGE-01"})
          </div>
          <div style={{ fontWeight: 700, fontSize: 16 }}>
            3D Car Diagnostics &amp; Problem Solver
          </div>
        </div>

        <div className="car-switcher-wrap">
          <div className="theme-picker" title="Change Background Color">
            <Palette size={13} color="var(--cyan)" />
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onChangeTheme(t.id)}
                title={`Background: ${t.label}`}
                className={`theme-dot ${theme === t.id ? "active" : ""}`}
                style={{ background: t.swatch }}
              />
            ))}
          </div>

          <select
            aria-label="Select active car"
            className="select-dark mono"
            value={activeCar?.carId || ""}
            onChange={(e) => onSelectCar(e.target.value)}
          >
            {cars.map((c) => (
              <option key={c.carId} value={c.carId}>
                {c.year} {c.make} {c.model}
                {c.nickname === "Original Car" ? " ★" : ""}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="btn-primary btn-sm"
            onClick={onOpenAddCar}
            title="Add your Car Name & Model"
          >
            <Plus size={14} /> Add Car
          </button>

          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={onLogout}
            title="Log out to Login Page"
          >
            <LogOut size={14} /> Logout
          </button>
        </div>
      </div>

      <nav className="nav-tabs">
        {APP_PAGES.map((p) => {
          const Icon = p.icon;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onNavigate(p.id)}
              className={`nav-btn ${activePage === p.id ? "active" : ""}`}
            >
              <Icon size={14} />
              {p.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
