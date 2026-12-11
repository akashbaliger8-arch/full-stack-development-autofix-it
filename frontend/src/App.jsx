import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Navbar, { APP_PAGES } from "./components/Navbar";
import AddCarModal from "./components/AddCarModal";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ProblemSolver from "./pages/ProblemSolver";
import WarningLights from "./pages/WarningLights";
import ServiceCostEstimator from "./pages/ServiceCostEstimator";
import MaintenanceSchedule from "./pages/MaintenanceSchedule";
import VehicleInspector from "./pages/VehicleInspector";
import EmergencyRoadside from "./pages/EmergencyRoadside";
import Garage from "./pages/Garage";
import History from "./pages/History";
import {
  createCar,
  deleteCar,
  deleteDiagnosis,
  fetchCars,
  fetchDiagnosisHistory,
  fetchProblems,
  resolveDiagnosis,
  runDiagnosticSweep,
  updateCar,
} from "./services/api";

const FALLBACK_CAR = {
  carId: "CAR-001",
  make: "Toyota",
  model: "GR Corolla",
  nickname: "Original Car",
  year: 2024,
  engine: "1.6L Turbo 3-Cyl G16E-GTS",
  fuelType: "Turbo Petrol",
  color: "#ef4444",
  vin: "JTDAF4C50R1001482",
  mileageKm: 18400,
  oilGrade: "0W-20 Full Synthetic",
  oilCapacityL: 4.3,
  lastOilChangeKm: 12000,
  oilChangeIntervalKm: 7500,
  oilHealthPct: 24,
  batteryVoltage: 12.6,
  coolantTemp: 94,
  brakePadPct: 78,
  tirePressurePsi: 35,
};

