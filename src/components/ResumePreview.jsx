import { formatDate } from "../utils/date";

const FONT_STACKS = {
  sans: { body: '"DM Sans", -apple-system, sans-serif', head: '"Plus Jakarta Sans", -apple-system, sans-serif' },
  serif: { body: 'Georgia, "Times New Roman", serif', head: 'Georgia, "Times New Roman", serif' },
  mono: { body: '"DM Sans", -apple-system, sans-serif', head: '"JetBrains Mono", monospace' },
};

const DEFAULT_ORDER = ["summary", "education", "skills", "projects", "experience", "certificates"];

// Three genuinely distinct A4 printable resume templates
export default function ResumePreview({
  data,
  template = "swiss",
  accent = "#1d4ed8",
  fontKey = "sans",
  order = DEFAULT_ORDER,
  summary = "",
}) {
  const font = FONT_STACKS[fontKey] || FONT_STACKS.sans;
  const style = {
    "--res-accent": accent,
    "--res-font": font.body,
    "--res-heading": template === "classic" ? FONT_STACKS.serif.head : font.head,
  };

  const sections = {
    summary: summary?.trim() ? (
      <section key="summary">
        <h3>Profile</h3>
        <p>{summary}</p>
      </section>
    ) : null,

    education: (
      <section key="education">
        <h3>Education</h3>
        <div className="res-entry">
          <div className="res-entry-head">
            <strong>{data.college || "Institution"}</strong>
            <span>{data.year || ""}</span>
          </div>
          <p className="res-sub">
            {data.branch}
            {data.cgpa ? ` · CGPA ${data.cgpa} / 10` : ""}
          </p>
        </div>
      </section>
    ),

    skills: data.skills?.length ? (
      <section key="skills">
        <h3>Technical Skills</h3>
        <p>{data.skills.join(" · ")}</p>
      </section>
    ) : null,

    projects: data.projects?.length ? (
      <section key="projects">
        <h3>Selected Projects</h3>
        {data.projects.map((p) => (
          <div className="res-entry" key={p.title}>
            <div className="res-entry-head">
              <strong>{p.title}</strong>
            </div>
            <p>{p.description}</p>
          </div>
        ))}
      </section>
    ) : null,

    experience: data.completed?.length ? (
      <section key="experience">
        <h3>Experience &amp; Achievements</h3>
        {data.completed.map((c) => (
          <div className="res-entry" key={c.title}>
            <div className="res-entry-head">
              <strong>{c.title}</strong>
              <span>{formatDate(c.date)}</span>
            </div>
            <p className="res-sub">{c.organization}</p>
          </div>
        ))}
      </section>
    ) : null,

    certificates: data.certificates?.length ? (
      <section key="certificates">
        <h3>Certifications</h3>
        {data.certificates.map((c) => (
          <div className="res-entry" key={c.title}>
            <div className="res-entry-head">
              <strong>{c.title}</strong>
              <span>{formatDate(c.date)}</span>
            </div>
            <p className="res-sub">{c.issuer}</p>
          </div>
        ))}
      </section>
    ) : null,
  };

  if (template === "technical") {
    const railKeys = ["education", "skills", "certificates"];
    const bodyKeys = order.filter((k) => !railKeys.includes(k));
    return (
      <article className="resume-sheet tpl-technical" style={style}>
        <aside className="res-rail">
          <h1>{data.full_name}</h1>
          <p className="res-sub" style={{ color: "var(--res-accent)", fontWeight: 600 }}>
            {data.goal_profession}
          </p>
          {data.email && <p className="res-sub" style={{ marginTop: 4 }}>{data.email}</p>}
          {railKeys.map((k) => sections[k])}
        </aside>
        <div className="res-body">
          {bodyKeys.map((k) => sections[k])}
        </div>
      </article>
    );
  }

  return (
    <article className={`resume-sheet tpl-${template}`} style={style}>
      <header className="res-header">
        <div>
          <h1>{data.full_name}</h1>
          <p className="res-sub" style={{ marginTop: 4, color: "var(--res-accent)", fontWeight: 600 }}>
            {data.goal_profession}
          </p>
        </div>
        <div className="res-contact">
          {data.email && <div>{data.email}</div>}
          {data.college && <div>{data.college}</div>}
          {data.year && <div>{data.branch} · {data.year}</div>}
        </div>
      </header>
      {order.map((k) => sections[k])}
    </article>
  );
}
