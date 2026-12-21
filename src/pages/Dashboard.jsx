import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, ArrowUpRight, ChevronDown, ChevronUp, LayoutGrid, List, Search } from "lucide-react";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import CategoryChips, { CATEGORIES } from "../components/CategoryChips";
import OpportunityCard from "../components/OpportunityCard";
import DeadlineItem from "../components/DeadlineItem";
import ErrorMessage from "../components/ErrorMessage";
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

export default function Dashboard({ onOpenSearch }) {
  const [params] = useSearchParams();
  const initialCat = CATEGORIES.includes(params.get("category")) ? params.get("category") : "All";

  const [category, setCategory] = useState(initialCat);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("match");
  const [trustOnly, setTrustOnly] = useState(false);
  const [showExpired, setShowExpired] = useState(false);
  const [layout, setLayout] = useState("grid");
  const [expandLearn, setExpandLearn] = useState(true);

  const opps = useFetch(() => api.get("/match/me").then((r) => r.data), mockOpps);
  const me = useFetch(() => api.get("/students/me").then((r) => r.data), mockStudent);
  const stats = useFetch(() => api.get("/analytics/me").then((r) => r.data), mockAnalytics);

  const allTrusted = useMemo(
    () => (opps.data || []).filter((o) => (o.trust_score ?? 100) >= 40),
    [opps.data]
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
      .filter((o) => !q || `${o.title} ${o.organization} ${o.location || ""}`.toLowerCase().includes(q))
      .sort((a, b) =>
        sort === "match"
          ? b.match_score - a.match_score
          : sort === "trust"
          ? (b.trust_score ?? 0) - (a.trust_score ?? 0)
          : new Date(a.deadline) - new Date(b.deadline)
      );
  }, [sourcePool, category, query, sort, trustOnly]);

  const upcoming = useMemo(
    () => [...active].sort((a, b) => new Date(a.deadline) - new Date(b.deadline)).slice(0, 5),
    [active]
  );

  const avgMatch = useMemo(() => {
    if (!active.length) return 0;
    return Math.round(active.reduce((sum, o) => sum + (o.match_score || 0), 0) / active.length);
  }, [active]);

  // Derived strictly from real active listings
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

  // Real learning resources aggregated from top active opportunities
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

  // Recent activity derived strictly from student completed items & certificates
  const recentActivity = useMemo(() => {
    const items = [];
    (me.data?.completed || []).forEach((c) =>
      items.push({ title: c.title, meta: `Completed · ${c.organization}`, date: c.date })
    );
    (me.data?.certificates || []).forEach((c) =>
      items.push({ title: c.title, meta: `Certificate · ${c.issuer}`, date: c.date })
    );
    return items.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 4);
  }, [me.data]);

  const name = me.data?.full_name || localStorage.getItem("user_name") || "Student";
  const topGaps = (stats.data?.skill_gaps || []).slice(0, 3);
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
              {me.data?.goal_profession ? `Target role: ${me.data.goal_profession} · ` : ""}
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
              <AnimatedNumber value={stats.data?.readiness_score ?? 0} suffix="%" />
            </strong>
            <span className="kpi-note">Across current matches</span>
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
            <span className="kpi-note">On active feed</span>
          </SpotlightCard>
          <SpotlightCard className="kpi-card-3d">
            <span className="kpi-label">Completed</span>
            <strong className="kpi-value">
              <AnimatedNumber value={stats.data?.completed ?? 0} />
            </strong>
            <span className="kpi-note">{stats.data?.pending ?? 0} pending</span>
          </SpotlightCard>
        </section>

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
                  {visible.map((o) => (
                    <OpportunityCard key={o.opportunity_id} opp={o} layout={layout} />
                  ))}
                </div>
              ) : (
                <div className="surface-card stack" style={{ textAlign: "center", padding: "40px 24px" }}>
                  <h3>No opportunities match your filters</h3>
                  <p className="muted">Try choosing another category, turning off Verified only, or clearing your search.</p>
                  <div>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        setCategory("All");
                        setQuery("");
                        setTrustOnly(false);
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
                          {g.boost ? (
                            <span className="deadline-date" style={{ color: "var(--primary)" }}>+{g.boost}%</span>
                          ) : null}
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
