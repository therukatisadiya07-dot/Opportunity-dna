import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  Box,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Layers,
  List,
  Play,
  Plus,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import ProgressBar from "./ProgressBar";
import { findChannelsForQuery, ytSearchUrl } from "../mockData/youtubeChannels";
import { mergeProfile, writeProfileOverride } from "../utils/storage";

const PROGRESS_KEY = "odna_roadmap_progress";

function readProgress(goalKey) {
  try {
    const map = JSON.parse(localStorage.getItem(PROGRESS_KEY) || "{}");
    return Array.isArray(map[goalKey]) ? map[goalKey] : [];
  } catch {
    return [];
  }
}

export default function RoadmapTimeline({ milestones = [], goalKey = "default", onSkillAdded }) {
  const [view, setView] = useState("path3d");
  const [activeIdx, setActiveIdx] = useState(0);
  const [doneIndices, setDoneIndices] = useState(() => readProgress(goalKey));
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const stageRef = useRef(null);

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
    if (next.includes(idx)) {
      toast.success(`Milestone ${idx + 1} completed!`);
    }
  };

  const addSkillToDna = (skill) => {
    const prof = mergeProfile({});
    const curr = prof?.skills || [];
    if (curr.some((s) => s.toLowerCase() === skill.toLowerCase())) {
      toast.info(`"${skill}" is already on your 3D Skill-DNA`);
      return;
    }
    writeProfileOverride({ ...prof, skills: [...curr, skill] });
    toast.success(`Added "${skill}" to your Profile & 3D Skill-DNA`);
    onSkillAdded?.(skill);
  };

  const onStageMove = (e) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -(py * 6), ry: px * 7 });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  const active = milestones[activeIdx] || milestones[0];
  const progressPct = Math.round((doneIndices.length / Math.max(1, milestones.length)) * 100);

  // Curated real YouTube channels matching the currently selected stage's skills & topic
  const stageChannels = useMemo(() => {
    if (!active) return [];
    const hit = findChannelsForQuery(active.ytTopic || active.skills?.[0] || goalKey, 3);
    if (hit.length >= 2) return hit;
    return findChannelsForQuery(goalKey, 3);
  }, [active, goalKey]);

  if (!milestones.length) return null;

  return (
    <div className="roadmap-flow">
      <div className="surface-card" style={{ padding: "14px 18px" }}>
        <ProgressBar
          label={`Roadmap progress (${doneIndices.length} of ${milestones.length} milestones completed)`}
          value={progressPct}
        />
      </div>

      <div className="row-between" style={{ flexWrap: "wrap", gap: 10 }}>
        <span className="muted" style={{ fontSize: "0.8rem" }}>
          Move across the 3D journey, inspect deliverables, add skills straight to your DNA, or watch recommended YouTube channels.
        </span>
        <div className="theme-mode-tabs" role="tablist" aria-label="Roadmap view mode">
          {[
            ["path3d", "3D Path", Box],
            ["orbit", "3D Deck", Layers],
            ["timeline", "Timeline", List],
          ].map(([id, label, Icon]) => {
            const isAct = view === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isAct}
                className={`theme-mode-tab ${isAct ? "active" : ""}`}
                onClick={() => setView(id)}
                style={{ display: "inline-flex", alignItems: "center", gap: 5 }}
              >
                {isAct && (
                  <motion.span
                    layoutId="roadmap-view-pill"
                    className="theme-mode-pill"
                    transition={{ type: "spring", stiffness: 460, damping: 34 }}
                  />
                )}
                <Icon size={12} style={{ position: "relative", zIndex: 1 }} />
                <span style={{ position: "relative", zIndex: 1 }}>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Creative 3D Perspective Winding Highway */}
      {view === "path3d" && (
        <div
          ref={stageRef}
          className="rm3d-stage"
          onMouseMove={onStageMove}
          onMouseLeave={resetTilt}
        >
          <div
            className="rm3d-scene"
            style={{
              transform: `rotateX(${10 + tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }}
          >
            {/* Glowing depth grid floor */}
            <div className="rm3d-grid-floor" aria-hidden="true" />

            {/* Animated S-curve winding energy highway */}
            <svg
              className="rm3d-highway-svg"
              viewBox="0 0 1000 180"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="rmRoadGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.25" />
                  <stop offset="50%" stopColor="var(--primary)" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="var(--good)" stopOpacity="0.8" />
                </linearGradient>
              </defs>
              <path
                d="M 40 90 C 190 12, 310 168, 500 90 S 810 12, 960 90"
                fill="none"
                stroke="var(--border-strong)"
                strokeWidth="12"
                strokeLinecap="round"
                opacity="0.35"
              />
              <motion.path
                d="M 40 90 C 190 12, 310 168, 500 90 S 810 12, 960 90"
                fill="none"
                stroke="url(#rmRoadGrad)"
                strokeWidth="4"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
              />
              <path
                d="M 40 90 C 190 12, 310 168, 500 90 S 810 12, 960 90"
                fill="none"
                stroke="var(--primary)"
                strokeWidth="2.5"
                strokeDasharray="10 22"
                strokeLinecap="round"
                className="rm3d-pulse-line"
              />
            </svg>

            {/* Elevated 3D Milestone Islands */}
            <div className="rm3d-islands">
              {milestones.map((m, i) => {
                const isSelected = i === activeIdx;
                const isDone = doneIndices.includes(i);
                const liftY = i % 2 === 0 ? -18 : 18;
                return (
                  <motion.button
                    key={`${m.title}-${i}`}
                    type="button"
                    className={`rm3d-island ${isSelected ? "active" : ""} ${isDone ? "done" : ""}`}
                    onClick={() => setActiveIdx(i)}
                    initial={{ opacity: 0, y: liftY + 26, scale: 0.9 }}
                    animate={{
                      opacity: 1,
                      y: isSelected ? liftY - 10 : liftY,
                      scale: isSelected ? 1.05 : 1,
                    }}
                    whileHover={{ y: liftY - 14, scale: 1.06 }}
                    transition={{ type: "spring", stiffness: 280, damping: 22, delay: i * 0.05 }}
                    aria-pressed={isSelected}
                  >
                    <div className="rm3d-island-top">
                      <span className="rm3d-badge">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {isDone ? (
                        <CheckCircle2 size={16} style={{ color: "var(--good)" }} />
                      ) : (
                        <Circle size={15} style={{ color: "var(--muted)", opacity: 0.5 }} />
                      )}
                    </div>
                    <strong className="rm3d-title">{m.title}</strong>
                    <span className="rm3d-weeks">{m.weeks}</span>
                    <span className="rm3d-meta">
                      {m.skills.length} skills · {m.opportunity_types.join(", ")}
                    </span>
                    <span className="rm3d-pedestal" aria-hidden="true" />
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 3D Orbit Deck Carousel */}
      {view === "orbit" && (
        <div className="rm3d-deck-wrap">
          <button
            type="button"
            className="btn btn-outline btn-sm rm3d-deck-nav"
            onClick={() => setActiveIdx((i) => (i - 1 + milestones.length) % milestones.length)}
            aria-label="Previous milestone"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="rm3d-deck-stage">
            {milestones.map((m, i) => {
              const offset = i - activeIdx;
              const abs = Math.abs(offset);
              const isSelected = offset === 0;
              const isDone = doneIndices.includes(i);
              return (
                <motion.button
                  key={`${m.title}-${i}`}
                  type="button"
                  className={`rm3d-deck-card ${isSelected ? "active" : ""} ${isDone ? "done" : ""}`}
                  onClick={() => setActiveIdx(i)}
                  animate={{
                    x: offset * 170,
                    z: -abs * 110,
                    rotateY: offset * -20,
                    scale: Math.max(0.72, 1 - abs * 0.14),
                    opacity: abs > 2 ? 0 : 1 - abs * 0.25,
                  }}
                  transition={{ type: "spring", stiffness: 260, damping: 24 }}
                  style={{ zIndex: 10 - abs }}
                >
                  <div className="rm3d-island-top">
                    <span className="rm3d-badge">Stage {i + 1} · {m.weeks}</span>
                    {isDone && <CheckCircle2 size={16} style={{ color: "var(--good)" }} />}
                  </div>
                  <strong style={{ fontSize: "1.1rem", lineHeight: 1.25 }}>{m.title}</strong>
                  {m.deliverable && (
                    <p className="muted" style={{ fontSize: "0.8rem", lineHeight: 1.45 }}>
                      {m.deliverable}
                    </p>
                  )}
                  <span className="rm3d-meta" style={{ marginTop: "auto" }}>
                    {m.skills.slice(0, 3).join(" · ")}
                    {m.skills.length > 3 ? ` +${m.skills.length - 3}` : ""}
                  </span>
                </motion.button>
              );
            })}
          </div>

          <button
            type="button"
            className="btn btn-outline btn-sm rm3d-deck-nav"
            onClick={() => setActiveIdx((i) => (i + 1) % milestones.length)}
            aria-label="Next milestone"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* Classic Vertical Timeline */}
      {view === "timeline" && (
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
                <div className="surface-card stack" onClick={() => setActiveIdx(i)} style={{ cursor: "pointer" }}>
                  <div className="row-between">
                    <h3>{i + 1}. {m.title}</h3>
                    <div className="row-inline">
                      <span className="muted tabular-nums" style={{ fontSize: "0.78rem" }}>{m.weeks}</span>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleDone(i);
                        }}
                      >
                        {isDone ? "Completed" : "Mark done"}
                      </button>
                    </div>
                  </div>
                  {m.deliverable && <p className="muted" style={{ fontSize: "0.84rem" }}>Deliverable: {m.deliverable}</p>}
                  <div className="tags">
                    {m.skills.map((s) => (
                      <a
                        key={s}
                        href={ytSearchUrl(`${s} full tutorial`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="dna-skill-chip"
                        style={{ textDecoration: "none" }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Play size={10} /> {s}
                      </a>
                    ))}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {/* Selected Milestone Deep Inspector + Curated YouTube Channels */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${goalKey}-${activeIdx}`}
          className="surface-card stack-lg"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="row-between" style={{ flexWrap: "wrap", gap: 12 }}>
            <div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--primary)", fontSize: "0.75rem", fontWeight: 600, marginBottom: 4 }}>
                <Sparkles size={13} /> Stage {activeIdx + 1} of {milestones.length} · {active.weeks}
              </div>
              <h3 style={{ fontSize: "1.22rem" }}>{active.title}</h3>
            </div>
            <button
              type="button"
              className={`btn btn-sm btn-3d ${doneIndices.includes(activeIdx) ? "btn-primary" : "btn-outline"}`}
              onClick={() => toggleDone(activeIdx)}
            >
              <span className="btn-3d-sheen" aria-hidden="true" />
              <span className="btn-3d-inner">
                <CheckCircle2 size={14} aria-hidden="true" />
                {doneIndices.includes(activeIdx) ? "Completed" : "Mark milestone complete"}
              </span>
            </button>
          </div>

          {active.deliverable && (
            <div className="rm-deliverable-box">
              <strong style={{ fontSize: "0.78rem", textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--primary)" }}>
                Hands-on Milestone Deliverable
              </strong>
              <p style={{ fontSize: "0.88rem", marginTop: 4 }}>{active.deliverable}</p>
            </div>
          )}

          <div>
            <p className="muted" style={{ fontSize: "0.78rem", marginBottom: 8 }}>
              Skills for this stage — click <strong style={{ color: "var(--text)" }}>+</strong> to add to your 3D Skill-DNA or <strong style={{ color: "var(--text)" }}>YT</strong> to learn immediately
            </p>
            <div className="tags" style={{ gap: 8 }}>
              {active.skills.map((s) => (
                <div className="rm-skill-pill-group" key={s}>
                  <span>{s}</span>
                  <button type="button" onClick={() => addSkillToDna(s)} title={`Add ${s} to 3D Skill-DNA`} aria-label={`Add ${s} to 3D Skill-DNA`}>
                    <Plus size={11} />
                  </button>
                  <a
                    href={ytSearchUrl(`${s} full course tutorial`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`Search YouTube for ${s}`}
                    aria-label={`Search YouTube for ${s}`}
                  >
                    <Play size={10} />
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Stage-specific YouTube Channel Picks */}
          <div className="stack" style={{ paddingTop: 12, borderTop: "1px solid var(--border)" }}>
            <div className="row-between" style={{ flexWrap: "wrap", gap: 8 }}>
              <strong style={{ fontSize: "0.88rem" }}>Recommended YouTube channels for Stage {activeIdx + 1}</strong>
              <a
                href={ytSearchUrl(active.ytTopic || `${goalKey} ${active.title}`)}
                target="_blank"
                rel="noopener noreferrer"
                className="msg-action"
                style={{ color: "var(--primary)", fontWeight: 600 }}
              >
                Search topic on YouTube <ArrowUpRight size={12} />
              </a>
            </div>
            <div className="yt-grid-compact">
              {stageChannels.map((ch) => (
                <a
                  key={ch.name}
                  href={ch.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="yt-mini-card"
                >
                  <div className="row-between">
                    <span className="yt-play-badge"><Play size={12} fill="currentColor" /></span>
                    <ArrowUpRight size={14} style={{ color: "var(--muted)" }} />
                  </div>
                  <strong style={{ fontSize: "0.88rem" }}>{ch.name}</strong>
                  <span className="muted" style={{ fontSize: "0.74rem" }}>{ch.focus} · {ch.level}</span>
                </a>
              ))}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
