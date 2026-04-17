import React from "react";

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function Highlighted({ text, query }) {
  if (text === null || text === undefined || text === "") return null;
  const str = String(text);
  if (!query) return <>{str}</>;

  const regex = new RegExp(`(${escapeRegExp(query)})`, "gi");
  const parts = str.split(regex);
  const lowerQuery = query.toLowerCase();

  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === lowerQuery ? (
          <mark key={i}>{part}</mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

function formatStatus(value) {
  if (value === true) return "Active";
  if (value === false) return "Inactive";
  if (value === null || value === undefined || value === "") return "";
  return String(value);
}

function initials(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function EmployeeCard({
  employee,
  query,
  style,
  onViewProfile,
  onScheduleMeeting,
}) {
  const {
    name,
    empId,
    empStatus,
    skillSet,
    hobbie,
    hobby,
    project,
    projDesc,
    projStatus,
    score,
  } = employee || {};

  const skills = (skillSet || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const hobbieText = hobbie ?? hobby ?? "";
  const hobbies = String(hobbieText)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const queryLower = (query || "").toLowerCase();

  const empStatusLabel = formatStatus(empStatus);
  const projStatusLabel = formatStatus(projStatus);
  const isInactive =
    empStatus === false ||
    (typeof empStatus === "string" &&
      empStatus.toLowerCase().includes("inactive"));

  return (
    <article className="card card-premium" style={style}>
      <div className="card-glow" aria-hidden="true" />
      <div className="card-top">
        <div className="card-avatar" aria-hidden="true">
          {initials(name)}
        </div>
        <div className="card-top-text">
          <h3 className="card-name">{name}</h3>
          <div className="card-meta">
            {empId != null && empId !== "" && (
              <span className="card-meta-id">ID {empId}</span>
            )}
            {typeof score === "number" && (
              <span className="card-meta-score">Match {score}</span>
            )}
          </div>
        </div>
        {empStatusLabel && (
          <span className={`status-pill ${isInactive ? "inactive" : ""}`}>
            {empStatusLabel}
          </span>
        )}
      </div>

      {project && (
        <p className="card-project">
          <Highlighted text={project} query={query} />
        </p>
      )}

      <div className="card-field">
        <span className="field-label">Skills</span>
        <div className="tags">
          {skills.length === 0 && <span className="tag">—</span>}
          {skills.map((skill, i) => {
            const isMatch =
              queryLower && skill.toLowerCase().includes(queryLower);
            return (
              <span key={i} className={`tag ${isMatch ? "matched" : ""}`}>
                <Highlighted text={skill} query={query} />
              </span>
            );
          })}
        </div>
      </div>

      {hobbies.length > 0 && (
        <div className="card-field">
          <span className="field-label">Hobbies</span>
          <div className="tags">
            {hobbies.map((h, i) => {
              const isMatch =
                queryLower && h.toLowerCase().includes(queryLower);
              return (
                <span key={i} className={`tag tag-hobby ${isMatch ? "matched" : ""}`}>
                  <Highlighted text={h} query={query} />
                </span>
              );
            })}
          </div>
        </div>
      )}

      {projDesc && (
        <div className="card-field">
          <span className="field-label">About the work</span>
          <p className="card-desc">
            <Highlighted text={projDesc} query={query} />
          </p>
        </div>
      )}

      {projStatusLabel && (
        <div className="card-footer">
          <span className="field-label">Project status</span>
          <span className="footer-value">{projStatusLabel}</span>
        </div>
      )}

      <div className="card-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            if (typeof onViewProfile === "function") onViewProfile();
          }}
        >
          View profile
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            if (typeof onScheduleMeeting === "function") onScheduleMeeting();
          }}
        >
          Schedule a meeting
        </button>
      </div>
    </article>
  );
}
