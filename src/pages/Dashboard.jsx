import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  List,
  Plus,
  Search,
  X,
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import Navbar from "../components/Navbar";
import CategoryChips, { CATEGORIES } from "../components/CategoryChips";
import OpportunityCard from "../components/OpportunityCard";
import DeadlineItem from "../components/DeadlineItem";
import ErrorMessage from "../components/ErrorMessage";
import ErrorBoundary from "../components/ErrorBoundary";
import AnimatedNumber from "../components/AnimatedNumber";
import ProgressBar from "../components/ProgressBar";
import { DashboardSkeleton } from "../components/Skeleton";
import { MagneticWrap, SpotlightCard } from "../components/MotionPrimitives";
import useFetch from "../hooks/useFetch";
import api from "../services/api";
import { opportunities as mockOpps } from "../mockData/opportunities";
import { student as mockStudent } from "../mockData/student";
import { analytics as mockAnalytics } from "../mockData/analytics";
import { daysLeft, formatDate } from "../utils/date";
import {
  enrichOpportunityWithSkills,
  mergeProfile,
  readSavedIds,
  readStatuses,
  writeProfileOverride,
} from "../utils/storage";

const SkillDnaScene = lazy(() => import("../components/SkillDnaScene"));

export default function Dashboard({ onOpenSearch }) {
  const [params] = useSearchParams();
  const initialCat = CATEGORIES.includes(params.get("category")) ? params.get("category") : "All";

  const [category, setCategory] = useState(initialCat);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("match");
  const [trustOnly, setTrustOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [showExpired, setShowExpired] = useState(false);
  const [layout, setLayout] = useState("grid");
  const [expandLearn, setExpandLearn] = useState(true);

  // Live local persistence & cross-view sync
  const [syncTick, setSyncTick] = useState(0);
  const [savedIds, setSavedIds] = useState(() => readSavedIds());
  const [statuses, setStatuses] = useState(() => readStatuses());
  const [skillInput, setSkillInput] = useState("");
  const [selectedSkill, setSelectedSkill] = useState("");
  const [newestSkill, setNewestSkill] = useState("");

  useEffect(() => {
    const onProfile = () => setSyncTick((t) => t + 1);
    const onSaved = () => setSavedIds(readSavedIds());
    const onStatus = () => setStatuses(readStatuses());
    window.addEventListener("odna_profile_updated", onProfile);
    window.addEventListener("odna_saved_updated", onSaved);
    window.addEventListener("odna_status_updated", onStatus);
    return () => {
      window.removeEventListener("odna_profile_updated", onProfile);
      window.removeEventListener("odna_saved_updated", onSaved);
      window.removeEventListener("odna_status_updated", onStatus);
    };
  }, []);

  useEffect(() => {
    if (!newestSkill) return undefined;
    const timer = setTimeout(() => setNewestSkill(""), 3400);
    return () => clearTimeout(timer);
  }, [newestSkill]);

  const opps = useFetch(() => api.get("/match/me").then((r) => r.data), mockOpps);
  const me = useFetch(() => api.get("/students/me").then((r) => r.data), mockStudent);
  const stats = useFetch(() => api.get("/analytics/me").then((r) => r.data), mockAnalytics);

  const mergedProfile = useMemo(
    () => mergeProfile(me.data || mockStudent),
    [me.data, syncTick] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const skills = useMemo(() => mergedProfile?.skills || [], [mergedProfile]);

  const enrichedOpps = useMemo(
    () => (opps.data || []).map((o) => enrichOpportunityWithSkills(o, skills)),
    [opps.data, skills]
  );

  const allTrusted = useMemo(
    () => enrichedOpps.filter((o) => (o.trust_score ?? 100) >= 40),
    [enrichedOpps]
  );

  const active = useMemo(
    () => allTrusted.filter((o) => daysLeft(o.deadline) >= 0),
    [allTrusted]
  );

  const expiredCount = useMemo(
    () => allTrusted.filter((o) => daysLeft(o.deadline) < 0).length,
    [allTrusted]
  );

  const sourcePool = showExpired ? allTrusted : active;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sourcePool
      .filter((o) => category === "All" || o.type === category)
      .filter((o) => !trustOnly || (o.trust_score ?? 0) >= 85)
      .filter((o) => !savedOnly || savedIds.includes(String(o.opportunity_id)))
      .filter((o) => !q || `${o.title} ${o.organization} ${o.location || ""}`.toLowerCase().includes(q))
      .sort((a, b) =>
        sort === "match"
          ? b.match_score - a.match_score
          : sort === "trust"
          ? (b.trust_score ?? 0) - (a.trust_score ?? 0)
          : new Date(a.deadline) - new Date(b.deadline)
      );
  }, [sourcePool, category, query, sort, trustOnly, savedOnly, savedIds]);

  const upcoming = useMemo(
    () => [...active].sort((a, b) => new Date(a.deadline) - new Date(b.deadline)).slice(0, 5),
    [active]
  );

  const avgMatch = useMemo(() => {
    if (!active.length) return 0;
    return Math.round(active.reduce((sum, o) => sum + (o.match_score || 0), 0) / active.length);
  }, [active]);

  // Compute live skill gaps across active opportunities so adding a skill updates the 3D helix immediately
  const liveSkillGaps = useMemo(() => {
    const ownedLower = new Set(skills.map((s) => s.toLowerCase()));
    const counts = new Map();
    active.forEach((o) => {
      (o.missing_skills || []).forEach((ms) => {
        const key = String(ms).trim();
        if (!key || ownedLower.has(key.toLowerCase())) return;
        const prev = counts.get(key.toLowerCase()) || { skill: key, count: 0 };
        prev.count += 1;
        counts.set(key.toLowerCase(), prev);
      });
    });
    const list = [...counts.values()]
      .sort((a, b) => b.count - a.count)
      .map((item) => ({
        ...item,
        boost: active.length ? Math.max(2, Math.round((item.count / active.length) * 14)) : 0,
      }));
    if (list.length) return list;
    return (stats.data?.skill_gaps || []).filter((g) => !ownedLower.has(g.skill.toLowerCase()));
  }, [active, skills, stats.data]);

  const topGaps = liveSkillGaps.slice(0, 3);
  const dnaGapNames = useMemo(() => liveSkillGaps.slice(0, 5).map((g) => g.skill), [liveSkillGaps]);

  const matchBands = useMemo(() => {
    const bands = [
      { label: "80–100%", min: 80, max: 101, count: 0 },
      { label: "60–79%", min: 60, max: 80, count: 0 },
      { label: "40–59%", min: 40, max: 60, count: 0 },
      { label: "Below 40%", min: 0, max: 40, count: 0 },
    ];
    active.forEach((o) => {
      const s = o.match_score || 0;
      const b = bands.find((x) => s >= x.min && s < x.max);
      if (b) b.count += 1;
    });
    return bands;
  }, [active]);

  const recommendedResources = useMemo(() => {
    const seen = new Set();
    const out = [];
    [...active]
      .sort((a, b) => b.match_score - a.match_score)
      .forEach((o) => {
        (o.resources || []).forEach((r) => {
          if (!seen.has(r.title)) {
            seen.add(r.title);
            out.push({ ...r, oppTitle: o.title });
          }
        });
      });
    return out.slice(0, 4);
  }, [active]);

  const recentActivity = useMemo(() => {
    const items = [];
    (mergedProfile?.completed || []).forEach((c) =>
      items.push({ title: c.title, meta: `Completed · ${c.organization}`, date: c.date })
    );
    (mergedProfile?.certificates || []).forEach((c) =>
      items.push({ title: c.title, meta: `Certificate · ${c.issuer}`, date: c.date })
    );
    return items.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 4);
  }, [mergedProfile]);

  const selectedIsOwned = useMemo(
    () => Boolean(selectedSkill && skills.some((s) => s.toLowerCase() === selectedSkill.toLowerCase())),
    [selectedSkill, skills]
  );

  const selectedMatches = useMemo(() => {
    if (!selectedSkill) return [];
    const target = selectedSkill.toLowerCase();
    return active
      .filter((o) => {
        const all = [...(o.matched_skills || []), ...(o.missing_skills || [])];
        return all.some((s) => s.toLowerCase() === target);
      })
      .sort((a, b) => b.match_score - a.match_score)
      .slice(0, 3);
  }, [active, selectedSkill]);

  const handleAddSkill = (rawName) => {
    const clean = String(rawName ?? skillInput).trim();
    if (!clean) return;
    if (skills.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      setSelectedSkill(skills.find((s) => s.toLowerCase() === clean.toLowerCase()) || clean);
      setSkillInput("");
      toast.info(`"${clean}" is already mapped on your Skill-DNA`);
      return;
    }
    const nextSkills = [...skills, clean];
    writeProfileOverride({ ...mergedProfile, skills: nextSkills });
    setSkillInput("");
    setNewestSkill(clean);
    setSelectedSkill(clean);
    toast.success(`Added "${clean}" to your 3D Skill-DNA`);
  };

  const handleRemoveSkill = (skillName) => {
    const nextSkills = skills.filter((s) => s.toLowerCase() !== skillName.toLowerCase());
    writeProfileOverride({ ...mergedProfile, skills: nextSkills });
    if (selectedSkill.toLowerCase() === skillName.toLowerCase()) setSelectedSkill("");
    toast.success(`Removed "${skillName}" from your Skill-DNA`);
  };

  const appliedCount = useMemo(
    () => Object.values(statuses).filter((s) => s === "applied").length,
    [statuses]
  );

  const readinessDisplay = useMemo(() => {
    if (!active.length) return stats.data?.readiness_score ?? 0;
    const base = stats.data?.readiness_score ?? avgMatch;
    // Reflect live added/removed skills by blending real active match average
    return skills.length !== (me.data?.skills || []).length ? Math.round((base + avgMatch) / 2) : base;
  }, [active.length, avgMatch, stats.data, skills.length, me.data]);

  const name = mergedProfile?.full_name || localStorage.getItem("user_name") || "Student";
  const usingDemo = opps.usingMock || me.usingMock;

  return (
    <>
      <Navbar onOpenSearch={onOpenSearch} />
      <main className="container">
        <motion.div
          className="page-head"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        >
          <div>
            <h1>Welcome back, {name}</h1>
            <p>
              {mergedProfile?.goal_profession ? `Target role: ${mergedProfile.goal_profession} · ` : ""}
              {usingDemo ? "Demo mode active (local dataset)" : "Synced with your account"}
            </p>
          </div>
          <div className="row-inline">
            <Link className="btn btn-outline btn-sm" to="/resume">Resume Studio</Link>
            <MagneticWrap strength={5}>
              <Link className="btn btn-primary btn-sm btn-3d" to="/guidance">
                <span className="btn-3d-sheen" aria-hidden="true" />
                <span className="btn-3d-inner">
                  Career Guidance
                  <ArrowRight size={14} aria-hidden="true" />
                </span>
              </Link>
            </MagneticWrap>
          </div>
        </motion.div>

        {/* Real derived 3D spotlight KPI strip */}
        <section className="kpi-grid-3d" aria-label="Workspace overview">
          <SpotlightCard className="kpi-card-3d">
            <span className="kpi-label">Readiness score</span>
            <strong className="kpi-value">
              <AnimatedNumber value={readinessDisplay} suffix="%" />
            </strong>
            <span className="kpi-note">Updates with your Skill-DNA</span>
          </SpotlightCard>
          <SpotlightCard className="kpi-card-3d">
            <span className="kpi-label">Active listings</span>
            <strong className="kpi-value">
              <AnimatedNumber value={active.length} />
            </strong>
            <span className="kpi-note">{expiredCount > 0 ? `${expiredCount} expired archived` : "All open"}</span>
          </SpotlightCard>
          <SpotlightCard className="kpi-card-3d">
            <span className="kpi-label">Average match</span>
            <strong className="kpi-value">
              <AnimatedNumber value={avgMatch} suffix="%" />
            </strong>
            <span className="kpi-note">Across {skills.length} mapped skills</span>
          </SpotlightCard>
          <SpotlightCard className="kpi-card-3d">
            <span className="kpi-label">Completed</span>
            <strong className="kpi-value">
              <AnimatedNumber value={stats.data?.completed ?? 0} />
            </strong>
            <span className="kpi-note">
              {appliedCount} applied · {savedIds.length} saved
            </span>
          </SpotlightCard>
        </section>

        {/* Interactive Personal 3D Skill-DNA Studio */}
        <motion.section
          className="dna-studio"
          aria-label="Personal 3D Skill-DNA Studio"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="dna-viewport">
            <ErrorBoundary
              fallback={
                <div className="hero-3d-fallback">
                  <span className="muted">3D Skill-DNA preview unavailable</span>
                </div>
              }
            >
              <Suspense
                fallback={
                  <div className="hero-3d-fallback">
                    <span className="muted">Mapping {skills.length} skills onto helix…</span>
                  </div>
                }
              >
                <SkillDnaScene
                  skills={skills}
                  missingSkills={dnaGapNames}
                  selectedSkill={selectedSkill}
                  newestSkill={newestSkill}
                  onSelectSkill={(label) =>
                    setSelectedSkill((prev) => (prev.toLowerCase() === label.toLowerCase() ? "" : label))
                  }
                />
              </Suspense>
            </ErrorBoundary>
            <div className="dna-legend">
              <span>
                <span className="dna-legend-dot" style={{ background: "var(--primary)" }} />
                Your skills ({skills.length})
              </span>
              <span>
                <span className="dna-legend-dot" style={{ background: "var(--warn)" }} />
                Target gaps ({dnaGapNames.length})
              </span>
              <span>Drag to orbit</span>
            </div>
          </div>

          <div className="dna-panel">
            <div className="stack" style={{ gap: 6 }}>
              <div className="row-between">
                <h2 style={{ fontSize: "1.1rem", letterSpacing: "-0.02em" }}>Your 3D Skill-DNA</h2>
                <Link to="/profile" style={{ fontSize: "0.76rem", color: "var(--primary)", fontWeight: 500 }}>
                  Edit profile →
                </Link>
              </div>
              <p className="muted" style={{ fontSize: "0.8rem", lineHeight: 1.45 }}>
                Every node on the helix represents a real skill from your profile. Add a new skill below to see it light up on your DNA and recalculate every match score instantly.
              </p>
            </div>

            <form
              className="dna-add-row"
              onSubmit={(e) => {
                e.preventDefault();
                handleAddSkill();
              }}
            >
              <input
                className="input"
                style={{ minHeight: 36, fontSize: "0.82rem" }}
                placeholder="Add a skill (e.g. Docker, TypeScript, Figma)…"
                aria-label="Add skill to 3D Skill-DNA"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
              />
              <button
                type="submit"
                className="btn btn-primary btn-sm"
                style={{ minHeight: 36, whiteSpace: "nowrap" }}
                disabled={!skillInput.trim()}
              >
                <Plus size={14} aria-hidden="true" />
                Add to DNA
              </button>
            </form>

            <div className="dna-skill-chips" aria-label="Mapped skills and gaps">
              {skills.map((s) => {
                const isActive = selectedSkill.toLowerCase() === s.toLowerCase();
                return (
                  <button
                    key={s}
                    type="button"
                    className={`dna-skill-chip ${isActive ? "active" : ""}`}
                    onClick={() => setSelectedSkill((prev) => (prev.toLowerCase() === s.toLowerCase() ? "" : s))}
                  >
                    {s}
                  </button>
                );
              })}
              {dnaGapNames.map((g) => {
                const isActive = selectedSkill.toLowerCase() === g.toLowerCase();
                return (
                  <button
                    key={`gap-${g}`}
                    type="button"
                    className={`dna-skill-chip gap ${isActive ? "active" : ""}`}
                    onClick={() => setSelectedSkill((prev) => (prev.toLowerCase() === g.toLowerCase() ? "" : g))}
                    title="Missing skill gap — click to inspect or add"
                  >
                    <Plus size={11} aria-hidden="true" />
                    {g}
                  </button>
                );
              })}
            </div>

            <div className="dna-match-box">
              {selectedSkill ? (
                <>
                  <div className="row-between" style={{ gap: 8 }}>
                    <span style={{ fontSize: "0.8rem", fontWeight: 600 }}>
                      {selectedSkill}{" "}
                      <span className="muted" style={{ fontWeight: 400 }}>
                        · {selectedIsOwned ? "Owned DNA node" : "Target gap"}
                      </span>
                    </span>
                    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      {selectedIsOwned ? (
                        <button
                          type="button"
                          className="msg-action"
                          onClick={() => handleRemoveSkill(selectedSkill)}
                        >
                          <X size={11} aria-hidden="true" /> Remove
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          style={{ minHeight: 24, padding: "2px 8px", fontSize: "0.72rem" }}
                          onClick={() => handleAddSkill(selectedSkill)}
                        >
                          <Plus size={11} aria-hidden="true" /> Add skill
                        </button>
                      )}
                    </div>
                  </div>
                  {selectedMatches.length ? (
                    <div className="stack" style={{ gap: 4 }}>
                      {selectedMatches.map((m) => (
                        <Link
                          key={m.opportunity_id}
                          to={`/opportunity/${m.opportunity_id}`}
                          className="row-between"
                          style={{
                            fontSize: "0.78rem",
                            color: "var(--text)",
                            padding: "4px 6px",
                            borderRadius: 6,
                            background: "var(--card)",
                            border: "1px solid var(--border)",
                          }}
                        >
                          <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {m.title}
                          </span>
                          <span className="tabular-nums" style={{ color: "var(--primary)", fontWeight: 600, flexShrink: 0, marginLeft: 8 }}>
                            {m.match_score}%
                          </span>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <span className="muted" style={{ fontSize: "0.76rem" }}>
                      {selectedIsOwned
                        ? "Mapped on your profile and synced to your Resume Studio."
                        : "Add this skill to boost matching across active listings."}
                    </span>
                  )}
                </>
              ) : (
                <span className="muted" style={{ fontSize: "0.78rem" }}>
                  Select any skill node on the 3D helix or chip above to inspect matching opportunities, add missing gaps, or remove skills.
                </span>
              )}
            </div>
          </div>
        </motion.section>

        <CategoryChips active={category} onChange={setCategory} />

        <div className="toolbar">
          <div className="toolbar-search">
            <Search size={15} aria-hidden="true" />
            <input
              className="input"
              type="search"
              placeholder="Filter by title, organization, or location…"
              aria-label="Search opportunities"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <button
            type="button"
            className={`btn btn-sm ${trustOnly ? "btn-primary" : "btn-outline"}`}
            aria-pressed={trustOnly}
            onClick={() => setTrustOnly((v) => !v)}
          >
            Verified only
          </button>

          <button
            type="button"
            className={`btn btn-sm ${savedOnly ? "btn-primary" : "btn-outline"}`}
            aria-pressed={savedOnly}
            onClick={() => setSavedOnly((v) => !v)}
          >
            <Bookmark size={13} fill={savedOnly ? "currentColor" : "none"} aria-hidden="true" />
            Saved ({savedIds.length})
          </button>

          {expiredCount > 0 && (
            <button
              type="button"
              className={`btn btn-sm ${showExpired ? "btn-primary" : "btn-outline"}`}
              aria-pressed={showExpired}
              onClick={() => setShowExpired((v) => !v)}
            >
              {showExpired ? "Hide expired" : `Show expired (${expiredCount})`}
            </button>
          )}

          <select className="input" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort by">
            <option value="match">Sort: Best match</option>
            <option value="deadline">Sort: Nearest deadline</option>
            <option value="trust">Sort: Highest trust</option>
          </select>

          <div className="view-toggle" role="group" aria-label="View layout">
            <button
              type="button"
              className={layout === "grid" ? "active" : ""}
              onClick={() => setLayout("grid")}
              aria-label="Grid view"
              aria-pressed={layout === "grid"}
            >
              <LayoutGrid size={15} />
            </button>
            <button
              type="button"
              className={layout === "list" ? "active" : ""}
              onClick={() => setLayout("list")}
              aria-label="List view"
              aria-pressed={layout === "list"}
            >
              <List size={15} />
            </button>
          </div>
        </div>

        {opps.loading ? (
          <DashboardSkeleton />
        ) : opps.error ? (
          <ErrorMessage message={opps.error} onRetry={opps.refetch} />
        ) : (
          <div className="dash-layout-grid">
            <section className="stack-lg" aria-label="Opportunities">
              {visible.length ? (
                <div className={layout === "grid" ? "opp-grid" : "opp-list-view"}>
                  {visible.map((o) => {
                    const sid = String(o.opportunity_id);
                    return (
                      <OpportunityCard
                        key={o.opportunity_id}
                        opp={o}
                        layout={layout}
                        saved={savedIds.includes(sid)}
                        status={statuses[sid] || "none"}
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="surface-card stack" style={{ textAlign: "center", padding: "40px 24px" }}>
                  <h3>No opportunities match your filters</h3>
                  <p className="muted">Try choosing another category, turning off Verified or Saved filters, or clearing your search.</p>
                  <div>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        setCategory("All");
                        setQuery("");
                        setTrustOnly(false);
                        setSavedOnly(false);
                        setShowExpired(false);
                      }}
                    >
                      Reset filters
                    </button>
                  </div>
                </div>
              )}

              {/* Expandable learning recommendations aggregated from real active listings */}
              {recommendedResources.length > 0 && (
                <section className="surface-card stack">
                  <button
                    type="button"
                    className="row-between"
                    onClick={() => setExpandLearn((v) => !v)}
                    aria-expanded={expandLearn}
                    style={{ width: "100%", background: "none", border: 0, padding: 0, cursor: "pointer", textAlign: "left" }}
                  >
                    <div>
                      <h2>Learning recommendations</h2>
                      <p className="muted" style={{ fontSize: "0.78rem" }}>
                        Resources linked directly to missing skills in your top active matches
                      </p>
                    </div>
                    {expandLearn ? <ChevronUp size={16} style={{ color: "var(--muted)" }} /> : <ChevronDown size={16} style={{ color: "var(--muted)" }} />}
                  </button>
                  {expandLearn && (
                    <div>
                      {recommendedResources.map((r) => (
                        <div key={r.title} className="resource-row">
                          <div style={{ minWidth: 0 }}>
                            <strong style={{ display: "block", fontSize: "0.88rem" }}>{r.title}</strong>
                            <span className="muted" style={{ fontSize: "0.76rem" }}>
                              {r.skill} · {r.platform} · {r.duration}
                            </span>
                          </div>
                          <a className="btn btn-outline btn-sm" href={r.url} target="_blank" rel="noopener noreferrer">
                            Watch
                            <ArrowUpRight size={13} aria-hidden="true" />
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}
            </section>

            <aside className="stack" style={{ alignSelf: "start" }}>
              <section className="surface-card stack" aria-label="Upcoming deadlines">
                <div className="row-between">
                  <h2>Upcoming deadlines</h2>
                  <span className="muted tabular-nums" style={{ fontSize: "0.75rem" }}>{upcoming.length}</span>
                </div>
                <div className="deadline-list">
                  {upcoming.map((o) => <DeadlineItem key={o.opportunity_id} opp={o} />)}
                </div>
              </section>

              <section className="surface-card stack" aria-label="Match distribution">
                <div className="row-between">
                  <h2>Match distribution</h2>
                  <Link to="/analytics" style={{ fontSize: "0.78rem" }}>Full view</Link>
                </div>
                <div className="stack">
                  {matchBands.map((b) => (
                    <ProgressBar
                      key={b.label}
                      label={`${b.label} (${b.count})`}
                      value={active.length ? Math.round((b.count / active.length) * 100) : 0}
                    />
                  ))}
                </div>
              </section>

              {topGaps.length > 0 && (
                <section className="surface-card stack" aria-label="Priority skills to learn">
                  <div className="row-between">
                    <h2>Priority skill gaps</h2>
                    <Link to="/analytics" style={{ fontSize: "0.78rem" }}>Analytics</Link>
                  </div>
                  <div className="deadline-list">
                    {topGaps.map((g) => (
                      <div key={g.skill} className="deadline-item" style={{ cursor: "default" }}>
                        <div className="deadline-row">
                          <span className="deadline-title">{g.skill}</span>
                          <button
                            type="button"
                            className="msg-action"
                            style={{ color: "var(--primary)", fontWeight: 600 }}
                            onClick={() => handleAddSkill(g.skill)}
                          >
                            +{g.boost ? `${g.boost}% · Add` : "Add"}
                          </button>
                        </div>
                        <span className="muted" style={{ fontSize: "0.76rem" }}>
                          Needed across {g.count} listing{g.count === 1 ? "" : "s"}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {recentActivity.length > 0 && (
                <section className="surface-card stack" aria-label="Recent activity">
                  <h2>Recent activity</h2>
                  <div className="deadline-list">
                    {recentActivity.map((item) => (
                      <div key={`${item.title}-${item.date}`} className="deadline-item" style={{ cursor: "default" }}>
                        <div className="deadline-row">
                          <span className="deadline-title">{item.title}</span>
                        </div>
                        <span className="muted" style={{ fontSize: "0.74rem" }}>
                          {item.meta} · {formatDate(item.date)}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </aside>
          </div>
        )}
      </main>
    </>
  );
}
