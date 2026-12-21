import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Circle } from "lucide-react";
import SkillTag from "./SkillTag";
import ProgressBar from "./ProgressBar";

const PROGRESS_KEY = "odna_roadmap_progress";

function readProgress(goalKey) {
  try {
    const map = JSON.parse(localStorage.getItem(PROGRESS_KEY) || "{}");
    return Array.isArray(map[goalKey]) ? map[goalKey] : [];
  } catch {
    return [];
  }
}

export default function RoadmapTimeline({ milestones = [], goalKey = "default" }) {
  const [view, setView] = useState("map");
  const [activeIdx, setActiveIdx] = useState(0);
  const [doneIndices, setDoneIndices] = useState(() => readProgress(goalKey));

  useEffect(() => {
    setDoneIndices(readProgress(goalKey));
    setActiveIdx(0);
  }, [goalKey]);

  const toggleDone = (idx) => {
    const next = doneIndices.includes(idx)
      ? doneIndices.filter((i) => i !== idx)
      : [...doneIndices, idx];
    setDoneIndices(next);
    try {
      const map = JSON.parse(localStorage.getItem(PROGRESS_KEY) || "{}");
      map[goalKey] = next;
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
    } catch {
      /* ignore */
    }
  };

  if (!milestones.length) return null;
  const active = milestones[activeIdx] || milestones[0];
  const progressPct = Math.round((doneIndices.length / milestones.length) * 100);

  return (
    <div className="roadmap-flow">
      <div className="surface-card" style={{ padding: "14px 18px" }}>
        <ProgressBar
          label={`Roadmap progress (${doneIndices.length} of ${milestones.length} milestones completed)`}
          value={progressPct}
        />
      </div>

      <div className="row-between">
        <span className="muted" style={{ fontSize: "0.8rem" }}>
          Select any milestone to inspect required skills or mark it completed.
        </span>
        <div className="chips" style={{ padding: 3 }} role="tablist" aria-label="Roadmap view mode">
          <button
            type="button"
            role="tab"
            aria-selected={view === "map"}
            className={`chip ${view === "map" ? "active" : ""}`}
            onClick={() => setView("map")}
          >
            Interactive map
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === "timeline"}
            className={`chip ${view === "timeline" ? "active" : ""}`}
            onClick={() => setView("timeline")}
          >
            Timeline
          </button>
        </div>
      </div>

      {view === "map" ? (
        <div className="stack">
          <div className="roadmap-canvas">
            <div
              className="roadmap-nodes"
              style={{ gridTemplateColumns: `repeat(${Math.min(milestones.length, 4)}, minmax(190px, 1fr))` }}
            >
              {milestones.map((m, i) => {
                const isSelected = i === activeIdx;
                const isDone = doneIndices.includes(i);
                return (
                  <button
                    key={i}
                    type="button"
                    className={`roadmap-node ${isSelected ? "active" : ""}`}
                    onClick={() => setActiveIdx(i)}
                    aria-pressed={isSelected}
                  >
                    <div className="row-between" style={{ width: "100%" }}>
                      <span className="roadmap-node-index">
                        {String(i + 1).padStart(2, "0")} · {m.weeks}
                      </span>
                      {isDone ? (
                        <CheckCircle2 size={14} style={{ color: "var(--good)" }} aria-label="Completed" />
                      ) : (
                        <Circle size={14} style={{ color: "var(--muted)", opacity: 0.45 }} aria-hidden="true" />
                      )}
                    </div>
                    <strong style={{ fontSize: "0.94rem", color: "var(--text)" }}>{m.title}</strong>
                    <span className="muted" style={{ fontSize: "0.76rem", marginTop: "auto" }}>
                      {m.skills.length} skill{m.skills.length === 1 ? "" : "s"} · {m.opportunity_types.join(", ")}
                    </span>
                    {i < milestones.length - 1 && <span className="roadmap-connector" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeIdx}
              className="surface-card stack"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="row-between">
                <div>
                  <h3>Stage {activeIdx + 1}: {active.title}</h3>
                  <span className="muted tabular-nums" style={{ fontSize: "0.78rem" }}>{active.weeks}</span>
                </div>
                <button
                  type="button"
                  className={`btn btn-sm ${doneIndices.includes(activeIdx) ? "btn-primary" : "btn-outline"}`}
                  onClick={() => toggleDone(activeIdx)}
                >
                  {doneIndices.includes(activeIdx) ? (
                    <>
                      <CheckCircle2 size={14} aria-hidden="true" />
                      Completed
                    </>
                  ) : (
                    "Mark milestone complete"
                  )}
                </button>
              </div>
              <div>
                <p className="muted" style={{ fontSize: "0.78rem", marginBottom: 8 }}>Skills to develop</p>
                <div className="tags">{active.skills.map((s) => <SkillTag key={s} name={s} />)}</div>
              </div>
              <p className="muted" style={{ fontSize: "0.84rem" }}>
                Recommended opportunity types:{" "}
                <strong style={{ color: "var(--text-secondary)", fontWeight: 500 }}>
                  {active.opportunity_types.join(", ")}
                </strong>
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      ) : (
        <ol className="timeline">
          {milestones.map((m, i) => {
            const isDone = doneIndices.includes(i);
            return (
              <li key={i}>
                <span
                  className="timeline-node-marker"
                  style={{ background: isDone ? "var(--good)" : "var(--bg)", borderColor: isDone ? "var(--good)" : "var(--primary)" }}
                  aria-hidden="true"
                />
                <div className="surface-card stack">
                  <div className="row-between">
                    <h3>{i + 1}. {m.title}</h3>
                    <div className="row-inline">
                      <span className="muted tabular-nums" style={{ fontSize: "0.78rem" }}>{m.weeks}</span>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => toggleDone(i)}
                      >
                        {isDone ? "Completed" : "Mark done"}
                      </button>
                    </div>
                  </div>
                  <div className="tags">{m.skills.map((s) => <SkillTag key={s} name={s} />)}</div>
                  <p className="muted" style={{ fontSize: "0.82rem" }}>Recommended: {m.opportunity_types.join(", ")}</p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
