import { formatDate } from "../utils/date";

const FONT_STACKS = {
  sans: { body: '"DM Sans", -apple-system, sans-serif', head: '"Plus Jakarta Sans", -apple-system, sans-serif' },
  serif: { body: 'Georgia, "Times New Roman", serif', head: 'Georgia, "Times New Roman", serif' },
  mono: { body: '"DM Sans", -apple-system, sans-serif', head: '"JetBrains Mono", monospace' },
  editorial: { body: '"DM Sans", -apple-system, sans-serif', head: 'Georgia, "Times New Roman", serif' },
};

const PAPER_BG = {
  white: "#ffffff",
  ivory: "#fcfaf5",
  mist: "#f7f9fc",
};

const DEFAULT_ORDER = [
  "summary",
  "education",
  "skills",
  "experience",
  "projects",
  "achievements",
  "certificates",
  "leadership",
  "languages",
];

function cleanHost(url = "") {
  try {
    return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  } catch {
    return url;
  }
}

export default function ResumePreview({
  data,
  template = "swiss",
  accent = "#1d4ed8",
  fontKey = "sans",
  paper = "white",
  density = "standard",
  skillsStyle = "inline",
  showLinks = true,
  showPhoto = false,
  photo = "",
  photoShape = "circle",
  order = DEFAULT_ORDER,
  summary = "",
}) {
  const font = FONT_STACKS[fontKey] || FONT_STACKS.sans;
  const scaleMap = { compact: "11.8px", standard: "12.8px", spacious: "13.8px" };
  const padMap = { compact: "34px 38px", standard: "46px 50px", spacious: "56px 58px" };

  const style = {
    "--res-accent": accent,
    "--res-font": font.body,
    "--res-heading": template === "classic" || template === "academic" ? FONT_STACKS.serif.head : font.head,
    "--res-paper": PAPER_BG[paper] || PAPER_BG.white,
    "--res-size": scaleMap[density] || scaleMap.standard,
    "--res-pad": padMap[density] || padMap.standard,
  };

  const photoNode =
    showPhoto && photo ? (
      <div className={`res-photo shape-${photoShape}`}>
        <img src={photo} alt={data.full_name || "Profile photo"} />
      </div>
    ) : null;

  const contactItems = [
    data.email,
    data.phone,
    data.location,
    showLinks && data.github ? cleanHost(data.github) : "",
    showLinks && data.linkedin ? cleanHost(data.linkedin) : "",
    showLinks && data.portfolio ? cleanHost(data.portfolio) : "",
  ].filter(Boolean);

  const renderSkillsContent = () => {
    const core = data.skills || [];
    const tools = data.tools || [];
    const soft = data.soft_skills || [];

    if (skillsStyle === "tags") {
      return (
        <div className="res-skill-tags">
          {[...core, ...tools].map((s) => (
            <span className="res-skill-pill" key={s}>{s}</span>
          ))}
        </div>
      );
    }

    if (skillsStyle === "categorized") {
      return (
        <div className="res-skill-cats">
          {core.length > 0 && <p><strong>Core:</strong> {core.join(", ")}</p>}
          {tools.length > 0 && <p><strong>Tools &amp; Platforms:</strong> {tools.join(", ")}</p>}
          {soft.length > 0 && <p><strong>Strengths:</strong> {soft.join(", ")}</p>}
        </div>
      );
    }

    return <p>{[...core, ...tools].join(" · ")}</p>;
  };

  // Merge explicit experience array with legacy completed opportunities when empty
  const expEntries = data.experience?.length
    ? data.experience
    : (data.completed || []).map((c) => ({
        role: c.title,
        organization: c.organization,
        duration: formatDate(c.date),
        description: "",
      }));

  const sections = {
    summary: (summary?.trim() || data.bio?.trim()) ? (
      <section key="summary">
        <h3>Profile Summary</h3>
        <p>{summary?.trim() || data.bio}</p>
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

    skills: (data.skills?.length || data.tools?.length) ? (
      <section key="skills">
        <h3>Technical Skills</h3>
        {renderSkillsContent()}
      </section>
    ) : null,

    experience: expEntries.length ? (
      <section key="experience">
        <h3>Experience</h3>
        {expEntries.map((e, i) => (
          <div className="res-entry" key={`${e.role}-${i}`}>
            <div className="res-entry-head">
              <strong>{e.role}</strong>
              <span>{e.duration}</span>
            </div>
            <p className="res-sub">{e.organization}</p>
            {e.description && <p style={{ marginTop: 2 }}>{e.description}</p>}
          </div>
        ))}
      </section>
    ) : null,

    projects: data.projects?.length ? (
      <section key="projects">
        <h3>Selected Projects</h3>
        {data.projects.map((p, i) => (
          <div className="res-entry" key={`${p.title}-${i}`}>
            <div className="res-entry-head">
              <strong>
                {p.title}
                {p.stack ? <em className="res-stack"> — {p.stack}</em> : null}
              </strong>
              {showLinks && p.link ? <span>{cleanHost(p.link)}</span> : null}
            </div>
            <p>{p.description}</p>
          </div>
        ))}
      </section>
    ) : null,

    achievements: data.achievements?.length ? (
      <section key="achievements">
        <h3>Achievements &amp; Awards</h3>
        {data.achievements.map((a, i) => (
          <div className="res-entry" key={`${a.title}-${i}`}>
            <div className="res-entry-head">
              <strong>{a.title}</strong>
              <span>{a.date}</span>
            </div>
            {a.issuer && <p className="res-sub">{a.issuer}</p>}
            {a.description && <p style={{ marginTop: 2 }}>{a.description}</p>}
          </div>
        ))}
      </section>
    ) : null,

    certificates: data.certificates?.length ? (
      <section key="certificates">
        <h3>Certifications</h3>
        {data.certificates.map((c, i) => (
          <div className="res-entry" key={`${c.title}-${i}`}>
            <div className="res-entry-head">
              <strong>{c.title}</strong>
              <span>{formatDate(c.date)}</span>
            </div>
            <p className="res-sub">{c.issuer}</p>
          </div>
        ))}
      </section>
    ) : null,

    leadership: data.leadership?.length ? (
      <section key="leadership">
        <h3>Leadership &amp; Volunteering</h3>
        {data.leadership.map((l, i) => (
          <div className="res-entry" key={`${l.role}-${i}`}>
            <div className="res-entry-head">
              <strong>{l.role}</strong>
              <span>{l.duration}</span>
            </div>
            <p className="res-sub">{l.organization}</p>
            {l.description && <p style={{ marginTop: 2 }}>{l.description}</p>}
          </div>
        ))}
      </section>
    ) : null,

    languages: data.languages?.length ? (
      <section key="languages">
        <h3>Languages</h3>
        <p>{data.languages.join(" · ")}</p>
      </section>
    ) : null,
  };

  // Sidebar layouts (Technical & Slate dark sidebar)
  if (template === "technical" || template === "slate") {
    const railKeys = ["education", "skills", "certificates", "languages"].filter((k) => order.includes(k));
    const bodyKeys = order.filter((k) => !railKeys.includes(k));
    return (
      <article className={`resume-sheet tpl-${template}`} style={style}>
        <aside className="res-rail">
          {photoNode && <div style={{ marginBottom: 14 }}>{photoNode}</div>}
          <h1>{data.full_name}</h1>
          <p className="res-role">{data.goal_profession || data.headline}</p>
          <div className="res-rail-contact">
            {contactItems.map((item) => <div key={item}>{item}</div>)}
          </div>
          {railKeys.map((k) => sections[k])}
        </aside>
        <div className="res-body">
          {bodyKeys.map((k) => sections[k])}
        </div>
      </article>
    );
  }

  // Executive dark header band / Nordic light band
  if (template === "executive" || template === "nordic") {
    return (
      <article className={`resume-sheet tpl-${template}`} style={style}>
        {template === "nordic" && <div className="res-band-bar" aria-hidden="true" />}
        <header className="res-header">
          <div className="res-head-left">
            {photoNode}
            <div>
              <h1>{data.full_name}</h1>
              <p className="res-role">{data.headline || data.goal_profession}</p>
            </div>
          </div>
          <div className="res-contact">
            {contactItems.slice(0, 4).map((item) => <div key={item}>{item}</div>)}
          </div>
        </header>
        <div className="res-inner">
          {order.map((k) => sections[k])}
        </div>
      </article>
    );
  }

  // Two-column compact / creative asymmetric
  if (template === "compact" || template === "creative") {
    const sideKeys = ["education", "skills", "certificates", "languages"].filter((k) => order.includes(k));
    const mainKeys = order.filter((k) => !sideKeys.includes(k));
    return (
      <article className={`resume-sheet tpl-${template}`} style={style}>
        <header className="res-header">
          <div className="res-head-left">
            {photoNode}
            <div>
              <h1>{data.full_name}</h1>
              <p className="res-role">{data.goal_profession}</p>
            </div>
          </div>
          <div className="res-contact">
            {contactItems.slice(0, 4).map((item) => <div key={item}>{item}</div>)}
          </div>
        </header>
        <div className="res-compact-grid">
          <div>{mainKeys.map((k) => sections[k])}</div>
          <div>{sideKeys.map((k) => sections[k])}</div>
        </div>
      </article>
    );
  }

  // Centered minimal / classic / academic
  if (template === "minimal" || template === "classic" || template === "academic") {
    return (
      <article className={`resume-sheet tpl-${template}`} style={style}>
        <header className="res-header">
          {photoNode && <div style={{ display: "flex", justifyContent: "center", marginBottom: 10 }}>{photoNode}</div>}
          <h1>{data.full_name}</h1>
          {data.goal_profession && <p className="res-role">{data.goal_profession}</p>}
          <div className="res-contact-inline">
            {contactItems.map((item, i) => (
              <span key={item}>{i > 0 ? " · " : ""}{item}</span>
            ))}
          </div>
        </header>
        {order.map((k) => sections[k])}
      </article>
    );
  }

  // Timeline axis
  if (template === "timeline") {
    return (
      <article className="resume-sheet tpl-timeline" style={style}>
        <header className="res-header">
          <div className="res-head-left">
            {photoNode}
            <div>
              <h1>{data.full_name}</h1>
              <p className="res-role">{data.goal_profession}</p>
            </div>
          </div>
          <div className="res-contact">
            {contactItems.slice(0, 4).map((item) => <div key={item}>{item}</div>)}
          </div>
        </header>
        <div className="res-timeline-body">
          {order.map((k) => sections[k])}
        </div>
      </article>
    );
  }

  // Swiss & Editorial left-rule default
  return (
    <article className={`resume-sheet tpl-${template}`} style={style}>
      <header className="res-header">
        <div className="res-head-left">
          {photoNode}
          <div>
            <h1>{data.full_name}</h1>
            <p className="res-role">{data.headline || data.goal_profession}</p>
          </div>
        </div>
        <div className="res-contact">
          {contactItems.slice(0, 4).map((item) => <div key={item}>{item}</div>)}
        </div>
      </header>
      {order.map((k) => sections[k])}
    </article>
  );
}
