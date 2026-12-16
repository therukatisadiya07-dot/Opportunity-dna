import { useState } from "react";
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

export default function Guidance() {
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
    try { const { data } = await api.post("/guidance/path", { goal: g }); setRoad(data); }
    catch { setRoad(buildRoadmap(g)); }
    setBusy(false);
  };

  const decide = async () => {
    setBusy(true);
    try { const { data } = await api.get("/guidance/suggestions"); setSuggest(data); }
    catch { setSuggest(careerSuggestions); }
    setBusy(false);
  };

  const choose = async (career) => {
    setGoal(career);
    try { await api.put("/students/me", { ...me.data, goal_profession: career }); } catch { /* demo */ }
    generate(career);
  };

  if (me.loading) return <><Navbar /><Loader /></>;
  if (me.error) return <><Navbar /><main className="container"><ErrorMessage message={me.error} /></main></>;

  const chosen = custom.trim() || goal;
  const weak = (stats.data?.skill_gaps || []).slice(0, 4).map((g) => g.skill);

  return (
    <>
      <Navbar />
      <main className="container">
        <h1>Guidance</h1>
        <p className="muted">We guide you step by step toward the right path.</p>

        <div className="detail-grid">
          <div className="stack">
            <section className="card stack">
              <h2>Step 1: What is your goal profession?</h2>
              <div className="field" style={{ marginBottom: 0 }}>
                <select value={goal} onChange={(e) => { setGoal(e.target.value); setCustom(""); }} aria-label="Goal profession">
                  <option value="">Select a profession</option>{GOALS.map((g) => <option key={g}>{g}</option>)}</select>
              </div>
              <input className="input" placeholder="Or type your own" aria-label="Custom goal" value={custom} onChange={(e) => setCustom(e.target.value)} />
              <div className="row-inline">
                <button className="btn btn-primary" disabled={!chosen || busy} onClick={() => generate(chosen)}>{busy ? "Working…" : "Generate my path"}</button>
                <button className="btn btn-outline" disabled={busy} onClick={decide}>Help me decide</button>
              </div>
            </section>

            {suggest && (
              <section className="card stack">
                <h2>Careers that fit you</h2>
                {suggest.map((s) => (
                  <div className="step" key={s.career}>
                    <div className="row"><span style={{ color: "inherit" }}>{s.career}</span><span>{s.fit}% fit</span></div>
                    <p className="muted">{s.why}</p>
                    <button className="btn btn-outline" style={{ marginTop: 8 }} onClick={() => choose(s.career)}>Choose this goal</button>
                  </div>
                ))}
              </section>
            )}

            {road && (<section className="stack"><h2>Step 2: Your path to {road.goal}</h2><RoadmapTimeline milestones={road.milestones} /></section>)}
          </div>

          <div className="stack">
            <section className="card stack">
              <h2>Your profile at a glance</h2>
              <div><p className="muted">Interests</p><div className="tags" style={{ marginTop: 6 }}>{(me.data.interests || []).map((s) => <span key={s} className="badge type">{s}</span>)}</div></div>
              <div><p className="muted">Strengths</p><div className="tags" style={{ marginTop: 6 }}>{me.data.skills.map((s) => <SkillTag key={s} name={s} />)}</div></div>
              <div><p className="muted">Weaknesses</p><div className="tags" style={{ marginTop: 6 }}>{weak.map((s) => <SkillTag key={s} name={s} variant="miss" />)}</div></div>
            </section>
            <section className="card stack">
              <h2>Skill progress (before and after)</h2>
              {skillProgress.map((p) => <div key={p.skill}><ProgressBar label={`${p.skill}: ${p.before}% to ${p.after}%`} value={p.after} /></div>)}
              <p className="muted">Updated after every completed opportunity.</p>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
