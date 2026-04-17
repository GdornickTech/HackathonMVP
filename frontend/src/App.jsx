import React, { useEffect, useMemo, useRef, useState } from "react";
import EmployeeCard from "./components/EmployeeCard.jsx";
import PeopleHands from "./assets/people-hands.svg";
import DecoNetwork from "./assets/deco-network.svg";
import DecoWarmConnect from "./assets/deco-warm-connect.svg";
import DecoHearts from "./assets/deco-hearts.svg";
import DecoPurpleStars from "./assets/deco-purple-stars.svg";
import DecoCollabPurple from "./assets/deco-collab-purple.svg";
import DecoWavePurple from "./assets/deco-wave-purple.svg";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export default function App() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);
  const [activeQuery, setActiveQuery] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [toast, setToast] = useState(null);
  const abortRef = useRef(null);

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError("");
    setSearched(true);
    setActiveQuery(trimmed);
    try {
      const res = await fetch(
        `${API_BASE}/search?query=${encodeURIComponent(trimmed)}`,
        { signal: controller.signal }
      );
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      const data = await res.json();
      setResults(data.results || []);
    } catch (err) {
      if (err?.name !== "AbortError") {
        setError(err.message || "Something went wrong");
        setResults([]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const filteredResults = useMemo(() => {
    const list = results || [];
    const sorted = [...list];
    sorted.sort((a, b) => {
      const sa = typeof a.score === "number" ? a.score : 0;
      const sb = typeof b.score === "number" ? b.score : 0;
      return sb - sa;
    });
    return sorted;
  }, [results]);

  return (
    <div className="app-shell">
      <div className="bg bg-live" aria-hidden="true">
        <div className="bg-gradient-base" />
        <div className="bg-mesh" />
        <div className="bg-noise" />
        <div className="bg-orbs">
          <span className="live-orb o1" />
          <span className="live-orb o2" />
          <span className="live-orb o3" />
          <span className="live-orb o4" />
          <span className="live-orb o5" />
        </div>
        <div className="bg-float-shapes">
          {["a", "b", "c", "d", "e", "f"].map((k, i) => (
            <span key={k} className="float-shape" style={{ ["--fi"]: i }} />
          ))}
        </div>
        <div className="bg-waves">
          <span className="wave w1" />
          <span className="wave w2" />
          <span className="wave w3" />
        </div>
        <img
          className="bg-deco bg-deco--wave-svg"
          src={DecoWavePurple}
          alt=""
        />
        <img className="bg-deco bg-deco--stars" src={DecoPurpleStars} alt="" />
        <img className="bg-deco bg-deco--collab" src={DecoCollabPurple} alt="" />
        <img className="bg-deco bg-deco--net" src={DecoNetwork} alt="" />
        <img className="bg-deco bg-deco--warm" src={DecoWarmConnect} alt="" />
        <img className="bg-deco bg-deco--hearts" src={DecoHearts} alt="" />
        <img className="bg-people" src={PeopleHands} alt="" />
        <div className="bg-sparkles">
          {Array.from({ length: 36 }).map((_, i) => (
            <span key={i} className="sparkle" style={{ ["--si"]: i }} />
          ))}
        </div>
        <div className="bg-ring bg-ring--1" />
        <div className="bg-ring bg-ring--2" />
      </div>

      <div className="app-container">
        <header className="hero">
          <div className="hero-badge">
            <span className="hero-badge-dot" />
            Talent intelligence
          </div>

          <div className="hero-brand">
            <div className="hero-copy">
              <h1 className="hero-headline">
                <span className="hero-headline-line1">Brain Of</span>
                <span className="hero-headline-line2">Techwave</span>
              </h1>
              <p className="hero-sub">
                Search your organization by skills, projects, similar hobbies —
                then connect with the right people in one flow.
              </p>
            </div>
          </div>

          <form className="search-dock" onSubmit={handleSearch}>
            <div className="search-dock-glow" aria-hidden="true" />
            <div className="search-dock-inner">
              <span className="search-icon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <path
                    d="M16.5 16.5 21 21"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <input
                type="text"
                className="search-input"
                placeholder="Try: “Who works on Java microservices?” or any keyword…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoComplete="off"
              />
              <button
                type="submit"
                className="search-submit"
                disabled={loading || !query.trim()}
              >
                <span className="search-submit-glow" />
                <span className="search-submit-label">
                  {loading ? "Searching…" : "Search"}
                </span>
              </button>
            </div>
            <p className="search-hint">
              Hit Search to load matches—use View profile or Schedule a meeting on
              each card.
            </p>
          </form>
        </header>

        {error && (
          <p className="status-message status-message--error">{error}</p>
        )}

        {!error && searched && !loading && results.length === 0 && (
          <p className="status-message">
            No matches yet—try a broader phrase or different keywords.
          </p>
        )}

        <div
          className={`results-grid ${filteredResults.length ? "has-results" : ""}`}
        >
          {loading &&
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="card skeleton" />
            ))}
          {!loading &&
            filteredResults.map((emp, idx) => (
              <EmployeeCard
                key={emp.empId ?? emp.name ?? idx}
                employee={emp}
                query={activeQuery}
                style={{ ["--stagger"]: idx }}
                onViewProfile={() => setSelectedEmployee(emp)}
                onScheduleMeeting={() =>
                  setToast({
                    type: "success",
                    message: "Meeting requested — we’ll follow up shortly.",
                  })
                }
              />
            ))}
        </div>
      </div>

      {selectedEmployee && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedEmployee(null)}
          role="presentation"
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <div className="modal-title">{selectedEmployee.name}</div>
                <div className="modal-subtitle">
                  ID: {selectedEmployee.empId ?? "—"}
                </div>
              </div>
              <button
                className="icon-btn"
                type="button"
                onClick={() => setSelectedEmployee(null)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <div className="modal-body">
              <div className="modal-row">
                <div className="modal-k">Skill set</div>
                <div className="modal-v">
                  {selectedEmployee.skillSet || "—"}
                </div>
              </div>
              <div className="modal-row">
                <div className="modal-k">Hobbies</div>
                <div className="modal-v">
                  {selectedEmployee.hobbie ?? selectedEmployee.hobby ?? "—"}
                </div>
              </div>
              <div className="modal-row">
                <div className="modal-k">Project</div>
                <div className="modal-v">{selectedEmployee.project || "—"}</div>
              </div>
              <div className="modal-row">
                <div className="modal-k">Description</div>
                <div className="modal-v">{selectedEmployee.projDesc || "—"}</div>
              </div>
              <div className="modal-row">
                <div className="modal-k">Employee status</div>
                <div className="modal-v">
                  {String(selectedEmployee.empStatus ?? "—")}
                </div>
              </div>
              <div className="modal-row">
                <div className="modal-k">Project status</div>
                <div className="modal-v">
                  {String(selectedEmployee.projStatus ?? "—")}
                </div>
              </div>
            </div>
            <div className="modal-actions">
              <button
                className="btn btn-secondary"
                type="button"
                onClick={() => setSelectedEmployee(null)}
              >
                Close
              </button>
              <button
                className="btn btn-primary"
                type="button"
                onClick={() => {
                  setSelectedEmployee(null);
                  setToast({
                    type: "success",
                    message: "Meeting requested — we’ll follow up shortly.",
                  });
                }}
              >
                Schedule meeting
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className={`toast ${toast.type || "info"}`}>
          <div className="toast-inner">
            <div className="toast-title">Techwave</div>
            <div className="toast-msg">{toast.message}</div>
          </div>
        </div>
      )}
    </div>
  );
}
