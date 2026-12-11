import React from "react";
import { CheckCircle2, Printer, RefreshCw, Trash2 } from "lucide-react";

export default function History({ history, onRefresh, onResolve, onDelete }) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="panel" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 10,
        }}
      >
        <div>
          <div className="mono" style={{ fontSize: 11, color: "var(--cyan)" }}>
            DIAGNOSTIC &amp; REPAIR LOGS
          </div>
          <h2 style={{ margin: "2px 0 0", fontSize: 19 }}>
            Service &amp; Problem-Solving History
          </h2>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" className="btn-secondary btn-sm" onClick={handlePrint}>
            <Printer size={14} /> Print Report
          </button>
          <button type="button" className="btn-secondary btn-sm" onClick={onRefresh}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {history.length === 0 ? (
        <div
          style={{
            padding: 28,
            textAlign: "center",
            border: "1px dashed var(--border-cyan)",
            borderRadius: 10,
            color: "var(--text-muted)",
            fontSize: 13,
          }}
        >
          No problem diagnoses saved yet. Run a diagnosis from the{" "}
          <strong>3D Car Lab</strong> or click <strong>Log to History</strong> on any
          solution card.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {history.map((item) => {
            const docId = item._id || item.id;
            return (
              <div
                key={docId}
                className="fault-card-3d"
                style={{
                  borderColor: item.resolved ? "rgba(52, 211, 153, 0.45)" : undefined,
                }}
              >
                <div
                  className="mono"
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: 8,
                    fontSize: 12,
                  }}
                >
                  <span style={{ color: "var(--cyan)", fontWeight: 700 }}>
                    {item.year || ""} {item.carName || "Car"} {item.carModel || ""}{" "}
                    {item.mileageKm ? `· ${Number(item.mileageKm).toLocaleString()} km` : ""}
                  </span>
                  <span style={{ color: "var(--text-muted)" }}>
                    {item.createdAt ? new Date(item.createdAt).toLocaleString() : ""}
                  </span>
                </div>

                {item.symptoms?.length > 0 && (
                  <div style={{ marginTop: 8, fontSize: 12.5 }}>
                    <strong className="mono" style={{ color: "var(--amber)", fontSize: 11 }}>
                      SYMPTOMS:{" "}
                    </strong>
                    {item.symptoms.join(", ")}
                  </div>
                )}

                {item.customQuery && (
                  <div style={{ marginTop: 4, fontSize: 12.5 }}>
                    <strong className="mono" style={{ color: "var(--cyan)", fontSize: 11 }}>
                      QUERY:{" "}
                    </strong>
                    "{item.customQuery}"
                  </div>
                )}

                <div style={{ marginTop: 8, display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {(item.faults || []).map((f, idx) => (
                    <span
                      key={f.id || f.code || idx}
                      className="tool-chip mono"
                      style={{ fontSize: 11 }}
                    >
                      {f.id || f.code}: {f.title} ({f.repairCostRange})
                    </span>
                  ))}
                </div>

                <div className="card-actions mono" style={{ marginTop: 12 }}>
                  <button
                    type="button"
                    className={item.resolved ? "btn-secondary btn-sm" : "btn-primary btn-sm"}
                    onClick={() => onResolve(docId, !item.resolved)}
                  >
                    <CheckCircle2 size={14} />
                    {item.resolved ? "Solved ✓ (Reopen)" : "Mark Problem Solved"}
                  </button>
                  <button
                    type="button"
                    className="btn-secondary btn-sm"
                    style={{ color: "var(--rose)", borderColor: "rgba(251,113,133,0.35)" }}
                    onClick={() => onDelete(docId)}
                  >
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
