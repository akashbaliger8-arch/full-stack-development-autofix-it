const BASE = "/api";

export async function loginOperator(payload) {
  const res = await fetch(`${BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Login failed");
  return data;
}

export async function registerOperator(payload) {
  const res = await fetch(`${BASE}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Registration failed");
  return data;
}

export async function fetchCars() {
  const res = await fetch(`${BASE}/cars`);
  if (!res.ok) throw new Error("Failed to load vehicles");
  return res.json();
}

export async function createCar(payload) {
  const res = await fetch(`${BASE}/cars`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to add vehicle");
  return data;
}

export async function updateCar(carId, patch) {
  const res = await fetch(`${BASE}/cars/${carId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to update vehicle");
  return data;
}

export async function deleteCar(carId) {
  const res = await fetch(`${BASE}/cars/${carId}`, {
    method: "DELETE",
  });
  return res.json();
}

export async function fetchProblems({ category = "all", subsystem = "", q = "" } = {}) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (subsystem) params.set("subsystem", subsystem);
  if (q) params.set("q", q);
  const res = await fetch(`${BASE}/problems?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to load problem library");
  return res.json();
}

export async function fetchDtcCodes() {
  const res = await fetch(`${BASE}/dtc`);
  if (!res.ok) throw new Error("Failed to load OBD codes");
  return res.json();
}

export async function runDiagnosticSweep(payload) {
  const res = await fetch(`${BASE}/diagnosis/sweep`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Diagnostic sweep failed");
  return res.json();
}

export async function fetchDiagnosisHistory() {
  const res = await fetch(`${BASE}/diagnosis/history`);
  if (!res.ok) throw new Error("Failed to load history");
  return res.json();
}

export async function resolveDiagnosis(id, resolved, notes = "") {
  const res = await fetch(`${BASE}/diagnosis/${id}/resolve`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resolved, notes }),
  });
  return res.json();
}

export async function deleteDiagnosis(id) {
  const res = await fetch(`${BASE}/diagnosis/${id}`, {
    method: "DELETE",
  });
  return res.json();
}
