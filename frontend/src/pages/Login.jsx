
import React, { useState } from "react";
import {
  Box,
  Car,
  Droplets,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Palette,
  ShieldAlert,
  User,
  UserPlus,
  Wrench,
} from "lucide-react";

import {
  loginOperator,
  registerOperator,
} from "../services/api";

const THEMES = [
  { id: "midnight", label: "Slate Blue", swatch: "#1e293b" },
  { id: "daylight", label: "Light Garage", swatch: "#e2e8f0" },
  { id: "graphite", label: "Carbon Dark", swatch: "#27272a" },
  { id: "emerald", label: "Emerald Pit", swatch: "#134e4a" },
];

export default function Login({ onAuthSuccess, theme, onChangeTheme }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Vehicle Owner");
  const [bayId, setBayId] = useState("GARAGE-01");

  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // LOGIN AND REGISTRATION
  
const handleSubmit = async (e) => {
  e.preventDefault();

  setLoading(true);
  setError("");
  setSuccessMessage("");

  try {
    let res;

    if (mode === "register") {
      // CREATE NEW ACCOUNT
      res = await registerOperator({
        name,
        email,
        password,
        role,
        bayId,
      });

      if (!res || !res.user) {
        throw new Error("Account registration failed.");
      }

      // SHOW ACCOUNT CREATED SUCCESSFULLY
      setSuccessMessage("Account created successfully!");

      // CLEAR REGISTRATION FIELDS
      setName("");
      setEmail("");
      setPassword("");

      // SWITCH TO SIGN IN - NO DASHBOARD REDIRECT
      setTimeout(() => {
        setSuccessMessage("");
        setMode("login");
      }, 2500);

    } else {
      // SIGN IN EXISTING ACCOUNT
      res = await loginOperator({
        email,
        password,
        bayId,
      });

      if (!res || !res.user) {
        throw new Error("Invalid email or password.");
      }

      // SHOW SIGN IN SUCCESS POPUP
      setSuccessMessage("Signed in successfully!");

      // REDIRECT TO DASHBOARD
      setTimeout(() => {
        onAuthSuccess(res.user);
      }, 1500);
    }

  } catch (err) {
    setError(
      err.message || "Something went wrong. Please try again."
    );
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="app-shell login-shell">

      {/* TOP BAR */}
      <div className="login-topbar">
        <div>
          <div
            className="mono"
            style={{
              fontSize: 11,
              color: "var(--cyan)",
              letterSpacing: 1,
            }}
          >
            AUTOFIX-IT · 3D CAR DIAGNOSTICS &amp; REPAIR SUITE
          </div>

          <div style={{ fontWeight: 700, fontSize: 17 }}>
            Interactive 3D Vehicle Lab &amp; Problem Solver
          </div>
        </div>

        {/* THEME SELECTOR */}
        <div className="theme-picker" title="Change Background Color">
          <Palette size={13} color="var(--cyan)" />

          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onChangeTheme(t.id)}
              title={`Background: ${t.label}`}
              className={`theme-dot ${
                theme === t.id ? "active" : ""
              }`}
              style={{ background: t.swatch }}
            />
          ))}
        </div>
      </div>

      {/* MAIN LOGIN CARD */}
      <div className="login-split">

        {/* LEFT SIDE */}
        <div className="panel login-showcase">

          <div
            className="mono"
            style={{ fontSize: 11, color: "var(--amber)" }}
          >
            WHAT IS INSIDE AUTOFIX-IT
          </div>

          <h1
            style={{
              margin: "6px 0 8px",
              fontSize: 26,
              lineHeight: 1.2,
            }}
          >
            Diagnose Your Car in 3D &amp; Solve Any Engine Issue
            Step-by-Step
          </h1>

          <p
            style={{
              margin: "0 0 18px",
              fontSize: 13.5,
              color: "var(--text-muted)",
              lineHeight: 1.55,
            }}
          >
            Sign in to save your vehicles (Car Name &amp; Car Model),
            inspect your 3D car &amp; open engine bay, solve engine oil
            &amp; mechanical problems, and track maintenance schedules.
          </p>

          {/* FEATURES */}
          <div className="login-feature-grid">

            <div className="login-feature-card">
              <Box size={18} color="var(--cyan)" />
              <div>
                <strong>Interactive 3D Car Showroom</strong>
                <p>
                  Orbit, open the hood, use X-Ray mode, and trigger
                  3D leak/smoke animations.
                </p>
              </div>
            </div>

            <div className="login-feature-card">
              <Droplets size={18} color="var(--amber)" />
              <div>
                <strong>Engine Oil &amp; Problem Solver</strong>
                <p>
                  18 car problems with checkable step-by-step repair
                  instructions &amp; tools.
                </p>
              </div>
            </div>

            <div className="login-feature-card">
              <Wrench size={18} color="var(--emerald)" />
              <div>
                <strong>Cost Estimator &amp; Schedule</strong>
                <p>
                  Calculate OEM vs DIY costs and track mileage
                  oil-change intervals.
                </p>
              </div>
            </div>

            <div className="login-feature-card">
              <ShieldAlert size={18} color="var(--rose)" />
              <div>
                <strong>Roadside SOS &amp; 360° Inspector</strong>
                <p>
                  Emergency 60-second breakdown guides and
                  pre-mechanic checkups.
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* RIGHT SIDE - AUTHENTICATION */}
        <div className="panel login-form-panel">

          {/* SIGN IN / SIGN UP TABS */}
          <div className="auth-tabs">

            <button
              type="button"
              className={`nav-btn ${
                mode === "login" ? "active" : ""
              }`}
              style={{ flex: 1, justifyContent: "center" }}
              onClick={() => {
                setMode("login");
                setError("");
                setSuccessMessage("");
              }}
            >
              <Lock size={14} />
              Sign In
            </button>

            <button
              type="button"
              className={`nav-btn ${
                mode === "register" ? "active" : ""
              }`}
              style={{ flex: 1, justifyContent: "center" }}
              onClick={() => {
                setMode("register");
                setError("");
                setSuccessMessage("");
              }}
            >
              <UserPlus size={14} />
              Create Account
            </button>

          </div>

          <h2 style={{ margin: "14px 0 4px", fontSize: 20 }}>
            {mode === "login"
              ? "Welcome Back"
              : "Create Your Garage Account"}
          </h2>

          <p
            style={{
              margin: "0 0 14px",
              fontSize: 12.5,
              color: "var(--text-muted)",
            }}
          >
            {mode === "login"
              ? "Enter your account credentials to open your 3D Car Lab."
              : "Register to manage your Car Name, Model, Oil Health, and Repair Logs."}
          </p>

          {/* AUTH FORM */}
          <form onSubmit={handleSubmit}>

            {/* NAME - ONLY FOR REGISTRATION */}
            {mode === "register" && (
              <>
                <label className="field-label mono">
                  FULL NAME*
                </label>

                <div className="input-icon-wrap">
                  <User size={15} color="var(--text-muted)" />

                  <input
                    className="search-input"
                    placeholder="e.g., Rahul Sharma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
              </>
            )}

            {/* EMAIL */}
            <label className="field-label mono">
              EMAIL ADDRESS*
            </label>

            <div className="input-icon-wrap">
              <Mail size={15} color="var(--text-muted)" />

              <input
                type="email"
                className="search-input"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            {/* PASSWORD */}
            <label className="field-label mono">
              PASSWORD*
            </label>

            <div className="input-icon-wrap">
              <Lock size={15} color="var(--text-muted)" />

              <input
                type={showPass ? "text" : "password"}
                className="search-input"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                minLength={6}
              />

              <button
                type="button"
                className="eye-btn"
                onClick={() => setShowPass((v) => !v)}
                aria-label="Toggle password visibility"
              >
                {showPass ? (
                  <EyeOff size={15} />
                ) : (
                  <Eye size={15} />
                )}
              </button>
            </div>

            {/* ROLE AND BAY ID */}
            <div
              className="form-grid-2"
              style={{ marginTop: 4 }}
            >

              <div>
                <label className="field-label mono">
                  PROFILE ROLE
                </label>

                <select
                  className="input-dark"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  disabled={loading}
                >
                  <option value="Vehicle Owner">
                    Vehicle Owner
                  </option>

                  <option value="Mechanic / Technician">
                    Mechanic / Technician
                  </option>

                  <option value="Fleet Manager">
                    Fleet Manager
                  </option>
                </select>
              </div>

              <div>
                <label className="field-label mono">
                  GARAGE / BAY ID
                </label>

                <input
                  className="input-dark mono"
                  value={bayId}
                  onChange={(e) => setBayId(e.target.value)}
                  disabled={loading}
                />
              </div>

            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <div
                className="safety-banner"
                style={{
                  borderColor: "var(--rose)",
                  color: "var(--rose)",
                }}
              >
                {error}
              </div>
            )}

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              className="btn-primary"
              style={{
                width: "100%",
                justifyContent: "center",
                marginTop: 12,
              }}
              disabled={loading || !!successMessage}
            >
              <Car size={16} />

              {loading
                ? "Please wait..."
                : mode === "login"
                ? "Sign In & Enter 3D Garage"
                : "Create Account & Enter 3D Garage"}
            </button>

          </form>
        </div>
      </div>

      {/* SUCCESS POPUP */}
      {successMessage && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-live="assertive"
          className="success-overlay"
        >
          <div className="success-popup">

            <div className="success-icon">
              ✓
            </div>

            <h2>{successMessage}</h2>

            <p>
              Welcome to AutoFix It!
              <br />
              Redirecting to your dashboard...
            </p>

          </div>
        </div>
      )}

    </div>
  );
}
