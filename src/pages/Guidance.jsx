import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Compass, Play, Search, Sparkles } from "lucide-react";
import { toast } from "sonner";
import Navbar from "../components/Navbar";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import RoadmapTimeline from "../components/RoadmapTimeline";
import ProgressBar from "../components/ProgressBar";
import SkillTag from "../components/SkillTag";
import useFetch from "../hooks/useFetch";
import api from "../services/api";
import { student as mockStudent } from "../mockData/student";
import { analytics as mockAnalytics } from "../mockData/analytics";
import { GOALS, careerSuggestions, skillProgress, buildRoadmap } from "../mockData/guidance";
import {
  YOUTUBE_CHANNELS,
  findChannelsForQuery,
  getChannelsForGoal,
  getChannelsForSkills,
  ytSearchUrl,
} from "../mockData/youtubeChannels";
import { mergeProfile, writeProfileOverride } from "../utils/storage";

export default function Guidance({ onOpenSearch }) {
  const me = useFetch(() => api.get("/students/me").then((r) => r.data), mockStudent);
  const stats = useFetch(() => api.get("/analytics/me").then((r) => r.data), mockAnalytics);
  const [syncTick, setSyncTick] = useState(0);
  const [goal, setGoal] = useState("");
  const [custom, setCustom] = useState("");
  const [road, setRoad] = useState(null);
  const [busy, setBusy] = useState(false);
  const [suggest, setSuggest] = useState(null);

  // YouTube Hub state
  const [ytTab, setYtTab] = useState("role");
  const [ytQuery, setYtQuery] = useState("");

  useEffect(() => {
    const onProfile = () => setSyncTick((t) => t + 1);
    window.addEventListener("odna_profile_updated", onProfile);
    return () => window.removeEventListener("odna_profile_updated", onProfile);
  }, []);

  const profile = useMemo(
    () => mergeProfile(me.data || mockStudent),
    [me.data, syncTick] // eslint-disable-line react-hooks/exhaustive-deps
  );

  // Auto-generate roadmap for user's target role on initial load so the 3D roadmap shines immediately
  useEffect(() => {
    if (!road && profile?.goal_profession) {
      const initialGoal = profile.goal_profession;
      setGoal(GOALS.includes(initialGoal) ? initialGoal : "");
      setRoad(buildRoadmap(initialGoal));
    }
  }, [profile?.goal_profession]); // eslint-disable-line react-hooks/exhaustive-deps

  const generate = async (g) => {
    if (!g) return;
    setBusy(true);
    try {
      const { data } = await api.post("/guidance/path", { goal: g });
      setRoad(data);
    } catch {
      setRoad(buildRoadmap(g));
    }
    setBusy(false);
  };

  const decide = async () => {
    setBusy(true);
    try {
      const { data } = await api.get("/guidance/suggestions");
      setSuggest(data);
    } catch {
      setSuggest(careerSuggestions);
    }
    setBusy(false);
  };

  const choose = async (career) => {
    setGoal(career);
    writeProfileOverride({ ...profile, goal_profession: career });
    try {
      await api.put("/students/me", { ...profile, goal_profession: career });
    } catch {
      /* demo mode */
    }
    toast.success(`Goal updated to ${career}`);
    generate(career);
  };

  const weak = useMemo(() => {
    const owned = new Set((profile?.skills || []).map((s) => s.toLowerCase()));
    return (stats.data?.skill_gaps || []).map((g) => g.skill).filter((s) => !owned.has(s.toLowerCase())).slice(0, 5);
  }, [stats.data, profile]);

  const activeGoal = road?.goal || custom.trim() || goal || profile?.goal_profession || "Full-stack Developer";

  const ytRecommendations = useMemo(() => {
    if (ytQuery.trim()) return findChannelsForQuery(ytQuery, 9);
    if (ytTab === "gaps") return getChannelsForSkills(weak, 6);
    if (ytTab === "all") return YOUTUBE_CHANNELS.slice(0, 12);
    return getChannelsForGoal(activeGoal, 6);
  }, [ytTab, ytQuery, activeGoal, weak]);

  if (me.loading) return <><Navbar onOpenSearch={onOpenSearch} /><Loader /></>;
  if (me.error) return <><Navbar onOpenSearch={onOpenSearch} /><main className="container"><ErrorMessage message={me.error} onRetry={me.refetch} /></main></>;

  const chosen = custom.trim() || goal;

  return (
    <>
      <Navbar onOpenSearch={onOpenSearch} />
      <main className="container">
        <div className="page-head">
          <div>
            <h1>Career Guidance &amp; 3D Roadmaps</h1>
            <p>Explore interactive 3D milestone journeys and verified YouTube channels tailored to upgrade your skills.</p>
          </div>
        </div>

        <div className="detail-grid" style={{ marginTop: 0 }}>
          <div className="stack-lg">
            <section className="surface-card stack">
              <div className="row-between">
                <h2>1. Choose a target role</h2>
                <Compass size={18} style={{ color: "var(--primary)" }} aria-hidden="true" />
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label htmlFor="goal-select">Career tracks</label>
                <select
                  id="goal-select"
                  value={goal}
                  onChange={(e) => {
                    const val = e.target.value;
                    setGoal(val);
                    setCustom("");
                    if (val) generate(val);
                  }}
                >
                  <option value="">Select a profession</option>
                  {GOALS.map((g) => <option key={g}>{g}</option>)}
                </select>
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label htmlFor="custom-goal">Or specify a custom role</label>
                <input
                  id="custom-goal"
                  placeholder="e.g. Distributed Systems Engineer"
                  value={custom}
                  onChange={(e) => setCustom(e.target.value)}
                />
              </div>
              <div className="row-inline" style={{ flexWrap: "wrap" }}>
                <button type="button" className="btn btn-primary btn-3d" disabled={!chosen || busy} onClick={() => generate(chosen)}>
                  <span className="btn-3d-sheen" aria-hidden="true" />
                  <span className="btn-3d-inner">
                    <Sparkles size={14} /> {busy ? "Generating…" : "Generate 3D Roadmap"}
                  </span>
                </button>
                <button type="button" className="btn btn-outline btn-3d" disabled={busy} onClick={decide}>
                  <span className="btn-3d-sheen" aria-hidden="true" />
                  <span className="btn-3d-inner">Help me decide</span>
                </button>
              </div>
            </section>

            {suggest && (
              <section className="surface-card stack">
                <div className="row-between">
                  <h2>Career comparison</h2>
                  <span className="muted" style={{ fontSize: "0.76rem" }}>{suggest.length} roles evaluated</span>
                </div>
                <div className="opp-grid">
                  {suggest.map((s) => (
                    <div key={s.career} className="surface-subtle stack">
                      <div className="row-between">
                        <strong style={{ fontSize: "0.94rem" }}>{s.career}</strong>
                        <span className="tabular-nums" style={{ color: "var(--primary)", fontSize: "0.82rem", fontWeight: 600 }}>
                          {s.fit}% fit
                        </span>
                      </div>
                      <ProgressBar value={s.fit} />
                      <p className="muted" style={{ fontSize: "0.82rem" }}>{s.why}</p>
                      <div style={{ marginTop: "auto" }}>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => choose(s.career)}>
                          Choose this goal
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          <div className="stack-lg">
            <section className="surface-card stack">
              <h2>Profile snapshot</h2>
              <div>
                <p className="muted" style={{ fontSize: "0.78rem", marginBottom: 6 }}>Interests</p>
                <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)" }}>
                  {(profile.interests || []).join(" · ") || "Not added"}
                </p>
              </div>
              <hr className="divider" />
              <div>
                <p className="muted" style={{ fontSize: "0.78rem", marginBottom: 8 }}>Current skills ({(profile.skills || []).length})</p>
                <div className="tags">{(profile.skills || []).map((s) => <SkillTag key={s} name={s} />)}</div>
              </div>
              <hr className="divider" />
              <div>
                <p className="muted" style={{ fontSize: "0.78rem", marginBottom: 8 }}>Priority gaps to upgrade</p>
                <div className="tags">
                  {weak.map((s) => (
                    <a
                      key={s}
                      href={ytSearchUrl(`${s} full tutorial course`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="dna-skill-chip gap"
                      style={{ textDecoration: "none" }}
                    >
                      <Play size={10} /> {s}
                    </a>
                  ))}
                </div>
              </div>
            </section>

            <section className="surface-card stack">
              <h2>Skill progression</h2>
              {skillProgress.map((p) => (
                <ProgressBar key={p.skill} label={`${p.skill}: ${p.before}% to ${p.after}%`} value={p.after} />
              ))}
              <p className="muted" style={{ fontSize: "0.78rem" }}>Updated as you complete milestones &amp; verified opportunities.</p>
            </section>
          </div>
        </div>

        {/* 3D Animated Roadmap */}
        {road && (
          <section className="stack" style={{ marginTop: 34 }}>
            <div className="row-between" style={{ flexWrap: "wrap", gap: 8 }}>
              <h2>2. Interactive 3D Roadmap to {road.goal}</h2>
              <span className="muted" style={{ fontSize: "0.78rem" }}>Hover stage to tilt in 3D · switch between 3D Path, 3D Deck &amp; Timeline</span>
            </div>
            <RoadmapTimeline
              milestones={road.milestones}
              goalKey={road.goal}
              onSkillAdded={() => setSyncTick((t) => t + 1)}
            />
          </section>
        )}

        {/* Verified YouTube Learning Hub */}
        <section className="surface-card stack-lg" style={{ marginTop: 34 }}>
          <div className="row-between" style={{ flexWrap: "wrap", gap: 12 }}>
            <div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 7, color: "#ef4444", fontSize: "0.78rem", fontWeight: 700, marginBottom: 4 }}>
                <span className="yt-play-badge" style={{ width: 22, height: 16 }}><Play size={10} fill="currentColor" /></span> Verified YouTube Channels
              </div>
              <h2>3. YouTube Channels to Upgrade Your Skills</h2>
              <p className="muted" style={{ fontSize: "0.82rem", marginTop: 3 }}>
                Hand-picked top educators matched to <strong>{activeGoal}</strong>, your skill gaps, or any skill you search.
              </p>
            </div>

            <div className="theme-mode-tabs" role="tablist" aria-label="YouTube channel filter">
              {[
                ["role", "For Your Role"],
                ["gaps", "Skill Gaps"],
                ["all", "All Channels"],
              ].map(([id, label]) => {
                const act = ytTab === id && !ytQuery.trim();
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={act}
                    className={`theme-mode-tab ${act ? "active" : ""}`}
                    onClick={() => {
                      setYtTab(id);
                      setYtQuery("");
                    }}
                  >
                    {act && (
                      <motion.span
                        layoutId="yt-filter-pill"
                        className="theme-mode-pill"
                        transition={{ type: "spring", stiffness: 460, damping: 34 }}
                      />
                    )}
                    <span style={{ position: "relative", zIndex: 1 }}>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search bar with live YouTube fallback */}
          <div className="row-inline" style={{ flexWrap: "wrap", gap: 10 }}>
            <div className="toolbar-search" style={{ flex: "1 1 260px" }}>
              <Search size={15} aria-hidden="true" />
              <input
                className="input"
                type="search"
                placeholder="Search any skill (e.g. React, Docker, PyTorch, Figma, DSA)…"
                value={ytQuery}
                onChange={(e) => setYtQuery(e.target.value)}
                aria-label="Search YouTube channels by skill"
              />
            </div>
            <a
              href={ytSearchUrl(`${ytQuery.trim() || activeGoal} full tutorial course`)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-sm btn-3d"
            >
              <span className="btn-3d-sheen" aria-hidden="true" />
              <span className="btn-3d-inner">
                <Play size={13} /> Search YouTube for “{ytQuery.trim() || activeGoal}”
              </span>
            </a>
          </div>

          {ytRecommendations.length ? (
            <div className="yt-channel-grid">
              {ytRecommendations.map((ch) => (
                <motion.div
                  key={ch.name}
                  className="yt-channel-card"
                  whileHover={{ y: -4 }}
                  transition={{ type: "spring", stiffness: 320, damping: 24 }}
                >
                  <div className="row-between">
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span className="yt-play-badge lg"><Play size={15} fill="currentColor" /></span>
                      <div>
                        <strong style={{ display: "block", fontSize: "0.94rem" }}>{ch.name}</strong>
                        <span className="muted" style={{ fontSize: "0.72rem" }}>{ch.handle} · {ch.level}</span>
                      </div>
                    </div>
                  </div>
                  <span className="yt-focus-tag">{ch.focus}</span>
                  <p className="muted" style={{ fontSize: "0.8rem", lineHeight: 1.5 }}>{ch.why}</p>
                  <p style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                    <strong>Watch first:</strong> {ch.playlist}
                  </p>
                  <div className="row-inline" style={{ marginTop: "auto", paddingTop: 6, gap: 8 }}>
                    <a
                      href={ch.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline btn-sm"
                      style={{ flex: 1, justifyContent: "center" }}
                    >
                      Open channel <ArrowUpRight size={13} />
                    </a>
                    <a
                      href={ytSearchUrl(`${ch.name} ${ytQuery.trim() || weak[0] || activeGoal}`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ghost btn-sm"
                      title="Search targeted videos on this channel"
                    >
                      <Search size={13} />
                    </a>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="surface-subtle" style={{ textAlign: "center", padding: 28 }}>
              <p className="muted" style={{ marginBottom: 10 }}>
                No curated match for “{ytQuery}” — launch a direct YouTube search instead.
              </p>
              <a
                href={ytSearchUrl(`${ytQuery} full course tutorial`)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-sm"
              >
                <Play size={13} /> Search YouTube for “{ytQuery}”
              </a>
            </div>
          )}
        </section>
      </main>
    </>
  );
}
