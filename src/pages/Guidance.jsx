import { useState } from "react";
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

export default function Guidance({ onOpenSearch }) {
  const me = useFetch(() => api.get("/students/me").then((r) => r.data), mockStudent);
  const stats = useFetch(() => api.get("/analytics/me").then((r) => r.data), mockAnalytics);
  const [goal, setGoal] = useState("");
  const [custom, setCustom] = useState("");
  const [road, setRoad] = useState(null);
  const [busy, setBusy] = useState(false);
  const [suggest, setSuggest] = useState(null);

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
    try {
      await api.put("/students/me", { ...me.data, goal_profession: career });
    } catch {
      /* demo mode */
    }
    toast.success(`Goal updated to ${career}`);
    generate(career);
  };

  if (me.loading) return <><Navbar onOpenSearch={onOpenSearch} /><Loader /></>;
  if (me.error) return <><Navbar onOpenSearch={onOpenSearch} /><main className="container"><ErrorMessage message={me.error} onRetry={me.refetch} /></main></>;

  const chosen = custom.trim() || goal;
  const weak = (stats.data?.skill_gaps || []).slice(0, 4).map((g) => g.skill);

  return (
    <>
      <Navbar onOpenSearch={onOpenSearch} />
      <main className="container">
        <div className="page-head">
          <div>
            <h1>Career Guidance</h1>
            <p>Explore fitting roles, compare career tracks, and track milestones toward your goal.</p>
          </div>
        </div>

        <div className="detail-grid" style={{ marginTop: 0 }}>
          <div className="stack-lg">
            <section className="surface-card stack">
              <h2>1. Choose a target role</h2>
              <div className="field" style={{ marginBottom: 0 }}>
                <label htmlFor="goal-select">Common paths</label>
                <select
                  id="goal-select"
                  value={goal}
                  onChange={(e) => {
                    setGoal(e.target.value);
                    setCustom("");
                  }}
                >
                  <option value="">Select a profession</option>
                  {GOALS.map((g) => <option key={g}>{g}</option>)}
                </select>
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label htmlFor="custom-goal">Or specify your own</label>
                <input
                  id="custom-goal"
                  placeholder="e.g. Distributed Systems Engineer"
                  value={custom}
                  onChange={(e) => setCustom(e.target.value)}
                />
              </div>
              <div className="row-inline">
                <button type="button" className="btn btn-primary" disabled={!chosen || busy} onClick={() => generate(chosen)}>
                  {busy ? "Generating…" : "Generate roadmap"}
                </button>
                <button type="button" className="btn btn-outline" disabled={busy} onClick={decide}>
                  Help me decide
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
                  {(me.data.interests || []).join(" · ") || "Not added"}
                </p>
              </div>
              <hr className="divider" />
              <div>
                <p className="muted" style={{ fontSize: "0.78rem", marginBottom: 8 }}>Current skills</p>
                <div className="tags">{me.data.skills.map((s) => <SkillTag key={s} name={s} />)}</div>
              </div>
              <hr className="divider" />
              <div>
                <p className="muted" style={{ fontSize: "0.78rem", marginBottom: 8 }}>Priority gaps</p>
                <div className="tags">{weak.map((s) => <SkillTag key={s} name={s} variant="miss" />)}</div>
              </div>
            </section>

            <section className="surface-card stack">
              <h2>Skill progression</h2>
              {skillProgress.map((p) => (
                <ProgressBar key={p.skill} label={`${p.skill}: ${p.before}% to ${p.after}%`} value={p.after} />
              ))}
              <p className="muted" style={{ fontSize: "0.78rem" }}>Updated as you complete verified opportunities.</p>
            </section>
          </div>
        </div>

        {road && (
          <section className="stack" style={{ marginTop: 32 }}>
            <h2>2. Roadmap to {road.goal}</h2>
            <RoadmapTimeline milestones={road.milestones} goalKey={road.goal} />
          </section>
        )}
      </main>
    </>
  );
}
