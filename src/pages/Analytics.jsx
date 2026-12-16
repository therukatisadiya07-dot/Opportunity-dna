import Navbar from "../components/Navbar";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import Chart from "../components/Chart";
import ProgressBar from "../components/ProgressBar";
import useFetch from "../hooks/useFetch";
import api from "../services/api";
import { analytics as mock } from "../mockData/analytics";

const INDIGO = "#4f46e5";

export default function Analytics() {
  const { data, loading, error } = useFetch(() => api.get("/analytics/me").then((r) => r.data), mock);
  if (loading) return <><Navbar /><Loader /></>;
  if (error) return <><Navbar /><main className="container"><ErrorMessage message={error} /></main></>;

  const gaps = data.skill_gaps;
  const top = [...gaps].sort((a, b) => b.count - a.count).slice(0, 3);

  return (
    <>
      <Navbar />
      <main className="container">
        <h1>Readiness and Skill Analytics</h1>
        <p className="muted">Understand your potential and prioritise the highest-impact skills next.</p>

        <section className="card readiness" style={{ margin: "16px 0" }}>
          <div className="score-circle" aria-label={`Readiness ${data.readiness_score} percent`}>{data.readiness_score}%</div>
          <div style={{ flex: 1 }}>
            <h2>Overall Readiness Score</h2>
            <p className="muted" style={{ marginBottom: 8 }}>Calculated from your matched skills, CGPA and project portfolio across current opportunities.</p>
            <ProgressBar value={data.readiness_score} />
          </div>
        </section>

        <div className="stats">
          <div className="card"><p className="muted">Completed</p><strong className="stat">{data.completed}</strong></div>
          <div className="card"><p className="muted">Pending</p><strong className="stat">{data.pending}</strong></div>
        </div>

        <div className="chart-grid">
          <section className="card"><h2>Skill gap frequency</h2>
            <Chart data={[{ type: "bar", x: gaps.map((g) => g.skill), y: gaps.map((g) => g.count), marker: { color: INDIGO } }]}
              layout={{ yaxis: { title: "Opportunities needing it", dtick: 1 } }} /></section>
          <section className="card"><h2>Match score distribution</h2>
            <Chart data={[{ type: "bar", x: data.score_distribution.map((d) => d.range), y: data.score_distribution.map((d) => d.count), marker: { color: "#0ea5e9" } }]}
              layout={{ xaxis: { title: "Match %" }, yaxis: { title: "Opportunities", dtick: 1 } }} /></section>
          <section className="card wide"><h2>Skill growth over time</h2>
            <Chart data={[{ type: "scatter", mode: "lines+markers", x: data.skill_growth.map((g) => g.month), y: data.skill_growth.map((g) => g.skills), line: { color: INDIGO } }]}
              layout={{ yaxis: { title: "Skills" } }} /></section>
        </div>

        <section className="card stack" style={{ marginTop: 16 }}>
          <h2>Top skills to learn next</h2>
          {top.map((g, i) => (
            <div className="step" key={g.skill}>
              <div className="row"><span style={{ color: "inherit" }}>{i + 1}. {g.skill}</span>{g.boost && <span>+{g.boost}% avg match score</span>}</div>
              <p className="muted">{g.reason || `Needed by ${g.count} of your opportunities.`}</p>
            </div>
          ))}
        </section>
      </main>
    </>
  );
}
