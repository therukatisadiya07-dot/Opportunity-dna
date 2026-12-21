import { useState } from "react";
import { Check, Palette } from "lucide-react";
import { toast } from "sonner";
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
import { THEMES, useTheme } from "../context/ThemeContext";

const THEME_PREVIEW = {
  obsidian: { bar: "#141820", box1: "#11151c", box2: "#1b212b", text: "#e6edf3" },
  graphite: { bar: "#1f2126", box1: "#1b1d22", box2: "#262930", text: "#e4e6eb" },
  arctic: { bar: "#e9edf2", box1: "#ffffff", box2: "#f1f4f8", text: "#0f172a" },
  ocean: { bar: "#0d1f30", box1: "#0a1927", box2: "#11283c", text: "#e2f1f8" },
  emerald: { bar: "#101d16", box1: "#0c1812", box2: "#14271e", text: "#e2f3ea" },
};

export default function Profile({ onOpenSearch }) {
  const { theme, setTheme, currentTheme } = useTheme();
  const me = useFetch(() => api.get("/students/me").then((r) => r.data), mockStudent);
  const stats = useFetch(() => api.get("/analytics/me").then((r) => r.data), mockAnalytics);
  const [live, setLive] = useState(null);
  const [saving, setSaving] = useState(false);

  if (me.loading) return <><Navbar onOpenSearch={onOpenSearch} /><Loader /></>;
  if (me.error) return <><Navbar onOpenSearch={onOpenSearch} /><main className="container"><ErrorMessage message={me.error} onRetry={me.refetch} /></main></>;

  const profile = live || me.data;
  const certs = me.data.certificates || [];
  const completed = me.data.completed || [];
  const weaknesses = (stats.data?.skill_gaps || []).slice(0, 4).map((g) => g.skill);
  const pct = completeness(profile);

  const save = async (data) => {
    setSaving(true);
    try {
      await api.put("/students/me", data);
      toast.success("Profile updated");
    } catch (err) {
      if (err.response) toast.error("Could not save profile. Please try again.");
      else toast.success("Saved locally (demo mode)");
    }
    localStorage.setItem("user_name", data.full_name);
    setSaving(false);
  };

  return (
    <>
      <Navbar onOpenSearch={onOpenSearch} />
      <main className="container">
        <div className="page-head">
          <div>
            <h1>Student Profile</h1>
            <p>Maintain accurate skills, projects, and preferences for sharper opportunity matching.</p>
          </div>
          <div style={{ minWidth: 220 }}>
            <ProgressBar label="Profile completion" value={pct} />
          </div>
        </div>

        {/* Exclusive Appearance & Theme Studio */}
        <section className="surface-card stack-lg" aria-label="Appearance and theme settings" style={{ marginBottom: 24 }}>
          <div className="row-between">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div className="bento-icon-tile" aria-hidden="true">
                <Palette size={18} strokeWidth={1.8} />
              </div>
              <div>
                <h2>Appearance & Theme</h2>
                <p className="muted" style={{ fontSize: "0.84rem" }}>
                  Choose the workspace palette used across your dashboard, charts, and 3D visuals.
                </p>
              </div>
            </div>
            <span className="muted" style={{ fontSize: "0.78rem" }}>
              Active: <strong style={{ color: "var(--text)" }}>{currentTheme.name}</strong>
            </span>
          </div>

          <div className="theme-studio-grid" role="radiogroup" aria-label="Select theme">
            {THEMES.map((t) => {
              const active = t.id === theme;
              const p = THEME_PREVIEW[t.id] || THEME_PREVIEW.obsidian;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`theme-preview-card ${active ? "active" : ""}`}
                  onClick={() => {
                    if (t.id === theme) return;
                    setTheme(t.id);
                    toast.success(`Theme switched to ${t.name}`);
                  }}
                >
                  <div className="theme-mini-ui" style={{ background: t.swatch }} aria-hidden="true">
                    <div className="theme-mini-bar">
                      <span style={{ width: 8, height: 8, borderRadius: "50%", background: t.accent, display: "inline-block" }} />
                      <span className="theme-mini-line" style={{ width: "42%", background: p.bar }} />
                      <span className="theme-mini-line" style={{ width: "18%", background: t.accent, marginLeft: "auto" }} />
                    </div>
                    <div className="theme-mini-blocks">
                      <div className="theme-mini-box" style={{ background: p.box1 }} />
                      <div className="theme-mini-box" style={{ background: p.box2 }} />
                    </div>
                  </div>
                  <div className="row-between" style={{ gap: 8 }}>
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ display: "block", fontSize: "0.86rem", fontWeight: 600 }}>{t.name}</strong>
                      <span className="muted" style={{ fontSize: "0.75rem" }}>
                        {t.desc} · {t.mode === "light" ? "Light" : "Dark"}
                      </span>
                    </div>
                    {active && (
                      <span
                        aria-hidden="true"
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: "50%",
                          display: "grid",
                          placeItems: "center",
                          background: "var(--primary)",
                          color: "var(--primary-ink)",
                          flexShrink: 0,
                        }}
                      >
                        <Check size={13} strokeWidth={2.5} />
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <div className="detail-grid">
          <section className="surface-card">
            <ProfileForm initial={me.data} onSubmit={save} saving={saving} submitLabel="Save profile" onChange={setLive} />
          </section>

          <div className="stack-lg">
            <section className="surface-card stack">
              <h2>Strengths and gaps</h2>
              <div>
                <p className="muted" style={{ fontSize: "0.78rem", marginBottom: 8 }}>Current skills</p>
                <div className="tags">{(profile.skills || []).map((s) => <SkillTag key={s} name={s} />)}</div>
              </div>
              <hr className="divider" />
              <div>
                <p className="muted" style={{ fontSize: "0.78rem", marginBottom: 8 }}>Most-requested missing skills</p>
                <div className="tags">{weaknesses.map((s) => <SkillTag key={s} name={s} variant="miss" />)}</div>
              </div>
            </section>

            <section className="surface-card stack">
              <h2>Certificates</h2>
              {certs.length ? (
                <div>{certs.map((c) => <CertificateCard key={c.title} cert={c} />)}</div>
              ) : (
                <EmptyState text="No certificates yet. Complete an opportunity to add one." />
              )}
            </section>

            <section className="surface-card stack">
              <h2>Completed opportunities</h2>
              {completed.length ? (
                <div>
                  {completed.map((c) => (
                    <div key={c.title} className="cert-item">
                      <div>
                        <strong style={{ display: "block" }}>{c.title}</strong>
                        <span className="muted" style={{ fontSize: "0.78rem" }}>{c.organization}</span>
                      </div>
                      <span className="muted tabular-nums" style={{ fontSize: "0.76rem" }}>{formatDate(c.date)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState text="No completed opportunities recorded yet." />
              )}
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
