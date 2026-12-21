import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { formatDate } from "../utils/date";
import { getFontFamily } from "../utils/resumeFonts";

export const PAPER_SIZES = {
  a4: { id: "a4", label: "A4", sub: "210 × 297 mm", w: 794, h: 1123, cssW: "210mm", cssH: "297mm" },
  letter: { id: "letter", label: "Letter", sub: "8.5 × 11 in", w: 816, h: 1056, cssW: "215.9mm", cssH: "279.4mm" },
  legal: { id: "legal", label: "Legal", sub: "8.5 × 14 in", w: 816, h: 1344, cssW: "215.9mm", cssH: "355.6mm" },
};

export const MARGIN_PRESETS = {
  narrow: { id: "narrow", label: "Narrow", x: 30, y: 28 },
  normal: { id: "normal", label: "Normal", x: 48, y: 44 },
  wide: { id: "wide", label: "Wide", x: 66, y: 56 },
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

const SIDEBAR_TEMPLATES = new Set(["technical", "slate"]);
const COMPACT_TEMPLATES = new Set(["compact", "creative"]);

function cleanHost(url = "") {
  try {
    return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  } catch {
    return url;
  }
}

function formatHeadingText(label, headingCase) {
  if (headingCase === "title") return label;
  if (headingCase === "normal") return label.charAt(0).toUpperCase() + label.slice(1).toLowerCase();
  return label.toUpperCase();
}

export default function ResumePreview({
  data,
  template = "swiss",
  accent = "#1d4ed8",
  fontFamilyName = "DM Sans",
  headingFontName = "Plus Jakarta Sans",
  fontSize = 12.5,
  lineHeight = 1.48,
  letterSpacing = 0,
  margins = "normal",
  paperSize = "a4",
  headingStyle = "line",
  headingCase = "upper",
  paper = "white",
  skillsStyle = "categorized",
  showLinks = true,
  showPhoto = false,
  photo = "",
  photoShape = "circle",
  order = DEFAULT_ORDER,
  summary = "",
  customSections = [],
  manualBreaks = [],
  onSummaryChange,
  onCustomSectionChange,
  onRemoveManualBreak,
  onStatsChange,
}) {
  const size = PAPER_SIZES[paperSize] || PAPER_SIZES.a4;
  const pad = MARGIN_PRESETS[margins] || MARGIN_PRESETS.normal;
  const bodyFont = getFontFamily(fontFamilyName);
  const headFont =
    template === "classic" || template === "academic"
      ? headingFontName === "Plus Jakarta Sans"
        ? 'Georgia, "Times New Roman", serif'
        : getFontFamily(headingFontName)
      : getFontFamily(headingFontName);

  const isSidebar = SIDEBAR_TEMPLATES.has(template);
  const isCompact = COMPACT_TEMPLATES.has(template);
  const isBand = template === "executive" || template === "nordic";

  const sheetVars = useMemo(
    () => ({
      "--res-accent": accent,
      "--res-font": bodyFont,
      "--res-heading": headFont,
      "--res-paper": PAPER_BG[paper] || PAPER_BG.white,
      "--res-size": `${fontSize}px`,
      "--res-lh": String(lineHeight),
      "--res-ls": `${letterSpacing}em`,
      "--res-pad-x": `${pad.x}px`,
      "--res-pad-y": `${pad.y}px`,
      "--res-pad": isSidebar || isBand ? "0px" : `${pad.y}px ${pad.x}px`,
      "--res-page-w": `${size.w}px`,
      "--res-page-h": `${size.h}px`,
      "--res-print-w": size.cssW,
      "--res-print-h": size.cssH,
    }),
    [accent, bodyFont, headFont, paper, fontSize, lineHeight, letterSpacing, pad.x, pad.y, isSidebar, isBand, size]
  );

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
        <div className="res-skill-tags res-editable" contentEditable suppressContentEditableWarning>
          {[...core, ...tools].map((s) => (
            <span className="res-skill-pill" key={s}>
              {s}
            </span>
          ))}
        </div>
      );
    }
    if (skillsStyle === "categorized") {
      return (
        <div className="res-skill-cats res-editable" contentEditable suppressContentEditableWarning>
          {core.length > 0 && (
            <p>
              <strong>Core:</strong> {core.join(", ")}
            </p>
          )}
          {tools.length > 0 && (
            <p>
              <strong>Tools &amp; Platforms:</strong> {tools.join(", ")}
            </p>
          )}
          {soft.length > 0 && (
            <p>
              <strong>Strengths:</strong> {soft.join(", ")}
            </p>
          )}
        </div>
      );
    }
    return (
      <p className="res-editable" contentEditable suppressContentEditableWarning>
        {[...core, ...tools].join(" · ")}
      </p>
    );
  };

  const expEntries = data.experience?.length
    ? data.experience
    : (data.completed || []).map((c) => ({
        role: c.title,
        organization: c.organization,
        duration: formatDate(c.date),
        description: "",
      }));

  const makeHeading = (id, label) => (
    <h3
      className={`res-h3 res-h3-${headingStyle} res-editable`}
      style={{ textTransform: headingCase === "upper" ? "uppercase" : "none" }}
      data-heading-id={id}
      contentEditable
      suppressContentEditableWarning
    >
      {formatHeadingText(label, headingCase)}
    </h3>
  );

  // Full atomic section renderer used by Sidebar rail
  const renderFullSidebarSection = (key) => {
    if (key === "education") {
      return (
        <section key="education" className="res-rail-sec">
          {makeHeading("edu-r", "Education")}
          <div className="res-entry res-editable" contentEditable suppressContentEditableWarning>
            <strong>{data.college || "Institution"}</strong>
            <p className="res-sub">
              {data.branch}
              {data.cgpa ? ` · CGPA ${data.cgpa}` : ""}
            </p>
            {data.year && <p className="res-sub">{data.year}</p>}
          </div>
        </section>
      );
    }
    if (key === "skills" && (data.skills?.length || data.tools?.length)) {
      return (
        <section key="skills" className="res-rail-sec">
          {makeHeading("sk-r", "Skills")}
          {renderSkillsContent()}
        </section>
      );
    }
    if (key === "certificates" && data.certificates?.length) {
      return (
        <section key="certificates" className="res-rail-sec">
          {makeHeading("cert-r", "Certifications")}
          {data.certificates.map((c, i) => (
            <div className="res-entry res-editable" contentEditable suppressContentEditableWarning key={`${c.title}-${i}`}>
              <strong>{c.title}</strong>
              <p className="res-sub">
                {c.issuer}
                {c.date ? ` · ${formatDate(c.date)}` : ""}
              </p>
            </div>
          ))}
        </section>
      );
    }
    if (key === "languages" && data.languages?.length) {
      return (
        <section key="languages" className="res-rail-sec">
          {makeHeading("lang-r", "Languages")}
          <p className="res-editable" contentEditable suppressContentEditableWarning>{data.languages.join(" · ")}</p>
        </section>
      );
    }
    return null;
  };

  const railKeys = useMemo(
    () =>
      isSidebar
        ? ["education", "skills", "certificates", "languages"].filter((k) => order.includes(k))
        : [],
    [isSidebar, order]
  );

  // Build flat list of atomic measurable blocks so individual entries flow cleanly across pages!
  const allBlocks = useMemo(() => {
    const blocks = [];
    const activeKeys = order.filter((k) => !railKeys.includes(k));
    const pushManualBreak = (afterKey) => {
      if (manualBreaks.includes(afterKey)) {
        blocks.push({
          id: `break-after-${afterKey}`,
          type: "break",
          secKey: afterKey,
          label: afterKey,
        });
      }
    };

    activeKeys.forEach((key) => {
      if (key === "summary" && (summary?.trim() || data.bio?.trim())) {
        blocks.push({
          id: "summary-head",
          type: "heading",
          secKey: "summary",
          node: makeHeading("summary", "Profile Summary"),
        });
        blocks.push({
          id: "summary-body",
          type: "para",
          secKey: "summary",
          node: (
            <div
              className="res-editable"
              contentEditable
              suppressContentEditableWarning
              data-placeholder="Write your career summary…"
              onBlur={(e) => onSummaryChange?.(e.currentTarget.innerText)}
            >
              {summary?.trim() || data.bio}
            </div>
          ),
        });
        pushManualBreak(key);
      }

      if (key === "education") {
        blocks.push({
          id: "education-head",
          type: "heading",
          secKey: "education",
          node: makeHeading("education", "Education"),
        });
        blocks.push({
          id: "education-0",
          type: "entry",
          secKey: "education",
          node: (
            <div className="res-entry res-editable" contentEditable suppressContentEditableWarning>
              <div className="res-entry-head">
                <strong>{data.college || "Institution"}</strong>
                <span>{data.year || ""}</span>
              </div>
              <p className="res-sub">
                {data.branch}
                {data.cgpa ? ` · CGPA ${data.cgpa} / 10` : ""}
              </p>
            </div>
          ),
        });
        pushManualBreak(key);
      }

      if (key === "skills" && (data.skills?.length || data.tools?.length)) {
        blocks.push({
          id: "skills-head",
          type: "heading",
          secKey: "skills",
          node: makeHeading("skills", "Technical Skills"),
        });
        blocks.push({
          id: "skills-body",
          type: "para",
          secKey: "skills",
          node: renderSkillsContent(),
        });
        pushManualBreak(key);
      }

      if (key === "experience" && expEntries.length) {
        blocks.push({
          id: "experience-head",
          type: "heading",
          secKey: "experience",
          node: makeHeading("experience", "Experience"),
        });
        expEntries.forEach((e, i) => {
          blocks.push({
            id: `experience-${i}`,
            type: "entry",
            secKey: "experience",
            node: (
              <div className="res-entry res-editable" contentEditable suppressContentEditableWarning>
                <div className="res-entry-head">
                  <strong>{e.role}</strong>
                  <span>{e.duration}</span>
                </div>
                <p className="res-sub">{e.organization}</p>
                {e.description && <p style={{ marginTop: 2 }}>{e.description}</p>}
              </div>
            ),
          });
        });
        pushManualBreak(key);
      }

      if (key === "projects" && data.projects?.length) {
        blocks.push({
          id: "projects-head",
          type: "heading",
          secKey: "projects",
          node: makeHeading("projects", "Selected Projects"),
        });
        data.projects.forEach((p, i) => {
          blocks.push({
            id: `projects-${i}`,
            type: "entry",
            secKey: "projects",
            node: (
              <div className="res-entry res-editable" contentEditable suppressContentEditableWarning>
                <div className="res-entry-head">
                  <strong>
                    {p.title}
                    {p.stack ? <em className="res-stack"> — {p.stack}</em> : null}
                  </strong>
                  {showLinks && p.link ? <span>{cleanHost(p.link)}</span> : null}
                </div>
                <p>{p.description}</p>
              </div>
            ),
          });
        });
        pushManualBreak(key);
      }

      if (key === "achievements" && data.achievements?.length) {
        blocks.push({
          id: "achievements-head",
          type: "heading",
          secKey: "achievements",
          node: makeHeading("achievements", "Achievements & Awards"),
        });
        data.achievements.forEach((a, i) => {
          blocks.push({
            id: `achievements-${i}`,
            type: "entry",
            secKey: "achievements",
            node: (
              <div className="res-entry res-editable" contentEditable suppressContentEditableWarning>
                <div className="res-entry-head">
                  <strong>{a.title}</strong>
                  <span>{a.date}</span>
                </div>
                {a.issuer && <p className="res-sub">{a.issuer}</p>}
                {a.description && <p style={{ marginTop: 2 }}>{a.description}</p>}
              </div>
            ),
          });
        });
        pushManualBreak(key);
      }

      if (key === "certificates" && data.certificates?.length) {
        blocks.push({
          id: "certificates-head",
          type: "heading",
          secKey: "certificates",
          node: makeHeading("certificates", "Certifications"),
        });
        data.certificates.forEach((c, i) => {
          blocks.push({
            id: `certificates-${i}`,
            type: "entry",
            secKey: "certificates",
            node: (
              <div className="res-entry res-editable" contentEditable suppressContentEditableWarning>
                <div className="res-entry-head">
                  <strong>{c.title}</strong>
                  <span>{formatDate(c.date)}</span>
                </div>
                <p className="res-sub">{c.issuer}</p>
              </div>
            ),
          });
        });
        pushManualBreak(key);
      }

      if (key === "leadership" && data.leadership?.length) {
        blocks.push({
          id: "leadership-head",
          type: "heading",
          secKey: "leadership",
          node: makeHeading("leadership", "Leadership & Volunteering"),
        });
        data.leadership.forEach((l, i) => {
          blocks.push({
            id: `leadership-${i}`,
            type: "entry",
            secKey: "leadership",
            node: (
              <div className="res-entry res-editable" contentEditable suppressContentEditableWarning>
                <div className="res-entry-head">
                  <strong>{l.role}</strong>
                  <span>{l.duration}</span>
                </div>
                <p className="res-sub">{l.organization}</p>
                {l.description && <p style={{ marginTop: 2 }}>{l.description}</p>}
              </div>
            ),
          });
        });
        pushManualBreak(key);
      }

      if (key === "languages" && data.languages?.length) {
        blocks.push({
          id: "languages-head",
          type: "heading",
          secKey: "languages",
          node: makeHeading("languages", "Languages"),
        });
        blocks.push({
          id: "languages-body",
          type: "para",
          secKey: "languages",
          node: (
            <p className="res-editable" contentEditable suppressContentEditableWarning>
              {data.languages.join(" · ")}
            </p>
          ),
        });
        pushManualBreak(key);
      }
    });

    // User-added custom MS Word sections (each editable inline!)
    (customSections || []).forEach((cs) => {
      blocks.push({
        id: `custom-${cs.id}-head`,
        type: "heading",
        secKey: `custom-${cs.id}`,
        node: makeHeading(`custom-${cs.id}`, cs.title || "Custom Section"),
      });
      // Split paragraphs on blank lines so long custom sections paginate cleanly across pages!
      const paras = (cs.body || "Click here to type your content…").split(/\n\n+/);
      paras.forEach((txt, pi) => {
        blocks.push({
          id: `custom-${cs.id}-p-${pi}`,
          type: "para",
          secKey: `custom-${cs.id}`,
          node: (
            <div
              className="res-editable res-custom-para"
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) => {
                if (!onCustomSectionChange) return;
                const copy = [...paras];
                copy[pi] = e.currentTarget.innerText;
                onCustomSectionChange(cs.id, { body: copy.join("\n\n") });
              }}
            >
              {txt}
            </div>
          ),
        });
      });
      pushManualBreak(`custom-${cs.id}`);
    });

    return blocks;
  }, [
    order,
    railKeys,
    data,
    summary,
    skillsStyle,
    showLinks,
    headingStyle,
    headingCase,
    customSections,
    manualBreaks,
  ]); // eslint-disable-line react-hooks/exhaustive-deps

  // Track font load ticks so heights re-measure immediately once Google Fonts finish loading
  const [fontTick, setFontTick] = useState(0);
  useEffect(() => {
    let alive = true;
    const t = setTimeout(() => {
      if (alive) setFontTick((n) => n + 1);
    }, 350);
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (alive) setFontTick((n) => n + 1);
      });
    }
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [fontFamilyName, headingFontName]);

  const measureRef = useRef(null);
  const [pages, setPages] = useState(() => [{ items: allBlocks, breakKey: null }]);

  const renderHeaderBlock = () => {
    if (template === "minimal" || template === "classic" || template === "academic") {
      return (
        <header className="res-header">
          {photoNode && (
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 10 }}>
              {photoNode}
            </div>
          )}
          <h1 className="res-editable" contentEditable suppressContentEditableWarning>
            {data.full_name}
          </h1>
          {(data.headline || data.goal_profession) && (
            <p className="res-role res-editable" contentEditable suppressContentEditableWarning>
              {data.headline || data.goal_profession}
            </p>
          )}
          <div className="res-contact-inline res-editable" contentEditable suppressContentEditableWarning>
            {contactItems.map((item, i) => (
              <span key={`${item}-${i}`}>
                {i > 0 ? " · " : ""}
                {item}
              </span>
            ))}
          </div>
        </header>
      );
    }

    return (
      <header className="res-header">
        <div className="res-head-left">
          {photoNode}
          <div>
            <h1 className="res-editable" contentEditable suppressContentEditableWarning>
              {data.full_name}
            </h1>
            <p className="res-role res-editable" contentEditable suppressContentEditableWarning>
              {data.headline || data.goal_profession}
            </p>
          </div>
        </div>
        <div className="res-contact res-editable" contentEditable suppressContentEditableWarning>
          {contactItems.slice(0, 4).map((item, i) => (
            <div key={`${item}-${i}`}>{item}</div>
          ))}
        </div>
      </header>
    );
  };

  useLayoutEffect(() => {
    const el = measureRef.current;
    if (!el) {
      setPages([allBlocks]);
      return;
    }

    const headerEl = el.querySelector("[data-measure-header]");
    const headerH = headerEl ? headerEl.getBoundingClientRect().height : 100;
    const footerReserve = 48;

    // Exact usable body heights per page for the chosen paper size + margins
    const firstBudget = Math.max(
      180,
      size.h -
        (isSidebar
          ? pad.y * 2 + 24
          : isBand
            ? headerH + pad.y + 18
            : pad.y * 2 + headerH + 14) -
        footerReserve
    );
    const nextBudget = Math.max(
      240,
      size.h - pad.y * 2 - 44 - footerReserve
    );

    const hMap = new Map();
    el.querySelectorAll("[data-bid]").forEach((node) => {
      const id = node.getAttribute("data-bid");
      const st = window.getComputedStyle(node);
      const rectH = node.getBoundingClientRect().height;
      hMap.set(
        id,
        rectH + parseFloat(st.marginTop || "0") + parseFloat(st.marginBottom || "0")
      );
    });

    if (isCompact) {
      const sideSet = new Set(["education", "skills", "certificates", "languages"]);
      const mainBlocks = allBlocks.filter((b) => !sideSet.has(b.secKey));
      const sideBlocks = allBlocks.filter((b) => sideSet.has(b.secKey));
      const buckets = [{ main: [], side: [] }];

      let usedMain = 0;
      let maxB = firstBudget;
      for (let i = 0; i < mainBlocks.length; i++) {
        const b = mainBlocks[i];
        const curr = buckets[buckets.length - 1];
        if (b.type === "break") {
          if (curr.main.length > 0) {
            buckets.push({ main: [], side: [] });
            usedMain = 0;
            maxB = nextBudget;
          }
          continue;
        }
        const h = hMap.get(b.id) || 28;
        const nextH =
          b.type === "heading" && mainBlocks[i + 1] && mainBlocks[i + 1].type !== "break"
            ? hMap.get(mainBlocks[i + 1].id) || 34
            : 0;
        if (usedMain + h + nextH > maxB && curr.main.length > 0) {
          buckets.push({ main: [b], side: [] });
          usedMain = h;
          maxB = nextBudget;
        } else {
          curr.main.push(b);
          usedMain += h;
        }
      }

      let sideIdx = 0;
      let usedSide = 0;
      for (let i = 0; i < sideBlocks.length; i++) {
        const b = sideBlocks[i];
        if (b.type === "break") {
          sideIdx += 1;
          if (!buckets[sideIdx]) buckets[sideIdx] = { main: [], side: [] };
          usedSide = 0;
          continue;
        }
        const h = hMap.get(b.id) || 26;
        const lim = sideIdx === 0 ? firstBudget : nextBudget;
        if (!buckets[sideIdx]) buckets[sideIdx] = { main: [], side: [] };
        if (usedSide + h > lim && buckets[sideIdx].side.length > 0) {
          sideIdx += 1;
          if (!buckets[sideIdx]) buckets[sideIdx] = { main: [], side: [] };
          usedSide = h;
        } else {
          usedSide += h;
        }
        buckets[sideIdx].side.push(b);
      }

      setPages(buckets.length ? buckets : [{ main: [], side: [] }]);
      return;
    }

    // Standard entry-level multi-page packing with keep-with-next heading protection
    const packed = [];
    const breakKeys = [null];
    let current = [];
    let used = 0;
    let budget = firstBudget;

    for (let i = 0; i < allBlocks.length; i++) {
      const b = allBlocks[i];
      if (b.type === "break") {
        // Explicit user-inserted page break always starts a fresh sheet!
        packed.push(current);
        current = [];
        used = 0;
        budget = nextBudget;
        breakKeys.push(b.secKey);
        continue;
      }

      const h = hMap.get(b.id) || 30;
      const keepNext =
        b.type === "heading" && allBlocks[i + 1] && allBlocks[i + 1].type !== "break"
          ? hMap.get(allBlocks[i + 1].id) || 38
          : 0;

      if (used + h + keepNext > budget && current.length > 0) {
        packed.push(current);
        current = [b];
        used = h;
        budget = nextBudget;
        breakKeys.push(null);
      } else {
        current.push(b);
        used += h;
      }
    }

    if (current.length > 0 || packed.length === 0) {
      packed.push(current);
    }

    setPages(packed.map((items, idx) => ({ items, breakKey: breakKeys[idx] || null })));
  }, [
    allBlocks,
    template,
    isSidebar,
    isCompact,
    isBand,
    size.w,
    size.h,
    pad.x,
    pad.y,
    fontSize,
    lineHeight,
    letterSpacing,
    fontTick,
  ]);

  // Compute live word & character statistics for MS Word bottom status bar
  useEffect(() => {
    if (!onStatsChange) return;
    const parts = [
      data.full_name,
      data.headline || data.goal_profession,
      summary || data.bio,
      data.college,
      data.branch,
      ...(data.skills || []),
      ...(data.tools || []),
      ...(data.languages || []),
      ...expEntries.map((e) => `${e.role} ${e.organization} ${e.duration} ${e.description}`),
      ...(data.projects || []).map((p) => `${p.title} ${p.stack || ""} ${p.description}`),
      ...(data.achievements || []).map((a) => `${a.title} ${a.issuer || ""} ${a.description || ""}`),
      ...(data.certificates || []).map((c) => `${c.title} ${c.issuer || ""}`),
      ...(data.leadership || []).map((l) => `${l.role} ${l.organization || ""} ${l.description || ""}`),
      ...(customSections || []).map((cs) => `${cs.title} ${cs.body}`),
    ]
      .filter(Boolean)
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();

    const words = parts ? parts.split(" ").length : 0;
    onStatsChange({ pages: pages.length, words, chars: parts.length });
  }, [pages.length, data, summary, customSections]); // eslint-disable-line react-hooks/exhaustive-deps

  const totalPages = pages.length;

  const renderContHeader = (pageNum) => (
    <div className="res-cont-header">
      <span>
        <strong>{data.full_name}</strong>
        {data.goal_profession ? ` · ${data.goal_profession}` : ""}
      </span>
      <span className="res-cont-page">
        {size.label} · Page {pageNum} of {totalPages}
      </span>
    </div>
  );

  const renderMeasureBlocks = () =>
    allBlocks
      .filter((b) => b.type !== "break")
      .map((b) => (
        <div key={b.id} data-bid={b.id} className={`res-block res-block-${b.type}`}>
          {b.node}
        </div>
      ));

  return (
    <div className="resume-pages-stack">
      {/* Off-screen measurement container using EXACT paper width, margins, fonts & line-height */}
      <div
        ref={measureRef}
        className={`resume-sheet resume-measure tpl-${template}`}
        style={{
          ...sheetVars,
          position: "fixed",
          left: "-14000px",
          top: 0,
          width: `${size.w}px`,
          height: "auto",
          minHeight: 0,
          maxHeight: "none",
          visibility: "hidden",
          pointerEvents: "none",
          zIndex: -1,
        }}
        aria-hidden="true"
      >
        <div data-measure-header="true">{!isSidebar && renderHeaderBlock()}</div>
        <div
          className={
            isSidebar
              ? "res-body"
              : isCompact
                ? "res-compact-grid-measure"
                : isBand
                  ? "res-inner"
                  : template === "timeline"
                    ? "res-timeline-body"
                    : ""
          }
          style={
            isSidebar
              ? { width: `${size.w - 232}px`, padding: `${pad.y}px ${Math.max(24, pad.x - 10)}px` }
              : isCompact
                ? { width: `${(size.w - pad.x * 2 - 26) * 0.59}px` }
                : isBand
                  ? { padding: `${pad.y * 0.4}px ${pad.x}px` }
                  : undefined
          }
        >
          {renderMeasureBlocks()}
        </div>
      </div>

      {/* Render discrete FIXED-HEIGHT physical paper sheets */}
      {pages.map((bucket, idx) => {
        const pageNum = idx + 1;
        const isFirst = idx === 0;
        const isLast = idx === totalPages - 1;
        const items = Array.isArray(bucket) ? bucket : bucket.items || [];
        const breakBeforeKey = !Array.isArray(bucket) ? bucket.breakKey || null : null;

        return (
          <div
            className="resume-page-wrapper"
            key={`sheet-${pageNum}-${size.id}`}
            style={{ width: `${size.w}px`, maxWidth: "100%" }}
          >
            <div className="resume-page-badge no-print">
              <span>
                {size.label} ({size.sub}) · Page {pageNum} of {totalPages}
              </span>
              <span className="muted" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                {idx > 0 && breakBeforeKey && onRemoveManualBreak && (
                  <button
                    type="button"
                    className="res-break-remove"
                    onClick={() => onRemoveManualBreak(breakBeforeKey)}
                  >
                    Remove Page Break
                  </button>
                )}
                {isFirst && totalPages > 1
                  ? "Auto-paginated across fixed sheets"
                  : isFirst
                    ? "Click any text to edit or format"
                    : `Continuation sheet ${pageNum}`}
              </span>
            </div>

            {isSidebar && isFirst ? (
              <article
                className={`resume-sheet resume-a4-page tpl-${template} ${!isLast ? "page-break-after" : ""}`}
                style={sheetVars}
              >
                <aside className="res-rail">
                  {photoNode && <div style={{ marginBottom: 14 }}>{photoNode}</div>}
                  <h1 className="res-editable" contentEditable suppressContentEditableWarning>
                    {data.full_name}
                  </h1>
                  <p className="res-role">{data.headline || data.goal_profession}</p>
                  <div className="res-rail-contact">
                    {contactItems.map((item, i) => (
                      <div key={`${item}-${i}`}>{item}</div>
                    ))}
                  </div>
                  {railKeys.map((k) => renderFullSidebarSection(k))}
                </aside>
                <div className="res-body" style={{ padding: `${pad.y}px ${Math.max(24, pad.x - 10)}px` }}>
                  {items.map((b) => (
                    <div key={b.id} className={`res-block res-block-${b.type}`}>
                      {b.node}
                    </div>
                  ))}
                </div>
                <span className="res-page-foot">
                  {data.full_name} · {pageNum} / {totalPages}
                </span>
              </article>
            ) : isCompact ? (
              <article
                className={`resume-sheet resume-a4-page tpl-${template} ${!isLast ? "page-break-after" : ""}`}
                style={sheetVars}
              >
                {isFirst ? renderHeaderBlock() : renderContHeader(pageNum)}
                <div className="res-compact-grid">
                  <div>
                    {(bucket.main || []).map((b) => (
                      <div key={b.id} className={`res-block res-block-${b.type}`}>
                        {b.node}
                      </div>
                    ))}
                  </div>
                  <div>
                    {(bucket.side || []).map((b) => (
                      <div key={b.id} className={`res-block res-block-${b.type}`}>
                        {b.node}
                      </div>
                    ))}
                  </div>
                </div>
                <span className="res-page-foot">
                  {data.full_name} · {pageNum} / {totalPages}
                </span>
              </article>
            ) : isBand ? (
              <article
                className={`resume-sheet resume-a4-page tpl-${template} ${!isLast ? "page-break-after" : ""}`}
                style={sheetVars}
              >
                {isFirst ? (
                  <>
                    {template === "nordic" && <div className="res-band-bar" aria-hidden="true" />}
                    {renderHeaderBlock()}
                  </>
                ) : (
                  <div style={{ padding: `${pad.y * 0.72}px ${pad.x}px 0` }}>
                    {renderContHeader(pageNum)}
                  </div>
                )}
                <div className="res-inner" style={{ padding: `14px ${pad.x}px ${pad.y + 18}px` }}>
                  {items.map((b) => (
                    <div key={b.id} className={`res-block res-block-${b.type}`}>
                      {b.node}
                    </div>
                  ))}
                </div>
                <span className="res-page-foot">
                  {data.full_name} · {pageNum} / {totalPages}
                </span>
              </article>
            ) : template === "timeline" ? (
              <article
                className={`resume-sheet resume-a4-page tpl-timeline ${!isLast ? "page-break-after" : ""}`}
                style={sheetVars}
              >
                {isFirst ? renderHeaderBlock() : renderContHeader(pageNum)}
                <div className="res-timeline-body">
                  {items.map((b) => (
                    <div key={b.id} className={`res-block res-block-${b.type}`}>
                      {b.node}
                    </div>
                  ))}
                </div>
                <span className="res-page-foot">
                  {data.full_name} · {pageNum} / {totalPages}
                </span>
              </article>
            ) : (
              <article
                className={`resume-sheet resume-a4-page tpl-${isSidebar ? "swiss" : template} ${!isLast ? "page-break-after" : ""}`}
                style={sheetVars}
              >
                {isFirst ? renderHeaderBlock() : renderContHeader(pageNum)}
                {items.map((b) => (
                  <div key={b.id} className={`res-block res-block-${b.type}`}>
                    {b.node}
                  </div>
                ))}
                <span className="res-page-foot">
                  {data.full_name} · {pageNum} / {totalPages}
                </span>
              </article>
            )}
          </div>
        );
      })}
    </div>
  );
}
