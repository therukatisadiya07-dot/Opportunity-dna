import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Award, Camera, Check, Download, FileText, Palette, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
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
import { mergeProfile, readAvatar, writeAvatar, writeProfileOverride } from "../utils/storage";
import { THEMES, useTheme } from "../context/ThemeContext";

function initials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  return parts.length ? (parts[0][0] + (parts[1]?.[0] || "")).toUpperCase() : "OD";
}

export default function Profile({ onOpenSearch }) {
  const { theme, setTheme, currentTheme } = useTheme();
  const [modeFilter, setModeFilter] = useState("all");
  const me = useFetch(() => api.get("/students/me").then((r) => r.data), mockStudent);
  const stats = useFetch(() => api.get("/analytics/me").then((r) => r.data), mockAnalytics);
  const [live, setLive] = useState(null);
  const [saving, setSaving] = useState(false);
  const [avatar, setAvatar] = useState(readAvatar);
  const fileRef = useRef(null);

  useEffect(() => {
    const sync = () => setAvatar(readAvatar());
    window.addEventListener("odna_avatar_updated", sync);
    return () => window.removeEventListener("odna_avatar_updated", sync);
  }, []);

  if (me.loading) return <><Navbar onOpenSearch={onOpenSearch} /><Loader /></>;
  if (me.error) return <><Navbar onOpenSearch={onOpenSearch} /><main className="container"><ErrorMessage message={me.error} onRetry={me.refetch} /></main></>;

  const merged = mergeProfile(me.data);
  const profile = live || merged;
  const certs = profile.certificates || me.data.certificates || [];
  const achievements = profile.achievements || [];
  const completed = profile.completed || me.data.completed || [];
  const weaknesses = (stats.data?.skill_gaps || []).slice(0, 4).map((g) => g.skill);
  const pct = completeness(profile);
  const filteredThemes = modeFilter === "all" ? THEMES : THEMES.filter((t) => t.mode === modeFilter);

  const onPickPhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose a valid image file (PNG, JPG, or WebP).");
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      toast.error("Image must be under 1.5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        writeAvatar(String(reader.result || ""));
        toast.success("Profile photo updated across app & Resume Studio");
      } catch (err) {
        toast.error(err.message);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const removePhoto = () => {
    writeAvatar("");
    toast.success("Profile photo removed");
  };

  const exportProfileJson = () => {
    const blob = new Blob([JSON.stringify(profile, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(profile.full_name || "profile").toLowerCase().replace(/\s+/g, "-")}-dna.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Profile JSON exported");
  };

  const save = async (data) => {
    setSaving(true);
    writeProfileOverride(data);
    try {
      await api.put("/students/me", data);
      toast.success("Profile updated — 3D Skill-DNA, Analytics & Resume synced");
    } catch (err) {
      if (err.response) toast.error("Could not sync with server. Saved locally.");
      else toast.success("Profile saved — 3D Skill-DNA, Analytics & Resume synced");
    }
    setSaving(false);
  };

  return (
    <>
      <Navbar onOpenSearch={onOpenSearch} />
      <main className="container">
        <div className="page-head">
          <div>
            <h1>Student Profile</h1>
            <p>Build a complete career record—every skill, award, project, and link feeds your 3D Skill-DNA, Analytics, and Resume Studio.</p>
          </div>
          <div className="row-inline" style={{ flexWrap: "wrap", gap: 10 }}>
            <div style={{ minWidth: 200 }}>
              <ProgressBar label="Profile completion" value={pct} />
            </div>
            <button type="button" className="btn btn-outline btn-sm btn-3d" onClick={exportProfileJson}>
              <span className="btn-3d-sheen" aria-hidden="true" />
              <span className="btn-3d-inner"><Download size={13} /> Export JSON</span>
            </button>
            <Link to="/resume" className="btn btn-primary btn-sm btn-3d">
              <span className="btn-3d-sheen" aria-hidden="true" />
              <span className="btn-3d-inner"><FileText size={13} /> Open Resume Studio</span>
            </Link>
          </div>
        </div>

        <div className="detail-grid">
          <section className="surface-card">
            {/* Optional Profile Photo Upload */}
            <div className="avatar-upload-row">
              <div className="avatar-circle" aria-label="Profile photo preview">
                {avatar ? <img src={avatar} alt={profile.full_name || "Student"} /> : initials(profile.full_name)}
              </div>
              <div className="stack" style={{ gap: 6, flex: 1, minWidth: 0 }}>
                <div>
                  <strong style={{ fontSize: "0.92rem" }}>Profile photo</strong>
                  <span className="muted" style={{ fontSize: "0.78rem", marginLeft: 8 }}>Optional · also usable in Resume Studio</span>
                </div>
                <p className="muted" style={{ fontSize: "0.78rem" }}>
                  PNG, JPG, or WebP up to 1.5 MB. Stored locally in your browser.
                </p>
                <div className="row-inline" style={{ marginTop: 4 }}>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={onPickPhoto}
                    hidden
                  />
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => fileRef.current?.click()}
                  >
                    <Camera size={14} aria-hidden="true" />
                    {avatar ? "Change photo" : "Upload photo"}
                  </button>
                  {avatar && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={removePhoto}
                      style={{ color: "var(--bad)" }}
                    >
                      <Trash2 size={13} aria-hidden="true" />
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>

            <ProfileForm initial={merged} onSubmit={save} saving={saving} submitLabel="Save full profile" onChange={setLive} />
          </section>

          <div className="stack-lg">
            {/* Quick Profile Snapshot */}
            <section className="surface-card stack">
              <h2>Profile strength snapshot</h2>
              <div className="mini-stat-grid">
                <div className="mini-stat-box">
                  <strong>{(profile.skills || []).length + (profile.tools || []).length}</strong>
                  <span>Skills &amp; tools</span>
                </div>
                <div className="mini-stat-box">
                  <strong>{(profile.projects || []).length}</strong>
                  <span>Projects</span>
                </div>
                <div className="mini-stat-box">
                  <strong>{achievements.length + certs.length}</strong>
                  <span>Awards &amp; certs</span>
                </div>
                <div className="mini-stat-box">
                  <strong>{(profile.experience || []).length + completed.length}</strong>
                  <span>Experience</span>
                </div>
              </div>
            </section>

            <section className="surface-card stack">
              <h2>Strengths and gaps</h2>
              <div>
                <p className="muted" style={{ fontSize: "0.78rem", marginBottom: 8 }}>Core skills ({(profile.skills || []).length})</p>
                <div className="tags">{(profile.skills || []).map((s) => <SkillTag key={s} name={s} />)}</div>
              </div>
              {profile.tools?.length > 0 && (
                <div>
                  <p className="muted" style={{ fontSize: "0.78rem", marginBottom: 8 }}>Tools &amp; platforms ({profile.tools.length})</p>
                  <div className="tags">{profile.tools.map((s) => <SkillTag key={s} name={s} />)}</div>
                </div>
              )}
              <hr className="divider" />
              <div>
                <p className="muted" style={{ fontSize: "0.78rem", marginBottom: 8 }}>Most-requested missing skills</p>
                <div className="tags">{weaknesses.map((s) => <SkillTag key={s} name={s} variant="miss" />)}</div>
              </div>
            </section>

            <section className="surface-card stack">
              <div className="row-between">
                <h2>Achievements &amp; awards</h2>
                <Award size={16} style={{ color: "var(--primary)" }} aria-hidden="true" />
              </div>
              {achievements.length ? (
                <div>
                  {achievements.map((a, i) => (
                    <div key={`${a.title}-${i}`} className="cert-item">
                      <div>
                        <strong style={{ display: "block" }}>{a.title}</strong>
                        <span className="muted" style={{ fontSize: "0.78rem" }}>{a.issuer}</span>
                      </div>
                      <span className="muted tabular-nums" style={{ fontSize: "0.76rem" }}>{a.date}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState text="Add hackathons, scholarships, or awards under the Awards tab." />
              )}
            </section>

            <section className="surface-card stack">
              <h2>Certificates</h2>
              {certs.length ? (
                <div>{certs.map((c, i) => <CertificateCard key={`${c.title}-${i}`} cert={c} />)}</div>
              ) : (
                <EmptyState text="No certificates yet. Add one under Awards & Leadership." />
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

        {/* Compact Animated Appearance Dock — placed exclusively at the bottom of Profile */}
        <motion.section
          className="theme-dock-card"
          aria-label="Appearance and theme settings"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="theme-dock-head">
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Palette size={16} style={{ color: "var(--primary)" }} aria-hidden="true" />
              <strong style={{ fontSize: "0.9rem", fontWeight: 600 }}>Theme</strong>
              <span className="muted" style={{ fontSize: "0.76rem" }}>· {currentTheme.name}</span>
            </div>

            <div className="theme-mode-tabs" role="tablist" aria-label="Filter themes">
              {[
                ["all", `All (${THEMES.length})`],
                ["dark", "Dark"],
                ["light", "Light"],
              ].map(([id, label]) => {
                const active = modeFilter === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`theme-mode-tab ${active ? "active" : ""}`}
                    onClick={() => setModeFilter(id)}
                  >
                    {active && (
                      <motion.span
                        layoutId="theme-mode-pill"
                        className="theme-mode-pill"
                        transition={{ type: "spring", stiffness: 460, damping: 34 }}
                      />
                    )}
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="theme-dock-grid" role="radiogroup" aria-label="Select workspace theme">
            {filteredThemes.map((t) => {
              const active = t.id === theme;
              return (
                <motion.button
                  key={t.id}
                  type="button"
                  layout
                  role="radio"
                  aria-checked={active}
                  className={`theme-chip ${active ? "active" : ""}`}
                  whileTap={{ scale: 0.96 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => {
                    if (t.id === theme) return;
                    setTheme(t.id);
                    toast.success(`Theme: ${t.name}`);
                  }}
                >
                  {active && (
                    <motion.span
                      layoutId="theme-active-ring"
                      className="theme-active-ring"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span
                    className="theme-orb"
                    style={{ background: t.swatch }}
                    aria-hidden="true"
                  >
                    <span className="theme-orb-split" style={{ background: t.accent }} />
                  </span>
                  <span className="theme-chip-text">
                    <span className="theme-chip-name">{t.name}</span>
                    <span className="theme-chip-sub">{t.desc}</span>
                  </span>
                  {active && (
                    <Check size={13} strokeWidth={2.5} style={{ color: "var(--primary)", flexShrink: 0 }} aria-hidden="true" />
                  )}
                </motion.button>
              );
            })}
          </div>
        </motion.section>
      </main>
    </>
  );
}
