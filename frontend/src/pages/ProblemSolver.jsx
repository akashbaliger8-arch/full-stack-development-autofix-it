import React, { useMemo, useState } from "react";
import { Droplets, Filter, Search, ShieldCheck, Wrench } from "lucide-react";
import ProblemCard from "../components/ProblemCard";

export default function ProblemSolver({
  activeCar,
  problems,
  categories,
  initialCategory = "engine_oil",
  onInspect3D,
  onSaveProblemLog,
}) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("all");

  const filteredProblems = useMemo(() => {
    return problems.filter((p) => {
      if (selectedCategory !== "all" && p.category !== selectedCategory) return false;
      if (difficulty !== "all") {
        const diffLower = (p.diyDifficulty || "").toLowerCase();
        if (difficulty === "easy" && !diffLower.includes("easy")) return false;
        if (difficulty === "moderate" && !diffLower.includes("moderate")) return false;
        if (
          difficulty === "advanced" &&
          !diffLower.includes("advanced") &&
          !diffLower.includes("emergency") &&
          !diffLower.includes("specialist")
        )
          return false;
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const blob = [
          p.id,
          p.dtcCode,
          p.title,
          p.safetyAlert,
          ...(p.symptoms || []),
          ...(p.causes || []),
          ...(p.howToSolve || []),
        ]
          .join(" ")
          .toLowerCase();
        if (!blob.includes(q)) return false;
      }
      return true;
    });
  }, [problems, selectedCategory, difficulty, search]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Engine Oil & Vehicle Spec Hero */}
      <div className="panel oil-hero-panel">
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
            <div className="mono" style={{ fontSize: 11, color: "var(--amber)" }}>
              COMPLETE TROUBLESHOOTING &amp; REPAIR KNOWLEDGE BASE
            </div>
            <h2 style={{ margin: "4px 0", fontSize: 21 }}>
              Engine Oil &amp; Car Problem Solver
            </h2>
            <p style={{ margin: 0, fontSize: 13, color: "var(--text-muted)", maxWidth: 720 }}>
              Every issue includes symptoms, root causes, safety warnings, required tools,
              and an interactive step-by-step checklist explaining exactly{" "}
              <strong>how to solve it</strong> for your{" "}
              <strong style={{ color: "var(--cyan-bright)" }}>
                {activeCar?.year} {activeCar?.make} {activeCar?.model}
              </strong>
              .
            </p>
          </div>

          <div className="oil-spec-badge mono">
            <Droplets size={18} color="var(--amber)" />
            <div>
              <div style={{ fontSize: 10, color: "var(--text-muted)" }}>
                {activeCar?.make?.toUpperCase()} {activeCar?.model?.toUpperCase()} OIL SPEC
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "var(--amber)" }}>
                {activeCar?.oilGrade} · {activeCar?.oilCapacityL}L
              </div>
            </div>
          </div>
        </div>

        {/* Search & Difficulty Filter Bar */}
        <div
          style={{
            display: "flex",
            gap: 10,
            flexWrap: "wrap",
            marginTop: 14,
            alignItems: "center",
          }}
        >
          <div className="search-box-wrap" style={{ flex: "1 1 280px" }}>
            <Search size={15} color="var(--text-muted)" />
            <input
              className="search-input"
              placeholder="Search problem (e.g. low oil, milky oil, overheating, battery, brake, smoke)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
            <Filter size={14} color="var(--text-muted)" />
            {[
              { id: "all", label: "All Levels" },
              { id: "easy", label: "Easy DIY" },
              { id: "moderate", label: "Moderate DIY" },
              { id: "advanced", label: "Critical / Mechanic" },
            ].map((d) => (
              <button
                key={d.id}
                type="button"
                className={`chip-btn ${difficulty === d.id ? "active" : ""}`}
                onClick={() => setDifficulty(d.id)}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category Tabs */}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
          {categories.map((cat) => {
            const count =
              cat.id === "all"
                ? problems.length
                : problems.filter((p) => p.category === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`nav-btn ${selectedCategory === cat.id ? "active" : ""}`}
              >
                {cat.id === "engine_oil" && <Droplets size={13} />}
                {cat.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Engine Oil Golden Rules Callout when viewing Engine Oil */}
      {(selectedCategory === "engine_oil" || selectedCategory === "all") && (
        <div className="panel" style={{ borderColor: "rgba(251, 191, 36, 0.35)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <ShieldCheck size={17} color="var(--amber)" />
            <strong className="mono" style={{ fontSize: 12, color: "var(--amber)" }}>
              ENGINE OIL QUICK SAFETY CHECKLIST BEFORE YOU START
            </strong>
          </div>
          <div className="oil-rules-grid">
            <div className="rule-mini-card">
              <Wrench size={14} color="var(--cyan)" />
              <div>
                <strong>1. Red Oil Light = Stop Engine</strong>
                <p>Never drive with a glowing red oil pressure light; bearings seize in seconds.</p>
              </div>
            </div>
            <div className="rule-mini-card">
              <Droplets size={14} color="var(--amber)" />
              <div>
                <strong>2. Never Overfill Above MAX</strong>
                <p>Too much oil foams on the crankshaft, causing aeration and blown seals.</p>
              </div>
            </div>
            <div className="rule-mini-card">
              <ShieldCheck size={14} color="var(--emerald)" />
              <div>
                <strong>3. Match Exact Oil Viscosity</strong>
                <p>
                  Your {activeCar?.make} {activeCar?.model} requires{" "}
                  <strong>{activeCar?.oilGrade}</strong>.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Results Grid */}
      {filteredProblems.length === 0 ? (
        <div className="panel" style={{ textAlign: "center", padding: 36 }}>
          <p style={{ color: "var(--text-muted)", margin: "0 0 12px" }}>
            No matching problems found for "{search}".
          </p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setSelectedCategory("all");
              setDifficulty("all");
              setSearch("");
            }}
          >
            Show All {problems.length} Car Problems
          </button>
        </div>
      ) : (
        <div className="cards-grid">
          {filteredProblems.map((problem, idx) => (
            <ProblemCard
              key={problem.id}
              problem={problem}
              car={activeCar}
              defaultExpanded={idx === 0 && selectedCategory === "engine_oil"}
              onInspect3D={onInspect3D}
              onSaveLog={onSaveProblemLog}
            />
          ))}
        </div>
      )}
    </div>
  );
}
