import { useEffect, useMemo, useState } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Eye, EyeOff, GripVertical, Printer, RotateCcw, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import Navbar from "../components/Navbar";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import ResumePreview from "../components/ResumePreview";
import ProgressBar from "../components/ProgressBar";
import SkillTag from "../components/SkillTag";
import useFetch from "../hooks/useFetch";
import api from "../services/api";
import { student as mockStudent } from "../mockData/student";
import { opportunities as mockOpps } from "../mockData/opportunities";

const VERSIONS_KEY = "odna_resume_versions";

const SECTION_LABELS = {
  summary: "Profile summary",
  education: "Education",
  skills: "Technical skills",
  projects: "Selected projects",
  experience: "Experience & achievements",
  certificates: "Certifications",
};

const DEFAULT_ORDER = ["summary", "education", "skills", "projects", "experience", "certificates"];

const ACCENTS = [
  { hex: "#1d4ed8", name: "Cobalt" },
  { hex: "#0f766e", name: "Teal" },
  { hex: "#0f172a", name: "Obsidian" },
  { hex: "#334155", name: "Graphite" },
  { hex: "#065f46", name: "Forest" },
];

function SortableSectionRow({ id, hidden, onToggleHidden }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: hidden ? 0.55 : 1 };
  return (
    <div ref={setNodeRef} style={style} className={`sortable-item ${isDragging ? "dragging" : ""}`}>
      <span>{SECTION_LABELS[id]}</span>
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <button
          type="button"
          className="drag-handle"
          onClick={() => onToggleHidden(id)}
          aria-label={hidden ? `Show ${SECTION_LABELS[id]}` : `Hide ${SECTION_LABELS[id]}`}
          title={hidden ? "Show section" : "Hide section"}
        >
          {hidden ? <EyeOff size={14} /> : <Eye size={14} />}
        </button>
        <button type="button" className="drag-handle" aria-label={`Reorder ${SECTION_LABELS[id]}`} {...attributes} {...listeners}>
          <GripVertical size={15} />
        </button>
      </div>
    </div>
  );
}

