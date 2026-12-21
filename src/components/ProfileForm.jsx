import { useState } from "react";
import TagInput from "./TagInput";
import { CATEGORIES } from "./CategoryChips";

const YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year"];
const TYPES = CATEGORIES.filter((c) => c !== "All");

export default function ProfileForm({ initial, onSubmit, submitLabel, saving, onChange }) {
  const [f, setF] = useState({ skills: [], projects: [], interests: [], preferred_types: [], ...initial });
  const [proj, setProj] = useState({ title: "", description: "" });
  const [errors, setErrors] = useState({});

  const set = (patch) => {
    const next = { ...f, ...patch };
    setF(next);
    onChange?.(next);
  };
  const input = (name) => ({ id: name, value: f[name] ?? "", onChange: (e) => set({ [name]: e.target.value }) });

  const addProject = () => {
    if (!proj.title.trim()) return;
    set({ projects: [...f.projects, { title: proj.title.trim(), description: proj.description.trim() }] });
    setProj({ title: "", description: "" });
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
    if (!Object.keys(er).length) onSubmit({ ...f, cgpa: g });
  };

  return (
    <form onSubmit={submit} noValidate>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="full_name">Full name</label>
          <input {...input("full_name")} />
          {errors.full_name && <span className="field-error">{errors.full_name}</span>}
        </div>
        <div className="field">
          <label htmlFor="college">College / University</label>
          <input {...input("college")} />
          {errors.college && <span className="field-error">{errors.college}</span>}
        </div>
        <div className="field">
          <label htmlFor="branch">Branch / Major</label>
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
        <div className="field">
          <label htmlFor="goal_profession">Goal profession</label>
          <input placeholder="e.g. Full-stack Developer" {...input("goal_profession")} />
        </div>
      </div>

      <TagInput label="Skills" values={f.skills} onChange={(skills) => set({ skills })} placeholder="Type a skill and press Enter" />
      <TagInput label="Interests" values={f.interests} onChange={(interests) => set({ interests })} placeholder="e.g. AI, Web development" />

      <div className="field">
        <label>Projects</label>
        {f.projects.map((p) => (
          <div className="proj-item" key={p.title}>
            <div>
              <strong style={{ fontSize: "0.9rem" }}>{p.title}</strong>
              <p className="muted" style={{ fontSize: "0.8rem" }}>{p.description}</p>
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => set({ projects: f.projects.filter((x) => x !== p) })}
            >
              Remove
            </button>
          </div>
        ))}
        <input className="input" placeholder="Project title" aria-label="Project title" value={proj.title} onChange={(e) => setProj({ ...proj, title: e.target.value })} />
        <input className="input" placeholder="Short description" aria-label="Project description" value={proj.description} onChange={(e) => setProj({ ...proj, description: e.target.value })} />
        <div style={{ marginTop: 6 }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={addProject}>Add project</button>
        </div>
      </div>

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

      <button className="btn btn-primary" disabled={saving}>{saving ? "Saving…" : submitLabel}</button>
    </form>
  );
}