export default function App() {
  const [session, setSession] = useState(() => {
    try {
      const saved = localStorage.getItem("autofix_session");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [activePage, setActivePage] = useState("dashboard");
  const [cars, setCars] = useState([FALLBACK_CAR]);
  const [activeCarId, setActiveCarId] = useState("CAR-001");

  const [problems, setProblems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [symptomTags, setSymptomTags] = useState([]);
  const [warningLights, setWarningLights] = useState([]);

  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [customQuery, setCustomQuery] = useState("");
  const [matchedProblems, setMatchedProblems] = useState([]);
  const [activeSubsystem, setActiveSubsystem] = useState("engine_oil");
  const [activeProblemId, setActiveProblemId] = useState("");
  const [problemCategory, setProblemCategory] = useState("engine_oil");
  const [diagnosing, setDiagnosing] = useState(false);

  const [history, setHistory] = useState([]);
  const [showAddCar, setShowAddCar] = useState(false);
  const [toast, setToast] = useState("");
  const [bgTheme, setBgTheme] = useState(
    () => localStorage.getItem("autofix_theme") || "midnight"
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", bgTheme);
    localStorage.setItem("autofix_theme", bgTheme);
  }, [bgTheme]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  };

  const handleAuthSuccess = (user) => {
    setSession(user);
    try {
      localStorage.setItem("autofix_session", JSON.stringify(user));
    } catch {
      // ignore storage failure
    }
  };

  const handleLogout = () => {
    setSession(null);
    try {
      localStorage.removeItem("autofix_session");
    } catch {
      // ignore
    }
  };

  const loadAll = async () => {
    try {
      const [carData, probData, histData] = await Promise.all([
        fetchCars(),
        fetchProblems(),
        fetchDiagnosisHistory(),
      ]);
      if (Array.isArray(carData) && carData.length > 0) {
        setCars(carData);
        if (!carData.some((c) => c.carId === activeCarId)) {
          setActiveCarId(carData[0].carId);
        }
      }
      if (probData?.problems) {
        setProblems(probData.problems);
        setCategories(probData.categories || []);
        setSymptomTags(probData.symptomTags || []);
        setWarningLights(probData.warningLights || []);
      }
      if (Array.isArray(histData)) {
        setHistory(histData);
      }
    } catch {
      // Backend still starting; keep fallback
    }
  };

  useEffect(() => {
    if (session) loadAll();
  }, [session]);

  const activeCar = useMemo(
    () => cars.find((c) => c.carId === activeCarId) || cars[0] || FALLBACK_CAR,
    [cars, activeCarId]
  );

  const refreshHistory = async () => {
    try {
      const data = await fetchDiagnosisHistory();
      if (Array.isArray(data)) setHistory(data);
    } catch {
      // ignore
    }
  };

  const handleDiagnose = async (overrideProblems = []) => {
    setDiagnosing(true);
    try {
      const res = await runDiagnosticSweep({
        carId: activeCar.carId,
        carName: activeCar.make,
        carModel: activeCar.model,
        year: activeCar.year,
        mileageKm: activeCar.mileageKm,
        operatorEmail: session?.email,
        car: activeCar,
        symptoms: selectedSymptoms,
        problemIds: overrideProblems,
        customQuery,
      });
      if (Array.isArray(res.faults)) {
        setMatchedProblems(res.faults);
        if (res.faults[0]) {
          setActiveSubsystem(res.faults[0].subsystem || "engine_oil");
          setActiveProblemId(res.faults[0].id || "");
        }
      }
      await refreshHistory();
      notify(`Diagnosed ${activeCar.make} ${activeCar.model} & logged to history`);
    } catch (err) {
      notify(err.message || "Could not run diagnosis");
    } finally {
      setDiagnosing(false);
    }
  };

  const handleSaveProblemLog = async (problem) => {
    try {
      await runDiagnosticSweep({
        carId: activeCar.carId,
        carName: activeCar.make,
        carModel: activeCar.model,
        year: activeCar.year,
        mileageKm: activeCar.mileageKm,
        operatorEmail: session?.email,
        car: activeCar,
        problemIds: problem.problemIds || [problem.id],
        symptoms: problem.symptomTags || [],
        customQuery: problem.customQuery || problem.title,
      });
      await refreshHistory();
      notify(`Saved "${problem.title || "Report"}" for ${activeCar.make} ${activeCar.model}`);
    } catch {
      notify("Could not save log to history");
    }
  };

  const handleAddCar = async (payload) => {
    const created = await createCar(payload);
    setCars((prev) => [...prev, created]);
    setActiveCarId(created.carId);
    setMatchedProblems([]);
    notify(`Added ${created.year} ${created.make} ${created.model}`);
  };

  const handleUpdateCar = async (carId, patch) => {
    const updated = await updateCar(carId, patch);
    setCars((prev) => prev.map((c) => (c.carId === carId ? updated : c)));
    notify(`Updated ${updated.make} ${updated.model}`);
  };

  const handleLogOilChange = async (carId) => {
    const updated = await updateCar(carId, { action: "log_oil_change" });
    setCars((prev) => prev.map((c) => (c.carId === carId ? updated : c)));
    notify(`Oil change logged for ${updated.make} ${updated.model} — Oil Health 100%!`);
  };

  const handleDeleteCar = async (carId) => {
    await deleteCar(carId);
    setCars((prev) => {
      const next = prev.filter((c) => c.carId !== carId);
      if (activeCarId === carId && next[0]) setActiveCarId(next[0].carId);
      return next;
    });
    notify("Removed vehicle from Garage");
  };

  const handleResolveHistory = async (id, resolved) => {
    const updated = await resolveDiagnosis(id, resolved);
    setHistory((prev) =>
      prev.map((h) => ((h._id || h.id) === id ? { ...h, resolved: updated.resolved } : h))
    );
  };

  const handleDeleteHistory = async (id) => {
    await deleteDiagnosis(id);
    setHistory((prev) => prev.filter((h) => (h._id || h.id) !== id));
  };

  const handleNavigate = (page, category = null) => {
    if (category) setProblemCategory(category);
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleInspect3D = (subsystem, problemId = "") => {
    if (subsystem) setActiveSubsystem(subsystem);
    setActiveProblemId(problemId);
    setActivePage("dashboard");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleOpenProblem = (subsystem, problemId = "") => {
    setProblemCategory(subsystem || "all");
    if (subsystem && subsystem !== "all") setActiveSubsystem(subsystem);
    setActiveProblemId(problemId);
    setActivePage("problems");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!session) {
    return (
      <Login
        onAuthSuccess={handleAuthSuccess}
        theme={bgTheme}
        onChangeTheme={setBgTheme}
      />
    );
  }

  const pageIdx = APP_PAGES.findIndex((p) => p.id === activePage);
  const prevPage = pageIdx > 0 ? APP_PAGES[pageIdx - 1] : null;
  const nextPage = pageIdx < APP_PAGES.length - 1 ? APP_PAGES[pageIdx + 1] : null;

  return (
    <div className="app-shell">
      <Navbar
        activePage={activePage}
        onNavigate={handleNavigate}
        cars={cars}
        activeCar={activeCar}
        onSelectCar={(id) => {
          setActiveCarId(id);
          setMatchedProblems([]);
        }}
        onOpenAddCar={() => setShowAddCar(true)}
        theme={bgTheme}
        onChangeTheme={setBgTheme}
        session={session}
        onLogout={handleLogout}
      />

      {toast && <div className="toast-banner mono">{toast}</div>}

      {activePage === "dashboard" && (
        <Dashboard
          activeCar={activeCar}
          theme={bgTheme}
          problems={problems}
          symptomTags={symptomTags}
          matchedProblems={matchedProblems}
          selectedSymptoms={selectedSymptoms}
          setSelectedSymptoms={setSelectedSymptoms}
          customQuery={customQuery}
          setCustomQuery={setCustomQuery}
          activeSubsystem={activeSubsystem}
          onSelectSubsystem={setActiveSubsystem}
          activeProblemId={activeProblemId}
          setActiveProblemId={setActiveProblemId}
          onDiagnose={handleDiagnose}
          diagnosing={diagnosing}
          onLogOilChange={handleLogOilChange}
          onSaveProblemLog={handleSaveProblemLog}
          onOpenAddCar={() => setShowAddCar(true)}
          onNavigate={handleNavigate}
        />
      )}

      {activePage === "problems" && (
        <ProblemSolver
          key={problemCategory}
          activeCar={activeCar}
          problems={problems}
          categories={categories}
          initialCategory={problemCategory}
          onInspect3D={handleInspect3D}
          onSaveProblemLog={handleSaveProblemLog}
        />
      )}

      {activePage === "obd" && (
        <WarningLights
          warningLights={warningLights}
          activeCar={activeCar}
          onOpenProblem={handleOpenProblem}
          onInspect3D={handleInspect3D}
        />
      )}

      {activePage === "estimator" && (
        <ServiceCostEstimator
          activeCar={activeCar}
          onOpenProblem={handleOpenProblem}
          onSaveEstimateLog={handleSaveProblemLog}
        />
      )}

      {activePage === "schedule" && (
        <MaintenanceSchedule
          activeCar={activeCar}
          onLogOilChange={handleLogOilChange}
          onOpenProblem={handleOpenProblem}
        />
      )}

      {activePage === "inspector" && (
        <VehicleInspector
          activeCar={activeCar}
          problems={problems}
          onOpenProblem={handleOpenProblem}
          onInspect3D={handleInspect3D}
          onSaveInspection={handleSaveProblemLog}
        />
      )}

      {activePage === "sos" && (
        <EmergencyRoadside
          activeCar={activeCar}
          onOpenProblem={handleOpenProblem}
          onInspect3D={handleInspect3D}
        />
      )}

      {activePage === "garage" && (
        <Garage
          cars={cars}
          activeCarId={activeCar.carId}
          onSelectCar={setActiveCarId}
          onOpenAddCar={() => setShowAddCar(true)}
          onUpdateCar={handleUpdateCar}
          onLogOilChange={handleLogOilChange}
          onDeleteCar={handleDeleteCar}
          onNavigate={handleNavigate}
        />
      )}

      {activePage === "history" && (
        <History
          history={history}
          onRefresh={refreshHistory}
          onResolve={handleResolveHistory}
          onDelete={handleDeleteHistory}
        />
      )}

      {/* Prev / Next Page Bar */}
      <footer className="page-pager">
        <button
          type="button"
          className="btn-secondary btn-sm"
          disabled={!prevPage}
          onClick={() => prevPage && handleNavigate(prevPage.id)}
        >
          <ArrowLeft size={14} />{" "}
          {prevPage ? `Previous: ${prevPage.label}` : "Start"}
        </button>

        <span className="mono" style={{ fontSize: 12, color: "var(--text-muted)" }}>
          PAGE {pageIdx + 1} OF {APP_PAGES.length} · {APP_PAGES[pageIdx]?.label.toUpperCase()}
        </span>

        <button
          type="button"
          className="btn-primary btn-sm"
          disabled={!nextPage}
          onClick={() => nextPage && handleNavigate(nextPage.id)}
        >
          {nextPage ? `Next: ${nextPage.label}` : "End of Flow"}{" "}
          <ArrowRight size={14} />
        </button>
      </footer>

      <AddCarModal
        open={showAddCar}
        onClose={() => setShowAddCar(false)}
        onSave={handleAddCar}
      />
    </div>
  );
}
