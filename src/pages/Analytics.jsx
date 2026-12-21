import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Plus, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import Navbar from "../components/Navbar";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import Chart from "../components/Chart";
import ProgressBar from "../components/ProgressBar";
import AnimatedNumber from "../components/AnimatedNumber";
import { SpotlightCard } from "../components/MotionPrimitives";
import useFetch from "../hooks/useFetch";
import api from "../services/api";
import { analytics as mockAnalytics } from "../mockData/analytics";
import { opportunities as mockOpps } from "../mockData/opportunities";
import { student as mockStudent } from "../mockData/student";
import { completeness, profileBreakdown } from "../utils/profile";
import { daysLeft } from "../utils/date";
import {
  enrichOpportunityWithSkills,
  mergeProfile,
  readSavedIds,
  readStatuses,
  writeProfileOverride,
} from "../utils/storage";

const TRACK_COLORS = [
  "var(--primary)",
  "#14b8a6",
  "#f59e0b",
  "#818cf8",
  "#f43f5e",
  "#22c55e",
];

function ReadinessRing({ value }) {
  const r = 42;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.max(0, Math.min(100, value)) / 100) * c;
  return (
    <div className="readiness-ring" aria-label={`Overall readiness ${value} percent`}>
      <svg width="102" height="102" viewBox="0 0 102 102" style={{ transform: "rotate(-90deg)" }}>
        <circle cx="51" cy="51" r={r} fill="none" stroke="var(--surface-muted)" strokeWidth="8" />
        <motion.circle
          cx="51"
          cy="51"
          r={r}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <span className="readiness-ring-label">
        <AnimatedNumber value={value} suffix="%" />
      </span>
    </div>
  );
}

// Interactive 6-axis Spider/Radar Chart (pure crisp SVG, works reliably across all 14 themes)
function ReadinessRadar({ axes = [] }) {
  const [hoverIdx, setHoverIdx] = useState(null);
  const cx = 150;
  const cy = 128;
  const radius = 84;
  const count = axes.length;

  const pt = (idx, pct) => {
    const angle = (Math.PI * 2 * idx) / count - Math.PI / 2;
    const r = (pct / 100) * radius;
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
  };

  const poly = (key) => axes.map((a, i) => pt(i, a[key]).join(",")).join(" ");

  return (
    <div>
      <svg viewBox="0 0 300 256" width="100%" style={{ maxWidth: 340, margin: "0 auto", display: "block" }}>
        {[25, 50, 75, 100].map((lvl) => (
          <polygon
            key={lvl}
            points={axes.map((_, i) => pt(i, lvl).join(",")).join(" ")}
            fill="none"
            stroke="var(--border-strong)"
            strokeOpacity={lvl === 100 ? 0.65 : 0.32}
            strokeDasharray={lvl === 100 ? undefined : "3 3"}
          />
        ))}
        {axes.map((a, i) => {
          const [x2, y2] = pt(i, 100);
          const [lx, ly] = pt(i, 121);
          return (
            <g key={a.axis}>
              <line x1={cx} y1={cy} x2={x2} y2={y2} stroke="var(--border)" />
              <text
                x={lx}
                y={ly}
                textAnchor="middle"
                dominantBaseline="middle"
                fill={hoverIdx === i ? "var(--primary)" : "var(--muted)"}
                fontSize="10.2"
                fontWeight={hoverIdx === i ? "700" : "500"}
              >
                {a.axis}
              </text>
            </g>
          );
        })}
        {/* Target benchmark polygon */}
        <polygon
          points={poly("benchmark")}
          fill="var(--text-secondary)"
          fillOpacity="0.08"
          stroke="var(--border-strong)"
          strokeWidth="1.4"
          strokeDasharray="4 3"
        />
        {/* User live polygon */}
        <motion.polygon
          points={poly("score")}
          fill="var(--primary)"
          fillOpacity="0.22"
          stroke="var(--primary)"
          strokeWidth="2.2"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformOrigin: `${cx}px ${cy}px` }}
        />
        {axes.map((a, i) => {
          const [x, y] = pt(i, a.score);
          const active = hoverIdx === i;
          return (
            <circle
              key={`dot-${a.axis}`}
              cx={x}
              cy={y}
              r={active ? 6 : 4}
              fill="var(--primary)"
              stroke="var(--card)"
              strokeWidth="2"
              style={{ cursor: "pointer" }}
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
            />
          );
        })}
      </svg>
      <div className="radar-legend">
        <span>
          <span className="dna-legend-dot" style={{ background: "var(--primary)" }} />
          Your profile{hoverIdx !== null ? `: ${axes[hoverIdx].axis} ${axes[hoverIdx].score}%` : ""}
        </span>
        <span>
          <span className="dna-legend-dot" style={{ background: "var(--border-strong)" }} />
          Target benchmark{hoverIdx !== null ? ` (${axes[hoverIdx].benchmark}%)` : ""}
        </span>
      </div>
    </div>
  );
}

