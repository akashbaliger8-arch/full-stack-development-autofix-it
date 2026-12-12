const API_URL = import.meta.env.VITE_API_URL || "";
const BASE = `${API_URL}/api`;

const TOKEN_KEY = "autofix_token";

function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function saveToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
  } catch {
    /* ignore */
  }
}

// Call this from your logout handler
export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
}

function headers(withJson = false) {
  const h = {};
  if (withJson) h["Content-Type"] = "application/json";
  const token = getToken();
  if (token) h["Authorization"] = `Bearer ${token}`;
  return h;
}

async function parse(res) {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return { message: `Server returned ${res.status}: ${text.slice(0, 80)}` };
  }
}

function errorMessage(data, fallback) {
  return data?.message || data?.error || fallback;
}

export async function loginOperator(payload) {
  const res = await fetch(`${BASE}/auth/login`, {
    method: "POST",
    headers: headers(true),
    body: JSON.stringify(payload),
  });
  const data = await parse(res);
  if (!res.ok) throw new Error(errorMessage(data, "Login failed"));
  saveToken(data.user?.token);
  return data;
}

export async function registerOperator(payload) {
  const res = await fetch(`${BASE}/auth/register`, {
    method: "POST",
    headers: headers(true),
    body: JSON.stringify(payload),
  });
  const data = await parse(res);
  if (!res.ok) throw new Error(errorMessage(data, "Registration failed"));
  saveToken(data.user?.token);
  return data;
}

export async function fetchCars() {
  const res = await fetch(`${BASE}/cars`, { headers: headers() });
  if (!res.ok) throw new Error("Failed to load vehicles");
  return res.json();
}

export async function createCar(payload) {
  const res = await fetch(`${BASE}/cars`, {
    method: "POST",
    headers: headers(true),
    body: JSON.stringify(payload),
  });
  const data = await parse(res);
  if (!res.ok) throw new Error(errorMessage(data, "Failed to add vehicle"));
  return data;
}

export async function updateCar(carId, patch) {
  const res = await fetch(`${BASE}/cars/${carId}`, {
    method: "PATCH",
    headers: headers(true),
    body: JSON.stringify(patch),
  });
  const data = await parse(res);
  if (!res.ok) throw new Error(errorMessage(data, "Failed to update vehicle"));
  return data;
}

export async function deleteCar(carId) {
  const res = await fetch(`${BASE}/cars/${carId}`, {
    method: "DELETE",
    headers: headers(),
  });
  return res.json();
}

export async function fetchProblems({ category = "all", subsystem = "", q = "" } = {}) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (subsystem) params.set("subsystem", subsystem);
  if (q) params.set("q", q);
  const res = await fetch(`${BASE}/problems?${params.toString()}`, { headers: headers() });
  if (!res.ok) throw new Error("Failed to load problem library");
  return res.json();
}

export async function fetchDtcCodes() {
  const res = await fetch(`${BASE}/dtc`, { headers: headers() });
  if (!res.ok) throw new Error("Failed to load OBD codes");
  return res.json();
}

export async function runDiagnosticSweep(payload) {
  const res = await fetch(`${BASE}/diagnosis/sweep`, {
    method: "POST",
    headers: headers(true),
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Diagnostic sweep failed");
  return res.json();
}

export async function fetchDiagnosisHistory() {
  const res = await fetch(`${BASE}/diagnosis/history`, { headers: headers() });
  if (!res.ok) throw new Error("Failed to load history");
  return res.json();
}

export async function resolveDiagnosis(id, resolved, notes = "") {
  const res = await fetch(`${BASE}/diagnosis/${id}/resolve`, {
    method: "PATCH",
    headers: headers(true),
    body: JSON.stringify({ resolved, notes }),
  });
  return res.json();
}

export async function deleteDiagnosis(id) {
  const res = await fetch(`${BASE}/diagnosis/${id}`, {
    method: "DELETE",
    headers: headers(),
  });
  return res.json();
}