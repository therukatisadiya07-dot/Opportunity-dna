import { useState } from "react";
import Navbar from "../components/Navbar";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import ProfileForm from "../components/ProfileForm";
import ProgressBar from "../components/ProgressBar";
import CertificateCard from "../components/CertificateCard";
import SkillTag from "../components/SkillTag";
import EmptyState from "../components/EmptyState";
import useFetch from "../hooks/useFetch";
import api from "../services/api";
import { student as mockStudent } from "../mockData/student";
import { analytics as mockAnalytics } from "../mockData/analytics";
import { completeness } from "../utils/profile";
import { formatDate } from "../utils/date";

export default function Profile() {
  const me = useFetch(() => api.get("/students/me").then((r) => r.data), mockStudent);
  const stats = useFetch(() => api.get("/analytics/me").then((r) => r.data), mockAnalytics);
  const [live, setLive] = useState(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  if (me.loading) return <><Navbar /><Loader /></>;
  if (me.error) return <><Navbar /><main className="container"><ErrorMessage message={me.error} /></main></>;

  const profile = live || me.data;
  const certs = me.data.certificates || [];
  const completed = me.data.completed || [];
  const weaknesses = (stats.data?.skill_gaps || []).slice(0, 4).map((g) => g.skill);

  const save = async (data) => {
    setSaving(true); setMsg({ type: "", text: "" });
    try { await api.put("/students/me", data); setMsg({ type: "ok", text: "Profile saved." }); }
    catch (err) { setMsg(err.response ? { type: "err", text: "Could not save. Please try again." } : { type: "ok", text: "Saved locally (demo mode)." }); }
    localStorage.setItem("user_name", data.full_name);
    setSaving(false);
  };

  return (
    <>
      <Navbar />
      <main className="container">
        <h1>Student Profile</h1>
        <p className="muted">Keep your skills, projects and preferences updated for sharper matches.</p>
        <section className="card" style={{ margin: "16px 0" }}><ProgressBar label="Profile % complete" value={completeness(profile)} /></section>

        <div className="detail-grid">
          <section className="card">
            {msg.text && <div className={msg.type === "ok" ? "success" : "alert"} role="status" style={{ marginBottom: 12 }}>{msg.text}</div>}
            <ProfileForm initial={me.data} onSubmit={save} saving={saving} submitLabel="Save profile" onChange={setLive} />
          </section>

          <div className="stack">
            <section className="card stack">
              <h2>Strengths and weaknesses</h2>
              <div><p className="muted">Strengths (from your skills)</p><div className="tags" style={{ marginTop: 6 }}>{profile.skills.map((s) => <SkillTag key={s} name={s} />)}</div></div>
              <div><p className="muted">Weaknesses (most-needed skills you lack)</p><div className="tags" style={{ marginTop: 6 }}>{weaknesses.map((s) => <SkillTag key={s} name={s} variant="miss" />)}</div></div>
            </section>
            <section className="card stack">
              <h2>Certificates</h2>
              {certs.length ? certs.map((c) => <CertificateCard key={c.title} cert={c} />) : <EmptyState text="No certificates yet. Complete an opportunity to earn one." />}
            </section>
            <section className="card stack">
              <h2>Completed opportunities</h2>
              {completed.length ? completed.map((c) => <p key={c.title}><strong>{c.title}</strong><br /><span className="muted">{c.organization} · {formatDate(c.date)}</span></p>) : <EmptyState text="Nothing completed yet." />}
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