// Interactive Donut Chart for Opportunity Track Mix
function TrackDonut({ slices = [] }) {
  const [active, setActive] = useState(null);
  const total = slices.reduce((s, x) => s + x.count, 0) || 1;
  const r = 64;
  const c = 2 * Math.PI * r;
  let offset = 0;

  const focused = active !== null ? slices[active] : null;

  return (
    <div className="donut-wrap">
      <div style={{ position: "relative", width: 170, height: 170, flexShrink: 0 }}>
        <svg viewBox="0 0 170 170" width="170" height="170" style={{ transform: "rotate(-90deg)" }}>
          {slices.map((s, i) => {
            const len = (s.count / total) * c;
            const dash = `${Math.max(2, len - 3)} ${c}`;
            const curOffset = -offset;
            offset += len;
            const isAct = active === i;
            return (
              <circle
                key={s.label}
                cx="85"
                cy="85"
                r={r}
                fill="none"
                stroke={s.color}
                strokeWidth={isAct ? 24 : 18}
                strokeDasharray={dash}
                strokeDashoffset={curOffset}
                style={{ cursor: "pointer", transition: "stroke-width 150ms ease, opacity 150ms ease" }}
                opacity={active === null || isAct ? 0.95 : 0.35}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
              />
            );
          })}
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            pointerEvents: "none",
            textAlign: "center",
          }}
        >
          <div>
            <strong style={{ fontSize: "1.35rem", display: "block", lineHeight: 1 }}>
              {focused ? focused.count : total}
            </strong>
            <span className="muted" style={{ fontSize: "0.7rem" }}>
              {focused ? focused.label : "Active"}
            </span>
          </div>
        </div>
      </div>

      <div className="donut-legend">
        {slices.map((s, i) => (
          <div
            key={s.label}
            className={`donut-legend-row ${active === i ? "active" : ""}`}
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
              <span style={{ width: 9, height: 9, borderRadius: 3, background: s.color, display: "inline-block" }} />
              {s.label}
            </span>
            <strong className="tabular-nums">
              {s.count} <span className="muted" style={{ fontWeight: 400 }}>({Math.round((s.count / total) * 100)}%)</span>
            </strong>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Analytics({ onOpenSearch }) {
  const statsReq = useFetch(() => api.get("/analytics/me").then((r) => r.data), mockAnalytics);
  const oppsReq = useFetch(() => api.get("/match/me").then((r) => r.data), mockOpps);
  const meReq = useFetch(() => api.get("/students/me").then((r) => r.data), mockStudent);

  const [syncTick, setSyncTick] = useState(0);
  const [savedIds, setSavedIds] = useState(() => readSavedIds());
  const [statuses, setStatuses] = useState(() => readStatuses());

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

  const profile = useMemo(
    () => mergeProfile(meReq.data || mockStudent),
    [meReq.data, syncTick] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const allSkills = useMemo(
    () => [...new Set([...(profile?.skills || []), ...(profile?.tools || [])])],
    [profile]
  );

  const activeOpps = useMemo(
    () =>
      (oppsReq.data || mockOpps)
        .filter((o) => (o.trust_score ?? 100) >= 40 && daysLeft(o.deadline) >= 0)
        .map((o) => enrichOpportunityWithSkills(o, profile?.skills || [])),
    [oppsReq.data, profile]
  );

  const radarAxes = useMemo(() => profileBreakdown(profile), [profile]);
  const profilePct = useMemo(() => completeness(profile), [profile]);

  const avgMatch = useMemo(
    () => (activeOpps.length ? Math.round(activeOpps.reduce((s, o) => s + (o.match_score || 0), 0) / activeOpps.length) : 0),
    [activeOpps]
  );

  const readinessScore = useMemo(() => {
    const radarAvg = radarAxes.reduce((s, a) => s + a.score, 0) / (radarAxes.length || 1);
    return Math.round(avgMatch * 0.52 + radarAvg * 0.48);
  }, [avgMatch, radarAxes]);

  // Live skill gaps across active opportunities
  const liveGaps = useMemo(() => {
    const ownedLower = new Set((profile?.skills || []).map((s) => s.toLowerCase()));
    const map = new Map();
    activeOpps.forEach((o) => {
      (o.missing_skills || []).forEach((ms) => {
        const clean = String(ms).trim();
        if (!clean || ownedLower.has(clean.toLowerCase())) return;
        const prev = map.get(clean.toLowerCase()) || { skill: clean, count: 0 };
        prev.count += 1;
        map.set(clean.toLowerCase(), prev);
      });
    });
    const list = [...map.values()]
      .sort((a, b) => b.count - a.count)
      .map((item) => ({
        ...item,
        boost: activeOpps.length ? Math.max(2, Math.round((item.count / activeOpps.length) * 15)) : 0,
      }));
    if (list.length) return list;
    return (statsReq.data?.skill_gaps || []).filter((g) => !ownedLower.has(g.skill.toLowerCase()));
  }, [activeOpps, profile, statsReq.data]);

  // Match score distribution bands
  const scoreBands = useMemo(() => {
    const bands = [
      { range: "0–39%", min: 0, max: 40, count: 0 },
      { range: "40–59%", min: 40, max: 60, count: 0 },
      { range: "60–79%", min: 60, max: 80, count: 0 },
      { range: "80–100%", min: 80, max: 101, count: 0 },
    ];
    activeOpps.forEach((o) => {
      const b = bands.find((x) => (o.match_score || 0) >= x.min && (o.match_score || 0) < x.max);
      if (b) b.count += 1;
    });
    return bands;
  }, [activeOpps]);

  // Track donut slices & heatmap
  const trackStats = useMemo(() => {
    const map = new Map();
    activeOpps.forEach((o) => {
      const key = o.type || "Other";
      const cur = map.get(key) || { label: key, count: 0, sumMatch: 0, gaps: {} };
      cur.count += 1;
      cur.sumMatch += o.match_score || 0;
      (o.missing_skills || []).forEach((g) => {
        cur.gaps[g] = (cur.gaps[g] || 0) + 1;
      });
      map.set(key, cur);
    });
    return [...map.values()]
      .sort((a, b) => b.count - a.count)
      .map((item, idx) => {
        const topGap = Object.entries(item.gaps).sort((a, b) => b[1] - a[1])[0]?.[0] || "None";
        return {
          ...item,
          avg: Math.round(item.sumMatch / item.count),
          topGap,
          color: TRACK_COLORS[idx % TRACK_COLORS.length],
        };
      });
  }, [activeOpps]);

  // Application pipeline funnel
  const funnelSteps = useMemo(() => {
    const strong = activeOpps.filter((o) => (o.match_score || 0) >= 60).length;
    const saved = savedIds.length;
    const preparing = Object.values(statuses).filter((s) => s === "preparing").length;
    const applied = Object.values(statuses).filter((s) => s === "applied").length;
    const maxVal = Math.max(1, activeOpps.length);
    return [
      { label: "Active Open Opportunities", value: activeOpps.length, pct: 100 },
      { label: "Strong Fit (60%+ match)", value: strong, pct: Math.round((strong / maxVal) * 100) },
      { label: "Bookmarked / Saved", value: saved, pct: Math.round((saved / maxVal) * 100) },
      { label: "Preparing Applications", value: preparing, pct: Math.round((preparing / maxVal) * 100) },
      { label: "Applied", value: applied, pct: Math.round((applied / maxVal) * 100) },
    ];
  }, [activeOpps, savedIds, statuses]);

  // Skill growth curve updating live with latest user skill count
  const growthSeries = useMemo(() => {
    const base = [...(statsReq.data?.skill_growth || mockAnalytics.skill_growth)];
    if (base.length) {
      base[base.length - 1] = { ...base[base.length - 1], skills: Math.max(allSkills.length, base[base.length - 1].skills) };
    }
    return base;
  }, [statsReq.data, allSkills.length]);

  if (statsReq.loading || oppsReq.loading) return <><Navbar onOpenSearch={onOpenSearch} /><Loader /></>;
  if (statsReq.error) return <><Navbar onOpenSearch={onOpenSearch} /><main className="container"><ErrorMessage message={statsReq.error} onRetry={statsReq.refetch} /></main></>;

  const quickAddSkill = (skillName) => {
    const curr = profile?.skills || [];
    if (curr.some((s) => s.toLowerCase() === skillName.toLowerCase())) return;
    writeProfileOverride({ ...profile, skills: [...curr, skillName] });
    toast.success(`Added "${skillName}" to your Skill-DNA — charts updated!`);
  };

  const appliedTotal = Object.values(statuses).filter((s) => s === "applied").length;

  return (
    <>
      <Navbar onOpenSearch={onOpenSearch} />
      <main className="container">
        <div className="page-head">
          <div>
            <h1>Readiness &amp; Career Analytics</h1>
            <p>
              Deep multi-chart intelligence synced live with your Profile, 3D Skill-DNA, bookmarks, and application tracker.
              {statsReq.usingMock ? " · Demo mode dataset" : ""}
            </p>
          </div>
          <div className="row-inline" style={{ gap: 8 }}>
            <Link to="/profile" className="btn btn-outline btn-sm btn-3d">
              <span className="btn-3d-sheen" aria-hidden="true" />
              <span className="btn-3d-inner">Enrich Profile</span>
            </Link>
            <Link to="/dashboard" className="btn btn-primary btn-sm btn-3d">
              <span className="btn-3d-sheen" aria-hidden="true" />
              <span className="btn-3d-inner">Skill-DNA Studio <ArrowRight size={13} /></span>
            </Link>
          </div>
        </div>

        {/* Hero Readiness Banner */}
        <section className="surface-card readiness-hero" style={{ marginBottom: 20 }}>
          <ReadinessRing value={readinessScore} />
          <div style={{ flex: "1 1 280px" }} className="stack">
            <div className="row-between" style={{ flexWrap: "wrap", gap: 8 }}>
              <div>
                <h2 style={{ fontSize: "1.2rem" }}>Composite Career Readiness</h2>
                <p className="muted" style={{ marginTop: 4 }}>
                  Blends live match accuracy ({avgMatch}%) with your 6-axis profile strength ({profilePct}% complete).
                </p>
              </div>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: "0.78rem", color: "var(--good)", fontWeight: 600 }}>
                <TrendingUp size={15} /> Live sync enabled
              </span>
            </div>
            <ProgressBar label={`Profile completeness (${profilePct}%)`} value={profilePct} />
          </div>
        </section>

        {/* 6 Spotlight KPI Cards */}
        <section className="analytics-kpi-grid" aria-label="Analytics overview KPIs">
          <SpotlightCard className="kpi-card-3d">
            <span className="kpi-label">Readiness</span>
            <strong className="kpi-value"><AnimatedNumber value={readinessScore} suffix="%" /></strong>
            <span className="kpi-note">Live composite score</span>
          </SpotlightCard>
          <SpotlightCard className="kpi-card-3d">
            <span className="kpi-label">Avg Match</span>
            <strong className="kpi-value"><AnimatedNumber value={avgMatch} suffix="%" /></strong>
            <span className="kpi-note">{activeOpps.length} open listings</span>
          </SpotlightCard>
          <SpotlightCard className="kpi-card-3d">
            <span className="kpi-label">Skills &amp; Tools</span>
            <strong className="kpi-value"><AnimatedNumber value={allSkills.length} /></strong>
            <span className="kpi-note">{(profile?.skills || []).length} core · {(profile?.tools || []).length} tools</span>
          </SpotlightCard>
          <SpotlightCard className="kpi-card-3d">
            <span className="kpi-label">Awards &amp; Certs</span>
            <strong className="kpi-value"><AnimatedNumber value={(profile?.achievements?.length || 0) + (profile?.certificates?.length || 0)} /></strong>
            <span className="kpi-note">{(profile?.projects?.length || 0)} projects logged</span>
          </SpotlightCard>
          <SpotlightCard className="kpi-card-3d">
            <span className="kpi-label">Tracked Gaps</span>
            <strong className="kpi-value"><AnimatedNumber value={liveGaps.length} /></strong>
            <span className="kpi-note">Actionable skills</span>
          </SpotlightCard>
          <SpotlightCard className="kpi-card-3d">
            <span className="kpi-label">Pipeline</span>
            <strong className="kpi-value"><AnimatedNumber value={appliedTotal} /></strong>
            <span className="kpi-note">applied · {savedIds.length} saved</span>
          </SpotlightCard>
        </section>

        {/* Row 1: Spider Radar + Track Donut */}
        <div className="analytics-grid-2">
          <section className="surface-card stack">
            <div>
              <h2>6-Axis Profile Readiness Radar</h2>
              <p className="muted" style={{ fontSize: "0.78rem" }}>Your current record compared against a competitive candidate benchmark</p>
            </div>
            <ReadinessRadar axes={radarAxes} />
          </section>

          <section className="surface-card stack">
            <div>
              <h2>Opportunity Track Mix</h2>
              <p className="muted" style={{ fontSize: "0.78rem" }}>Hover any slice to inspect open volume across career tracks</p>
            </div>
            <TrackDonut slices={trackStats} />
          </section>
        </div>

        {/* Row 2: Horizontal Gap Impact Bar + Match Distribution Bar */}
        <div className="analytics-grid-2">
          <section className="surface-card stack">
            <div>
              <h2>Skill Gap Frequency</h2>
              <p className="muted" style={{ fontSize: "0.78rem" }}>Active opportunities requesting each missing skill</p>
            </div>
            <Chart
              height={260}
              data={[{
                type: "bar",
                orientation: "h",
                y: liveGaps.slice(0, 7).map((g) => g.skill).reverse(),
                x: liveGaps.slice(0, 7).map((g) => g.count).reverse(),
              }]}
              layout={{ xaxis: { title: "Listings", dtick: 1 }, margin: { l: 92, r: 16, t: 10, b: 42 } }}
            />
          </section>

          <section className="surface-card stack">
            <div>
              <h2>Match Score Distribution</h2>
              <p className="muted" style={{ fontSize: "0.78rem" }}>How active opportunities cluster across match bands</p>
            </div>
            <Chart
              height={260}
              data={[{
                type: "bar",
                _series: "secondary",
                x: scoreBands.map((d) => d.range),
                y: scoreBands.map((d) => d.count),
              }]}
              layout={{ xaxis: { title: "Match %" }, yaxis: { title: "Listings", dtick: 1 } }}
            />
          </section>
        </div>

        {/* Row 3: Deadline vs Match Bubble Scatter + Application Pipeline Funnel */}
        <div className="analytics-grid-2">
          <section className="surface-card stack">
            <div>
              <h2>Urgency vs. Match Matrix</h2>
              <p className="muted" style={{ fontSize: "0.78rem" }}>Top-left = high match &amp; nearest deadline · bubble size reflects trust score</p>
            </div>
            <Chart
              height={270}
              data={[{
                type: "scatter",
                mode: "markers",
                x: activeOpps.map((o) => Math.max(0, daysLeft(o.deadline))),
                y: activeOpps.map((o) => o.match_score || 0),
                text: activeOpps.map((o) => `${o.title}<br>${o.organization} · ${o.match_score}% match`),
                hovertemplate: "%{text}<br>%{x} days left<extra></extra>",
                marker: {
                  size: activeOpps.map((o) => Math.max(10, Math.round((o.trust_score || 80) / 5.2))),
                  opacity: 0.82,
                },
              }]}
              layout={{
                xaxis: { title: "Days until deadline" },
                yaxis: { title: "Match %", range: [0, 108] },
              }}
            />
          </section>

          <section className="surface-card stack">
            <div>
              <h2>Application Pipeline Funnel</h2>
              <p className="muted" style={{ fontSize: "0.78rem" }}>Track conversion from discovery through saved, preparing, and applied</p>
            </div>
            <div className="funnel-stack">
              {funnelSteps.map((step, i) => (
                <div className="funnel-row" key={step.label}>
                  <div className="row-between" style={{ fontSize: "0.8rem" }}>
                    <span>{step.label}</span>
                    <strong className="tabular-nums">{step.value} <span className="muted" style={{ fontWeight: 400 }}>({step.pct}%)</span></strong>
                  </div>
                  <div className="funnel-bar-track">
                    <motion.div
                      className="funnel-bar-fill"
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.max(step.value > 0 ? 6 : 0, step.pct)}%` }}
                      transition={{ duration: 0.55, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                      style={{ opacity: 1 - i * 0.12 }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Full-width Skill Growth Spline Area Chart */}
        <section className="surface-card stack" style={{ marginBottom: 18 }}>
          <div>
            <h2>Skill Growth Trajectory</h2>
            <p className="muted" style={{ fontSize: "0.78rem" }}>Cumulative technical skills &amp; tools mapped in your profile (latest point updates live)</p>
          </div>
          <Chart
            height={265}
            data={[{
              type: "scatter",
              mode: "lines+markers",
              fill: "tozeroy",
              line: { shape: "spline", width: 3 },
              x: growthSeries.map((g) => g.month),
              y: growthSeries.map((g) => g.skills),
            }]}
            layout={{ yaxis: { title: "Skills", dtick: 2 } }}
          />
        </section>

        {/* Category Readiness Heatmap Matrix */}
        <section className="surface-card stack" style={{ marginBottom: 18 }}>
          <div>
            <h2>Track Readiness Heatmap</h2>
            <p className="muted" style={{ fontSize: "0.78rem" }}>Average alignment and #1 missing skill across every active opportunity track</p>
          </div>
          <div className="heatmap-grid">
            {trackStats.map((t) => {
              const intensity = Math.max(0.08, Math.min(0.28, (t.avg / 100) * 0.28));
              return (
                <Link
                  to={`/dashboard?category=${encodeURIComponent(t.label)}`}
                  key={t.label}
                  className="heatmap-cell"
                  style={{
                    background: `color-mix(in srgb, var(--primary) ${Math.round(intensity * 100)}%, var(--bg-subtle))`,
                    textDecoration: "none",
                    color: "var(--text)",
                  }}
                >
                  <div className="row-between">
                    <strong style={{ fontSize: "0.86rem" }}>{t.label}</strong>
                    <span className="tabular-nums" style={{ color: "var(--primary)", fontWeight: 700, fontSize: "0.92rem" }}>{t.avg}%</span>
                  </div>
                  <span className="muted" style={{ fontSize: "0.74rem" }}>{t.count} active listing{t.count === 1 ? "" : "s"}</span>
                  <span style={{ fontSize: "0.72rem", color: "var(--text-secondary)" }}>
                    Top gap: <strong>{t.topGap}</strong>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Recommended Next Skills with One-Click Add */}
        <section className="surface-card stack">
          <div className="row-between">
            <div>
              <h2>Highest-Impact Next Skills</h2>
              <p className="muted" style={{ fontSize: "0.78rem" }}>Click Add to map any skill straight onto your 3D Skill-DNA &amp; refresh all analytics</p>
            </div>
          </div>
          <div>
            {liveGaps.slice(0, 5).map((g, i) => (
              <div className="step-row" key={g.skill}>
                <div className="step-row-head" style={{ alignItems: "center", gap: 10 }}>
                  <strong>{i + 1}. {g.skill}</strong>
                  <div className="row-inline" style={{ gap: 10 }}>
                    {g.boost ? (
                      <span className="tabular-nums" style={{ color: "var(--primary)", fontSize: "0.8rem", fontWeight: 600 }}>
                        +{g.boost}% avg match
                      </span>
                    ) : null}
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => quickAddSkill(g.skill)}
                    >
                      <Plus size={12} /> Add to DNA
                    </button>
                  </div>
                </div>
                <p className="muted">{g.reason || `Requested across ${g.count} active opportunit${g.count === 1 ? "y" : "ies"}.`}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
