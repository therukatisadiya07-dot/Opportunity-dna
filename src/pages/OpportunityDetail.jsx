import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import SkillTag from "../components/SkillTag";
import MatchScoreBadge from "../components/MatchScoreBadge";
import ReportModal from "../components/ReportModal";
import TrustBadge from "../components/TrustBadge";
import useFetch from "../hooks/useFetch";
import api from "../services/api";
import { opportunities } from "../mockData/opportunities";
import { daysLeft, formatDate } from "../utils/date";

const ICON = { pass: ["✓", "ok"], warn: ["!", "warnic"], fail: ["✕", "failic"] };

// Compare learning days needed vs days left before the deadline
function readiness(learnDays, left) {
  if (learnDays === 0) return { cls: "good", text: "You already have the required skills. You can apply now." };
  if (left < learnDays) return { cls: "bad", text: `Not enough time: ${learnDays} days of learning needed, only ${left} days left.` };
  if (left <= learnDays + 3) return { cls: "warn", text: `Tight: ${learnDays} days of learning needed, ${left} days left.` };
  return { cls: "good", text: `Achievable: ${learnDays} days of learning needed, ${left} days left.` };
}

export default function OpportunityDetail() {
  const { id } = useParams();
  const { data: opp, loading, error } = useFetch(
    () => api.get(`/opportunities/${id}`).then((r) => r.data),
    () => opportunities.find((o) => String(o.opportunity_id) === id),
    [id]
  );
  const [modal, setModal] = useState(false);
  const [done, setDone] = useState(false);
  const [report, setReport] = useState(false);

  if (loading) return <><Navbar /><Loader /></>;
  if (error || !opp) return <><Navbar /><main className="container"><ErrorMessage message="We could not find this opportunity." /><Link to="/dashboard" className="btn btn-outline" style={{ marginTop: 12 }}>Back to Dashboard</Link></main></>;

  const left = daysLeft(opp.deadline);
  const learnDays = (opp.readiness_plan || []).reduce((n, s) => n + s.days, 0);
  const status = readiness(learnDays, left);

  return (
    <>
      <Navbar />
      <main className="container">
        <Link to="/dashboard" className="btn btn-outline">← Back to Dashboard</Link>

        <section className="card detail-head" style={{ marginTop: 14 }}>
          <div className="top"><span className="badge type">{opp.type}</span><MatchScoreBadge score={opp.match_score} /></div>
          <h1>{opp.title}</h1>
          <p className="muted">{[opp.organization, opp.location, opp.stipend].filter(Boolean).join(" · ")}</p>
          <p>{opp.description}</p>
          <div className="detail-actions">
            <div>
              <strong style={{ fontSize: ".85rem" }}>Application Deadline: {formatDate(opp.deadline)}</strong>
              <p className="muted">{left >= 0 ? `${left} days left` : "Closed"}</p>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button className="btn btn-outline" onClick={() => setModal(true)} disabled={done}>{done ? "Completed ✓" : "Mark as Completed"}</button>
              <a className="btn btn-primary" href={opp.apply_url} target="_blank" rel="noopener noreferrer">Apply Now ↗</a>
            </div>
          </div>
          {done && <div className="success">Saved. Your certificate is now in your profile. <Link to="/resume"><strong>Update your resume</strong></Link></div>}
        </section>

        <div className="detail-grid">
          <div className="stack">
            <section className="card stack">
              <h2>Time to get ready</h2>
              <div className={`status ${status.cls}`}>{status.text}</div>
              <h2>Readiness Plan</h2>
              {(opp.readiness_plan || []).map((s, i) => (
                <div className="step" key={i}>
                  <div className="row"><span style={{ color: "inherit" }}>Step {i + 1}: {s.title}</span><span>{s.days} days</span></div>
                  <p className="muted">{s.detail}</p>
                </div>
              ))}
              {!opp.readiness_plan?.length && <p className="muted">No preparation needed.</p>}
            </section>

            {opp.resources?.length > 0 && (
              <section className="card">
                <h2 style={{ marginBottom: 8 }}>Learn the missing skills</h2>
                {opp.resources.map((r, i) => (
                  <div className="resource" key={i}>
                    <div><strong>{r.title}</strong><p className="muted">{r.skill} · {r.platform} · {r.duration}</p></div>
                    <a href={r.url} target="_blank" rel="noopener noreferrer">Watch</a>
                  </div>
                ))}
              </section>
            )}
          </div>

          <div className="stack">
            <section className="card stack">
              <h2>Skills Matched vs Missing</h2>
              <div><p className="muted">Matched skills</p><div className="tags" style={{ marginTop: 6 }}>{opp.matched_skills.map((s) => <SkillTag key={s} name={s} />)}</div></div>
              <div><p className="muted">Missing skills</p><div className="tags" style={{ marginTop: 6 }}>
                {opp.missing_skills.length ? opp.missing_skills.map((s) => <SkillTag key={s} name={s} variant="miss" />) : <span className="muted">None</span>}</div></div>
            </section>

            <section className="card stack">
              <h2>Eligibility Checks</h2>
              <ul className="checks">
                {(opp.eligibility || []).map((c, i) => (
                  <li key={i}><span className={ICON[c.status][1]} aria-label={c.status}>{ICON[c.status][0]}</span>{c.label}</li>
                ))}
              </ul>
            </section>

            {opp.trust_score !== undefined && (
              <section className="card stack">
                <h2>Trust check <TrustBadge score={opp.trust_score} label={opp.trust_label} /></h2>
                <ul className="checks">{(opp.trust_reasons || []).map((r, i) => <li key={i}><span className="ok">✓</span>{r}</li>)}</ul>
                <p className="muted">Automated assessment. Verify before paying or sharing documents.</p>
                <div><button className="btn btn-outline" onClick={() => setReport(true)}>Report this listing</button></div>
              </section>
            )}
          </div>
        </div>
      </main>
      {report && <ReportModal id={opp.opportunity_id} onClose={() => setReport(false)} />}
      {modal && <CompleteModal id={opp.opportunity_id} onClose={() => setModal(false)} onDone={() => { setModal(false); setDone(true); }} />}
    </>
  );
}

// Upload a certificate and notes; falls back to a local success if the API is offline
function CompleteModal({ id, onClose, onDone }) {
  const [file, setFile] = useState(null);
  const [notes, setNotes] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (file && file.size > 5 * 1024 * 1024) return setErr("Certificate must be under 5 MB.");
    setSaving(true);
    const body = new FormData();
    if (file) body.append("certificate", file);
    body.append("notes", notes);
    try { await api.post(`/opportunities/${id}/complete`, body); } catch (error) {
      if (error.response) { setErr("Could not save. Please try again."); setSaving(false); return; }
    }
    onDone();
  };

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="Mark as completed">
      <form className="modal" onSubmit={submit}>
        <h2>Mark as completed</h2>
        {err && <div className="alert" role="alert">{err}</div>}
        <div className="field"><label htmlFor="cert">Certificate (PDF or image, max 5 MB)</label>
          <input id="cert" type="file" accept=".pdf,image/*" onChange={(e) => setFile(e.target.files[0])} /></div>
        <div className="field"><label htmlFor="notes">Notes</label>
          <textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="What did you build or learn?" /></div>
        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={saving}>{saving ? "Saving…" : "Save"}</button>
        </div>
      </form>
    </div>
  );
}
