import { formatDate } from "../utils/date";

// Clean one-page resume template. The .resume-sheet is what gets printed.
export default function ResumePreview({ data }) {
  return (
    <article className="resume-sheet">
      <h1>{data.full_name}</h1>
      <p className="muted">{data.goal_profession}{data.email ? ` · ${data.email}` : ""}</p>
      <h3>Education</h3>
      <p>{data.college}</p><p className="muted">{data.branch} · {data.year} · CGPA {data.cgpa}</p>
      <h3>Skills</h3><p>{data.skills.join(" · ")}</p>
      {data.projects.length > 0 && <><h3>Projects</h3>{data.projects.map((p) => <div key={p.title}><strong>{p.title}</strong><p>{p.description}</p></div>)}</>}
      {data.completed.length > 0 && <><h3>Experience and achievements</h3>{data.completed.map((c) => <p key={c.title}><strong>{c.title}</strong>, {c.organization} <span className="muted">({formatDate(c.date)})</span></p>)}</>}
      {data.certificates.length > 0 && <><h3>Certifications</h3>{data.certificates.map((c) => <p key={c.title}>{c.title}, {c.issuer} <span className="muted">({formatDate(c.date)})</span></p>)}</>}
    </article>
  );
}
