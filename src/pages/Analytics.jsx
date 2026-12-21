import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import Chart from "../components/Chart";
import ProgressBar from "../components/ProgressBar";
import AnimatedNumber from "../components/AnimatedNumber";
import useFetch from "../hooks/useFetch";
import api from "../services/api";
import { analytics as mock } from "../mockData/analytics";

function ReadinessRing({ value }) {
  const r = 40;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.max(0, Math.min(100, value)) / 100) * c;
  return (
    <div className="readiness-ring" aria-label={`Overall readiness ${value} percent`}>
      <svg width="96" height="96" viewBox="0 0 96 96" style={{ transform: "rotate(-90deg)" }}>
        <circle cx="48" cy="48" r={r} fill="none" stroke="var(--surface-muted)" strokeWidth="7" />
        <motion.circle
          cx="48"
          cy="48"
          r={r}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <span className="readiness-ring-label">
        <AnimatedNumber value={value} suffix="%" />
      </span>
    </div>
  );
}

export default function Analytics({ onOpenSearch }) {
  const { data, loading, error, usingMock, refetch } = useFetch(() => api.get("/analytics/me").then((r) => r.data), mock);
  if (loading) return <><Navbar onOpenSearch={onOpenSearch} /><Loader /></>;
  if (error) return <><Navbar onOpenSearch={onOpenSearch} /><main className="container"><ErrorMessage message={error} onRetry={refetch} /></main></>;

  const gaps = data.skill_gaps || [];
  const top = [...gaps].sort((a, b) => b.count - a.count).slice(0, 3);
  const totalTracked = (data.completed || 0) + (data.pending || 0);
  const completionPct = totalTracked ? Math.round((data.completed / totalTracked) * 100) : 0;

  return (
    <>
      <Navbar onOpenSearch={onOpenSearch} />
      <main className="container">
        <div className="page-head">
          <div>
            <h1>Readiness &amp; Skill Analytics</h1>
            <p>
              Measure your alignment against active opportunities and prioritize high-impact skills.
              {usingMock ? " · Demo mode data" : ""}
            </p>
          </div>
        </div>

        <section className="surface-card readiness-hero" style={{ marginBottom: 20 }}>
          <ReadinessRing value={data.readiness_score} />
          <div style={{ flex: "1 1 280px" }} className="stack">
            <div>
              <h2 style={{ fontSize: "1.15rem" }}>Overall readiness score</h2>
              <p className="muted" style={{ marginTop: 4 }}>
                Derived from your matched skills, CGPA, and project portfolio across active listings.
              </p>
            </div>
            <ProgressBar label={`Opportunity completion (${data.completed} of ${totalTracked})`} value={completionPct} />
          </div>
        </section>

        <section className="kpi-strip" aria-label="Progress counts">
          <div className="kpi-cell">
            <span className="kpi-label">Readiness</span>
            <strong className="kpi-value"><AnimatedNumber value={data.readiness_score} suffix="%" /></strong>
            <span className="kpi-note">Composite profile fit</span>
          </div>
          <div className="kpi-cell">
            <span className="kpi-label">Completed</span>
            <strong className="kpi-value"><AnimatedNumber value={data.completed} /></strong>
            <span className="kpi-note">Logged outcomes</span>
          </div>
          <div className="kpi-cell">
            <span className="kpi-label">Pending</span>
            <strong className="kpi-value"><AnimatedNumber value={data.pending} /></strong>
            <span className="kpi-note">In progress / open</span>
          </div>
          <div className="kpi-cell">
            <span className="kpi-label">Tracked gaps</span>
            <strong className="kpi-value"><AnimatedNumber value={gaps.length} /></strong>
            <span className="kpi-note">Distinct missing skills</span>
          </div>
        </section>

        <div className="chart-grid">
          <section className="surface-card stack">
            <h2>Skill gap frequency</h2>
            <p className="muted" style={{ fontSize: "0.78rem" }}>Number of active opportunities requesting each missing skill</p>
            <Chart
              data={[{ type: "bar", x: gaps.map((g) => g.skill), y: gaps.map((g) => g.count) }]}
              layout={{ yaxis: { title: "Listings", dtick: 1 } }}
            />
          </section>

          <section className="surface-card stack">
            <h2>Match score distribution</h2>
            <p className="muted" style={{ fontSize: "0.78rem" }}>Spread of current opportunities by match percentage band</p>
            <Chart
              data={[{
                type: "bar",
                _series: "secondary",
                x: data.score_distribution.map((d) => d.range),
                y: data.score_distribution.map((d) => d.count),
              }]}
              layout={{ xaxis: { title: "Match %" }, yaxis: { title: "Listings", dtick: 1 } }}
            />
          </section>

          <section className="surface-card wide stack">
            <h2>Skill growth over time</h2>
            <p className="muted" style={{ fontSize: "0.78rem" }}>Cumulative verified skills recorded in your profile</p>
            <Chart
              data={[{
                type: "scatter",
                mode: "lines+markers",
                fill: "tozeroy",
                x: data.skill_growth.map((g) => g.month),
                y: data.skill_growth.map((g) => g.skills),
              }]}
              layout={{ yaxis: { title: "Skills", dtick: 1 } }}
            />
          </section>
        </div>

        <section className="surface-card stack" style={{ marginTop: 20 }}>
          <h2>Recommended next skills</h2>
          <div>
            {top.map((g, i) => (
              <div className="step-row" key={g.skill}>
                <div className="step-row-head">
                  <strong>{i + 1}. {g.skill}</strong>
                  {g.boost && (
                    <span className="tabular-nums" style={{ color: "var(--primary)", fontSize: "0.8rem", fontWeight: 600 }}>
                      +{g.boost}% avg match
                    </span>
                  )}
                </div>
                <p className="muted">{g.reason || `Needed by ${g.count} of your current opportunities.`}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