function readVersions() {
  try {
    const raw = JSON.parse(localStorage.getItem(VERSIONS_KEY) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export default function Resume({ onOpenSearch }) {
  const { data, loading, error, refetch } = useFetch(() => api.get("/resume/me").then((r) => r.data), mockStudent);
  const oppsReq = useFetch(() => api.get("/match/me").then((r) => r.data), mockOpps);

  const [template, setTemplate] = useState("swiss");
  const [accent, setAccent] = useState("#1d4ed8");
  const [fontKey, setFontKey] = useState("sans");
  const [order, setOrder] = useState(DEFAULT_ORDER);
  const [hiddenSections, setHiddenSections] = useState([]);
  const [summary, setSummary] = useState(
    "Computer science undergraduate focused on building reliable full-stack applications and data-driven tools."
  );
  const [overrides, setOverrides] = useState({});
  const [targetOppId, setTargetOppId] = useState("");
  const [versions, setVersions] = useState(readVersions);
  const [mobileTab, setMobileTab] = useState("preview");

  useEffect(() => {
    if (data && !Object.keys(overrides).length) {
      setOverrides({
        full_name: data.full_name || "",
        goal_profession: data.goal_profession || "",
        email: data.email || "",
      });
    }
  }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const resume = useMemo(
    () => ({
      skills: [],
      projects: [],
      completed: [],
      certificates: [],
      ...(data || {}),
      ...overrides,
    }),
    [data, overrides]
  );

  const oppList = oppsReq.data || mockOpps;
  const targetOpp = oppList.find((o) => String(o.opportunity_id) === String(targetOppId));

  // Real ATS keyword coverage check against the selected opportunity
  const atsAnalysis = useMemo(() => {
    if (!targetOpp) return { score: null, matched: [], missing: [] };
    const resumeText = [
      resume.full_name,
      resume.goal_profession,
      summary,
      ...(resume.skills || []),
      ...(resume.projects || []).map((p) => `${p.title} ${p.description}`),
      ...(resume.completed || []).map((c) => `${c.title} ${c.organization}`),
    ]
      .join(" ")
      .toLowerCase();

    const keywords = [...new Set([...(targetOpp.matched_skills || []), ...(targetOpp.missing_skills || [])])];
    const matched = keywords.filter((k) => resumeText.includes(k.toLowerCase()));
    const missing = keywords.filter((k) => !resumeText.includes(k.toLowerCase()));
    const score = keywords.length ? Math.round((matched.length / keywords.length) * 100) : 100;
    return { score, matched, missing };
  }, [resume, targetOpp, summary]);

  if (loading) return <><Navbar onOpenSearch={onOpenSearch} /><Loader /></>;
  if (error) return <><Navbar onOpenSearch={onOpenSearch} /><main className="container"><ErrorMessage message={error} onRetry={refetch} /></main></>;

  const visibleOrder = order.filter((k) => !hiddenSections.includes(k));

  const toggleHidden = (id) => {
    setHiddenSections((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setOrder((items) => arrayMove(items, items.indexOf(active.id), items.indexOf(over.id)));
  };

  const persistVersions = (next) => {
    setVersions(next);
    try {
      localStorage.setItem(VERSIONS_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  const saveVersion = () => {
    const snap = {
      id: Date.now(),
      name: `${template.charAt(0).toUpperCase() + template.slice(1)} · ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`,
      template,
      accent,
      fontKey,
      order,
      hiddenSections,
      summary,
      overrides,
    };
    persistVersions([snap, ...versions].slice(0, 6));
    toast.success("Resume snapshot saved locally");
  };

  const loadVersion = (v) => {
    setTemplate(v.template);
    setAccent(v.accent);
    setFontKey(v.fontKey);
    setOrder(v.order);
    setHiddenSections(v.hiddenSections || []);
    setSummary(v.summary);
    if (v.overrides) setOverrides(v.overrides);
    toast.success(`Loaded "${v.name}"`);
  };

  const deleteVersion = (id) => {
    persistVersions(versions.filter((v) => v.id !== id));
    toast.success("Version removed");
  };

  return (
    <>
      <Navbar onOpenSearch={onOpenSearch} />
      <main className="container">
        <div className="page-head no-print">
          <div>
            <h1>Resume Studio</h1>
            <p>Live A4 document editor synced with your profile, projects, completed opportunities, and certificates.</p>
          </div>
          <div className="row-inline">
            <button type="button" className="btn btn-outline btn-sm" onClick={saveVersion}>
              <Save size={14} aria-hidden="true" />
              Save version
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => window.print()}>
              <Printer size={14} aria-hidden="true" />
              Export PDF
            </button>
          </div>
        </div>

        {/* Mobile Edit / Preview switch */}
        <div className="resume-mobile-tabs no-print">
          <div className="chips" style={{ width: "100%" }}>
            <button type="button" className={`chip ${mobileTab === "edit" ? "active" : ""}`} style={{ flex: 1 }} onClick={() => setMobileTab("edit")}>
              Customize &amp; ATS
            </button>
            <button type="button" className={`chip ${mobileTab === "preview" ? "active" : ""}`} style={{ flex: 1 }} onClick={() => setMobileTab("preview")}>
              A4 Preview
            </button>
          </div>
        </div>

        <div className="resume-studio-grid">
          <aside className={`resume-editor-panel no-print ${mobileTab !== "edit" ? "resume-panel-hidden" : ""}`}>
            <div className="resume-control-group">
              <span className="resume-control-label">Template</span>
              <div className="template-picker">
                {[
                  ["swiss", "Swiss"],
                  ["classic", "Classic"],
                  ["technical", "Technical"],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    className={`template-btn ${template === id ? "active" : ""}`}
                    onClick={() => setTemplate(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="resume-control-group">
              <span className="resume-control-label">Typography</span>
              <select className="input" style={{ minHeight: 36, fontSize: "0.84rem" }} value={fontKey} onChange={(e) => setFontKey(e.target.value)}>
                <option value="sans">Geometric Sans (DM Sans)</option>
                <option value="serif">Editorial Serif (Georgia)</option>
                <option value="mono">Technical Mono Headings</option>
              </select>
            </div>

            <div className="resume-control-group">
              <span className="resume-control-label">Accent color</span>
              <div className="swatch-row">
                {ACCENTS.map((a) => (
                  <button
                    key={a.hex}
                    type="button"
                    className={`accent-swatch ${accent === a.hex ? "active" : ""}`}
                    style={{ background: a.hex }}
                    onClick={() => setAccent(a.hex)}
                    aria-label={a.name}
                    title={a.name}
                  />
                ))}
              </div>
            </div>

            <div className="resume-control-group">
              <span className="resume-control-label">Header details (live edit)</span>
              <input
                className="input"
                style={{ minHeight: 34, fontSize: "0.82rem" }}
                placeholder="Full name"
                aria-label="Resume full name"
                value={overrides.full_name ?? ""}
                onChange={(e) => setOverrides((o) => ({ ...o, full_name: e.target.value }))}
              />
              <input
                className="input"
                style={{ minHeight: 34, fontSize: "0.82rem" }}
                placeholder="Target role / headline"
                aria-label="Resume target role"
                value={overrides.goal_profession ?? ""}
                onChange={(e) => setOverrides((o) => ({ ...o, goal_profession: e.target.value }))}
              />
              <input
                className="input"
                style={{ minHeight: 34, fontSize: "0.82rem" }}
                placeholder="Email address"
                aria-label="Resume email address"
                value={overrides.email ?? ""}
                onChange={(e) => setOverrides((o) => ({ ...o, email: e.target.value }))}
              />
            </div>

            <div className="resume-control-group">
              <label className="resume-control-label" htmlFor="res-summary">Profile summary</label>
              <textarea
                id="res-summary"
                className="input"
                style={{ minHeight: 76, padding: 10, fontSize: "0.82rem" }}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Write a concise 2-line career summary…"
              />
            </div>

            <div className="resume-control-group">
              <div className="row-between">
                <span className="resume-control-label">Sections (drag or toggle)</span>
                <button
                  type="button"
                  className="msg-action"
                  onClick={() => {
                    setOrder(DEFAULT_ORDER);
                    setHiddenSections([]);
                  }}
                >
                  <RotateCcw size={11} /> Reset
                </button>
              </div>
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={order} strategy={verticalListSortingStrategy}>
                  <div className="sortable-list">
                    {order.map((id) => (
                      <SortableSectionRow
                        key={id}
                        id={id}
                        hidden={hiddenSections.includes(id)}
                        onToggleHidden={toggleHidden}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            </div>

            <div className="resume-control-group">
              <span className="resume-control-label">Tailor &amp; ATS keyword check</span>
              <select
                className="input"
                style={{ minHeight: 36, fontSize: "0.82rem" }}
                value={targetOppId}
                onChange={(e) => setTargetOppId(e.target.value)}
              >
                <option value="">Select an opportunity…</option>
                {oppList.map((o) => (
                  <option key={o.opportunity_id} value={o.opportunity_id}>
                    {o.title}
                  </option>
                ))}
              </select>
              {atsAnalysis.score !== null && (
                <div className="ats-meter">
                  <ProgressBar label="Keyword coverage" value={atsAnalysis.score} />
                  {atsAnalysis.missing.length > 0 && (
                    <div>
                      <p className="muted" style={{ fontSize: "0.74rem", marginBottom: 6 }}>Missing keywords</p>
                      <div className="tags">{atsAnalysis.missing.map((m) => <SkillTag key={m} name={m} variant="miss" />)}</div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {versions.length > 0 && (
              <div className="resume-control-group">
                <span className="resume-control-label">Saved versions</span>
                {versions.map((v) => (
                  <div className="version-row" key={v.id}>
                    <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{v.name}</span>
                    <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => loadVersion(v)}>Load</button>
                      <button type="button" className="drag-handle" aria-label={`Delete ${v.name}`} onClick={() => deleteVersion(v.id)}>
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </aside>

          <section className={`resume-preview-stage ${mobileTab !== "preview" ? "resume-panel-hidden" : ""}`}>
            <ResumePreview
              data={resume}
              template={template}
              accent={accent}
              fontKey={fontKey}
              order={visibleOrder}
              summary={summary}
            />
          </section>
        </div>
      </main>
    </>
  );
}
