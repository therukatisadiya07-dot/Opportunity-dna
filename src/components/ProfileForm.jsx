import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Award, Briefcase, Code2, Plus, Trash2, User } from "lucide-react";
import TagInput from "./TagInput";
import { CATEGORIES } from "./CategoryChips";

const YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year", "Postgraduate", "Graduate"];
const TYPES = CATEGORIES.filter((c) => c !== "All");

const TABS = [
  { id: "basics", label: "Basics & Links", icon: User },
  { id: "skills", label: "Skills & Goals", icon: Code2 },
  { id: "work", label: "Experience & Projects", icon: Briefcase },
  { id: "awards", label: "Awards & Leadership", icon: Award },
];

export default function ProfileForm({ initial, onSubmit, submitLabel, saving, onChange }) {
  const [tab, setTab] = useState("basics");
  const [f, setF] = useState({
    skills: [],
    tools: [],
    soft_skills: [],
    languages: [],
    projects: [],
    experience: [],
    achievements: [],
    certificates: [],
    leadership: [],
    interests: [],
    preferred_types: [],
    ...initial,
  });

  const [proj, setProj] = useState({ title: "", stack: "", link: "", description: "" });
  const [exp, setExp] = useState({ role: "", organization: "", duration: "", description: "" });
  const [ach, setAch] = useState({ title: "", issuer: "", date: "", description: "" });
  const [lead, setLead] = useState({ role: "", organization: "", duration: "", description: "" });
  const [cert, setCert] = useState({ title: "", issuer: "", date: "", url: "" });
  const [errors, setErrors] = useState({});

  const set = (patch) => {
    const next = { ...f, ...patch };
    setF(next);
    onChange?.(next);
  };
  const input = (name) => ({ id: name, value: f[name] ?? "", onChange: (e) => set({ [name]: e.target.value }) });

  const addProject = () => {
    if (!proj.title.trim()) return;
    set({
      projects: [
        ...f.projects,
        {
          title: proj.title.trim(),
          stack: proj.stack.trim(),
          link: proj.link.trim(),
          description: proj.description.trim(),
        },
      ],
    });
    setProj({ title: "", stack: "", link: "", description: "" });
  };

  const addExperience = () => {
    if (!exp.role.trim() || !exp.organization.trim()) return;
    set({
      experience: [
        ...f.experience,
        {
          role: exp.role.trim(),
          organization: exp.organization.trim(),
          duration: exp.duration.trim(),
          description: exp.description.trim(),
        },
      ],
    });
    setExp({ role: "", organization: "", duration: "", description: "" });
  };

  const addAchievement = () => {
    if (!ach.title.trim()) return;
    set({
      achievements: [
        ...f.achievements,
        {
          title: ach.title.trim(),
          issuer: ach.issuer.trim(),
          date: ach.date.trim(),
          description: ach.description.trim(),
        },
      ],
    });
    setAch({ title: "", issuer: "", date: "", description: "" });
  };

  const addLeadership = () => {
    if (!lead.role.trim() || !lead.organization.trim()) return;
    set({
      leadership: [
        ...f.leadership,
        {
          role: lead.role.trim(),
          organization: lead.organization.trim(),
          duration: lead.duration.trim(),
          description: lead.description.trim(),
        },
      ],
    });
    setLead({ role: "", organization: "", duration: "", description: "" });
  };

  const addCert = () => {
    if (!cert.title.trim()) return;
    set({
      certificates: [
        ...f.certificates,
        {
          title: cert.title.trim(),
          issuer: cert.issuer.trim(),
          date: cert.date || new Date().toISOString().slice(0, 10),
          url: cert.url.trim() || "#",
        },
      ],
    });
    setCert({ title: "", issuer: "", date: "", url: "" });
  };

  const toggleType = (t) =>
    set({
      preferred_types: f.preferred_types.includes(t)
        ? f.preferred_types.filter((x) => x !== t)
        : [...f.preferred_types, t],
    });

  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (!f.full_name?.trim()) er.full_name = "Enter your name.";
    if (!f.college?.trim()) er.college = "Enter your college.";
    const g = Number(f.cgpa);
    if (f.cgpa === "" || f.cgpa == null || isNaN(g) || g < 0 || g > 10) er.cgpa = "CGPA must be between 0 and 10.";
    setErrors(er);
    if (Object.keys(er).length) {
      setTab("basics");
      return;
    }
    onSubmit({ ...f, cgpa: g });
  };

  return (
    <form onSubmit={submit} noValidate>
      {/* Animated multi-section tab bar */}
      <div className="profile-form-tabs" role="tablist" aria-label="Profile sections">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`profile-tab-btn ${active ? "active" : ""}`}
              onClick={() => setTab(t.id)}
            >
              {active && (
                <motion.span
                  layoutId="profile-tab-pill"
                  className="profile-tab-pill"
                  transition={{ type: "spring", stiffness: 460, damping: 34 }}
                />
              )}
              <Icon size={14} style={{ position: "relative", zIndex: 1 }} aria-hidden="true" />
              <span style={{ position: "relative", zIndex: 1 }}>{t.label}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        >
          {tab === "basics" && (
            <div className="stack-lg">
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="full_name">Full name</label>
                  <input {...input("full_name")} placeholder="e.g. Aarav Sharma" />
                  {errors.full_name && <span className="field-error">{errors.full_name}</span>}
                </div>
                <div className="field">
                  <label htmlFor="goal_profession">Target role / goal profession</label>
                  <input placeholder="e.g. Full-stack Developer" {...input("goal_profession")} />
                </div>
                <div className="field" style={{ gridColumn: "1 / -1" }}>
                  <label htmlFor="headline">Professional headline</label>
                  <input placeholder="e.g. CS Undergraduate building scalable web & AI products" {...input("headline")} />
                </div>
                <div className="field">
                  <label htmlFor="email">Email address</label>
                  <input type="email" placeholder="you@university.edu" {...input("email")} />
                </div>
                <div className="field">
                  <label htmlFor="phone">Phone number</label>
                  <input placeholder="+91 98765 43210" {...input("phone")} />
                </div>
                <div className="field">
                  <label htmlFor="location">Location</label>
                  <input placeholder="City, Country" {...input("location")} />
                </div>
                <div className="field">
                  <label htmlFor="college">College / University</label>
                  <input {...input("college")} />
                  {errors.college && <span className="field-error">{errors.college}</span>}
                </div>
                <div className="field">
                  <label htmlFor="branch">Branch / Degree / Major</label>
                  <input {...input("branch")} />
                </div>
                <div className="field">
                  <label htmlFor="year">Year of study</label>
                  <select {...input("year")}>
                    <option value="">Select</option>
                    {YEARS.map((y) => <option key={y}>{y}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="cgpa">CGPA (out of 10)</label>
                  <input type="number" step="0.01" {...input("cgpa")} />
                  {errors.cgpa && <span className="field-error">{errors.cgpa}</span>}
                </div>
              </div>

              <div className="field">
                <label htmlFor="bio">About / Career summary</label>
                <textarea
                  id="bio"
                  className="input"
                  rows={3}
                  style={{ padding: 11, lineHeight: 1.5 }}
                  placeholder="Briefly describe your strengths, domains of interest, and what you love building…"
                  value={f.bio ?? ""}
                  onChange={(e) => set({ bio: e.target.value })}
                />
              </div>

              <div className="form-grid">
                <div className="field">
                  <label htmlFor="github">GitHub profile URL</label>
                  <input type="url" placeholder="https://github.com/username" {...input("github")} />
                </div>
                <div className="field">
                  <label htmlFor="linkedin">LinkedIn profile URL</label>
                  <input type="url" placeholder="https://linkedin.com/in/username" {...input("linkedin")} />
                </div>
                <div className="field" style={{ gridColumn: "1 / -1" }}>
                  <label htmlFor="portfolio">Personal portfolio / website</label>
                  <input type="url" placeholder="https://yourname.dev" {...input("portfolio")} />
                </div>
              </div>
            </div>
          )}

          {tab === "skills" && (
            <div className="stack">
              <TagInput
                label="Core technical skills (mapped live to 3D Skill-DNA)"
                values={f.skills}
                onChange={(skills) => set({ skills })}
                placeholder="Type a skill (e.g. TypeScript, Python) and press Enter"
              />
              <TagInput
                label="Tools, frameworks & platforms"
                values={f.tools}
                onChange={(tools) => set({ tools })}
                placeholder="e.g. Docker, PostgreSQL, FastAPI, Figma"
              />
              <TagInput
                label="Soft skills & strengths"
                values={f.soft_skills}
                onChange={(soft_skills) => set({ soft_skills })}
                placeholder="e.g. Leadership, Problem Solving, Technical Writing"
              />
              <TagInput
                label="Languages spoken"
                values={f.languages}
                onChange={(languages) => set({ languages })}
                placeholder="e.g. English (Fluent), Hindi (Native)"
              />
              <TagInput
                label="Areas of interest"
                values={f.interests}
                onChange={(interests) => set({ interests })}
                placeholder="e.g. AI, Open Source, Cloud Systems"
              />

              <div className="field">
                <label>Preferred opportunity types</label>
                <div className="chips chips-wrap">
                  {TYPES.map((t) => (
                    <button
                      type="button"
                      key={t}
                      aria-pressed={f.preferred_types.includes(t)}
                      className={`chip ${f.preferred_types.includes(t) ? "active" : ""}`}
                      onClick={() => toggleType(t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "work" && (
            <div className="stack-lg">
              {/* Experience entries */}
              <div className="field">
                <label>Work experience &amp; internships ({f.experience.length})</label>
                {f.experience.map((e, i) => (
                  <div className="proj-item" key={`${e.role}-${i}`}>
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ fontSize: "0.9rem" }}>{e.role} · {e.organization}</strong>
                      {e.duration && <span className="muted" style={{ fontSize: "0.74rem", display: "block" }}>{e.duration}</span>}
                      {e.description && <p className="muted" style={{ fontSize: "0.8rem", marginTop: 2 }}>{e.description}</p>}
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => set({ experience: f.experience.filter((_, idx) => idx !== i) })}
                      aria-label={`Remove ${e.role}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
                <div className="entry-adder-box">
                  <div className="form-grid">
                    <input className="input" placeholder="Role / Title (e.g. Software Intern)" value={exp.role} onChange={(e) => setExp({ ...exp, role: e.target.value })} />
                    <input className="input" placeholder="Organization / Company" value={exp.organization} onChange={(e) => setExp({ ...exp, organization: e.target.value })} />
                  </div>
                  <input className="input" placeholder="Duration (e.g. May 2026 – Jul 2026)" value={exp.duration} onChange={(e) => setExp({ ...exp, duration: e.target.value })} />
                  <textarea className="input" rows={2} style={{ padding: 10 }} placeholder="Key impact, metrics & responsibilities…" value={exp.description} onChange={(e) => setExp({ ...exp, description: e.target.value })} />
                  <div>
                    <button type="button" className="btn btn-outline btn-sm" onClick={addExperience}>
                      <Plus size={13} /> Add experience
                    </button>
                  </div>
                </div>
              </div>

              {/* Project entries */}
              <div className="field">
                <label>Projects ({f.projects.length})</label>
                {f.projects.map((p, i) => (
                  <div className="proj-item" key={`${p.title}-${i}`}>
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ fontSize: "0.9rem" }}>{p.title}</strong>
                      {p.stack && <span className="muted" style={{ fontSize: "0.74rem", display: "block" }}>{p.stack}</span>}
                      <p className="muted" style={{ fontSize: "0.8rem", marginTop: 2 }}>{p.description}</p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => set({ projects: f.projects.filter((_, idx) => idx !== i) })}
                      aria-label={`Remove ${p.title}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
                <div className="entry-adder-box">
                  <div className="form-grid">
                    <input className="input" placeholder="Project title" aria-label="Project title" value={proj.title} onChange={(e) => setProj({ ...proj, title: e.target.value })} />
                    <input className="input" placeholder="Tech stack (e.g. React, FastAPI)" aria-label="Project tech stack" value={proj.stack} onChange={(e) => setProj({ ...proj, stack: e.target.value })} />
                  </div>
                  <input className="input" type="url" placeholder="GitHub / Live demo URL (optional)" value={proj.link} onChange={(e) => setProj({ ...proj, link: e.target.value })} />
                  <textarea className="input" rows={2} style={{ padding: 10 }} placeholder="What did you build and what impact did it have?" aria-label="Project description" value={proj.description} onChange={(e) => setProj({ ...proj, description: e.target.value })} />
                  <div>
                    <button type="button" className="btn btn-outline btn-sm" onClick={addProject}>
                      <Plus size={13} /> Add project
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "awards" && (
            <div className="stack-lg">
              {/* Achievements */}
              <div className="field">
                <label>Achievements &amp; awards ({f.achievements.length})</label>
                {f.achievements.map((a, i) => (
                  <div className="proj-item" key={`${a.title}-${i}`}>
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ fontSize: "0.9rem" }}>{a.title}</strong>
                      <span className="muted" style={{ fontSize: "0.74rem", display: "block" }}>
                        {[a.issuer, a.date].filter(Boolean).join(" · ")}
                      </span>
                      {a.description && <p className="muted" style={{ fontSize: "0.8rem", marginTop: 2 }}>{a.description}</p>}
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => set({ achievements: f.achievements.filter((_, idx) => idx !== i) })}
                      aria-label={`Remove ${a.title}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
                <div className="entry-adder-box">
                  <input className="input" placeholder="Award or milestone (e.g. Hackathon Finalist, Dean's List)" value={ach.title} onChange={(e) => setAch({ ...ach, title: e.target.value })} />
                  <div className="form-grid">
                    <input className="input" placeholder="Issuing body / Event" value={ach.issuer} onChange={(e) => setAch({ ...ach, issuer: e.target.value })} />
                    <input className="input" placeholder="Date (e.g. 2026-03)" value={ach.date} onChange={(e) => setAch({ ...ach, date: e.target.value })} />
                  </div>
                  <input className="input" placeholder="Short description / rank / impact" value={ach.description} onChange={(e) => setAch({ ...ach, description: e.target.value })} />
                  <div>
                    <button type="button" className="btn btn-outline btn-sm" onClick={addAchievement}>
                      <Plus size={13} /> Add achievement
                    </button>
                  </div>
                </div>
              </div>

              {/* Leadership & Volunteering */}
              <div className="field">
                <label>Leadership &amp; extracurriculars ({f.leadership.length})</label>
                {f.leadership.map((l, i) => (
                  <div className="proj-item" key={`${l.role}-${i}`}>
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ fontSize: "0.9rem" }}>{l.role} · {l.organization}</strong>
                      {l.duration && <span className="muted" style={{ fontSize: "0.74rem", display: "block" }}>{l.duration}</span>}
                      {l.description && <p className="muted" style={{ fontSize: "0.8rem", marginTop: 2 }}>{l.description}</p>}
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => set({ leadership: f.leadership.filter((_, idx) => idx !== i) })}
                      aria-label={`Remove ${l.role}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
                <div className="entry-adder-box">
                  <div className="form-grid">
                    <input className="input" placeholder="Role (e.g. Technical Lead)" value={lead.role} onChange={(e) => setLead({ ...lead, role: e.target.value })} />
                    <input className="input" placeholder="Club / Community / NGO" value={lead.organization} onChange={(e) => setLead({ ...lead, organization: e.target.value })} />
                  </div>
                  <input className="input" placeholder="Duration (e.g. Aug 2025 – Present)" value={lead.duration} onChange={(e) => setLead({ ...lead, duration: e.target.value })} />
                  <input className="input" placeholder="Impact or initiative led" value={lead.description} onChange={(e) => setLead({ ...lead, description: e.target.value })} />
                  <div>
                    <button type="button" className="btn btn-outline btn-sm" onClick={addLeadership}>
                      <Plus size={13} /> Add leadership role
                    </button>
                  </div>
                </div>
              </div>

              {/* Certifications */}
              <div className="field">
                <label>Certifications ({f.certificates.length})</label>
                {f.certificates.map((c, i) => (
                  <div className="proj-item" key={`${c.title}-${i}`}>
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ fontSize: "0.9rem" }}>{c.title}</strong>
                      <span className="muted" style={{ fontSize: "0.74rem", display: "block" }}>
                        {[c.issuer, c.date].filter(Boolean).join(" · ")}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => set({ certificates: f.certificates.filter((_, idx) => idx !== i) })}
                      aria-label={`Remove ${c.title}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
                <div className="entry-adder-box">
                  <div className="form-grid">
                    <input className="input" placeholder="Certificate title" value={cert.title} onChange={(e) => setCert({ ...cert, title: e.target.value })} />
                    <input className="input" placeholder="Issuer (e.g. Coursera, AWS)" value={cert.issuer} onChange={(e) => setCert({ ...cert, issuer: e.target.value })} />
                  </div>
                  <div className="form-grid">
                    <input className="input" type="date" value={cert.date} onChange={(e) => setCert({ ...cert, date: e.target.value })} />
                    <input className="input" type="url" placeholder="Credential URL (optional)" value={cert.url} onChange={(e) => setCert({ ...cert, url: e.target.value })} />
                  </div>
                  <div>
                    <button type="button" className="btn btn-outline btn-sm" onClick={addCert}>
                      <Plus size={13} /> Add certificate
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="profile-form-footer">
        <button className="btn btn-primary btn-3d" disabled={saving}>
          <span className="btn-3d-sheen" aria-hidden="true" />
          <span className="btn-3d-inner">{saving ? "Saving…" : submitLabel}</span>
        </button>
      </div>
    </form>
  );
}
