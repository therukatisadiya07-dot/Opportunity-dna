import { useEffect, useMemo, useRef, useState } from "react";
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
import { AnimatePresence, motion } from "framer-motion";
import {
  Camera,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  GripVertical,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Trash2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "../components/Navbar";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import ResumePreview from "../components/ResumePreview";
import ProgressBar from "../components/ProgressBar";
import useFetch from "../hooks/useFetch";
import api from "../services/api";
import { student as mockStudent } from "../mockData/student";
import { opportunities as mockOpps } from "../mockData/opportunities";
import { mergeProfile, readAvatar, writeAvatar, writeProfileOverride } from "../utils/storage";

const VERSIONS_KEY = "odna_resume_versions";

const SECTION_LABELS = {
  summary: "Profile summary",
  education: "Education",
  skills: "Technical skills",
  experience: "Experience",
  projects: "Selected projects",
  achievements: "Achievements & awards",
  certificates: "Certifications",
  leadership: "Leadership",
  languages: "Languages",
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

const ACCENTS = [
  { hex: "#1d4ed8", name: "Cobalt" },
  { hex: "#0f766e", name: "Teal" },
  { hex: "#0f172a", name: "Obsidian" },
  { hex: "#334155", name: "Graphite" },
  { hex: "#065f46", name: "Forest" },
  { hex: "#9f1239", name: "Burgundy" },
  { hex: "#c2410c", name: "Terracotta" },
  { hex: "#4338ca", name: "Indigo" },
  { hex: "#6d28d9", name: "Violet" },
  { hex: "#0369a1", name: "Cerulean" },
  { hex: "#3f6212", name: "Olive" },
  { hex: "#b45309", name: "Bronze" },
];

const PAPERS = [
  { id: "white", label: "White", color: "#ffffff" },
  { id: "ivory", label: "Ivory", color: "#fcfaf5" },
  { id: "mist", label: "Mist", color: "#f7f9fc" },
];

const TEMPLATES = [
  { id: "swiss", name: "Swiss", tag: "Editorial" },
  { id: "classic", name: "Classic", tag: "Harvard" },
  { id: "minimal", name: "ATS Minimal", tag: "Jake's" },
  { id: "technical", name: "Technical", tag: "Sidebar" },
  { id: "executive", name: "Executive", tag: "Dark Head" },
  { id: "slate", name: "Slate Pro", tag: "Dark Rail" },
  { id: "nordic", name: "Nordic Band", tag: "Modern" },
  { id: "editorial", name: "Editorial", tag: "Rule" },
  { id: "timeline", name: "Timeline", tag: "Axis" },
  { id: "compact", name: "Compact 2-Col", tag: "1-Page" },
  { id: "creative", name: "Creative", tag: "Grid" },
  { id: "academic", name: "Academic CV", tag: "Serif" },
];

function TemplateWireframe({ id, accent }) {
  return (
    <svg className="tpl-mini" viewBox="0 0 100 44" aria-hidden="true">
      {(id === "executive" || id === "slate") ? (
        id === "executive" ? (
          <>
            <rect x="0" y="0" width="100" height="17" fill="#0f172a" />
            <rect x="7" y="6" width="34" height="4" rx="1" fill="#ffffff" />
            <rect x="7" y="23" width="22" height="2.5" rx="1" fill={accent} />
            <rect x="7" y="28" width="84" height="2.5" rx="1" fill="#cbd5e1" />
            <rect x="7" y="34" width="70" height="2.5" rx="1" fill="#cbd5e1" />
          </>
        ) : (
          <>
            <rect x="0" y="0" width="30" height="44" fill="#0f172a" />
            <rect x="5" y="7" width="19" height="4" rx="1" fill="#ffffff" />
            <rect x="5" y="16" width="16" height="2" rx="1" fill={accent} />
            <rect x="5" y="22" width="19" height="2" rx="1" fill="#475569" />
            <rect x="36" y="8" width="24" height="2.5" rx="1" fill={accent} />
            <rect x="36" y="14" width="54" height="2.5" rx="1" fill="#cbd5e1" />
            <rect x="36" y="22" width="24" height="2.5" rx="1" fill={accent} />
            <rect x="36" y="28" width="48" height="2.5" rx="1" fill="#cbd5e1" />
          </>
        )
      ) : id === "technical" ? (
        <>
          <rect x="0" y="0" width="30" height="44" fill="#f1f5f9" />
          <rect x="5" y="7" width="19" height="4" rx="1" fill="#0f172a" />
          <rect x="5" y="16" width="16" height="2" rx="1" fill={accent} />
          <rect x="5" y="22" width="19" height="2" rx="1" fill="#cbd5e1" />
          <rect x="36" y="7" width="24" height="2.5" rx="1" fill={accent} />
          <rect x="36" y="13" width="54" height="2.5" rx="1" fill="#cbd5e1" />
          <rect x="36" y="21" width="24" height="2.5" rx="1" fill={accent} />
          <rect x="36" y="27" width="48" height="2.5" rx="1" fill="#cbd5e1" />
        </>
      ) : id === "editorial" ? (
        <>
          <rect x="0" y="0" width="5" height="44" fill={accent} />
          <rect x="11" y="7" width="36" height="5" rx="1" fill="#0f172a" />
          <rect x="11" y="17" width="22" height="2.5" rx="1" fill={accent} />
          <rect x="11" y="23" width="80" height="2.5" rx="1" fill="#cbd5e1" />
          <rect x="11" y="29" width="70" height="2.5" rx="1" fill="#cbd5e1" />
          <rect x="11" y="35" width="55" height="2.5" rx="1" fill="#e2e8f0" />
        </>
      ) : id === "nordic" ? (
        <>
          <rect x="0" y="0" width="100" height="4" fill={accent} />
          <rect x="0" y="4" width="100" height="14" fill="#f1f5f9" />
          <rect x="7" y="9" width="34" height="4" rx="1" fill="#0f172a" />
          <rect x="7" y="23" width="22" height="2.5" rx="1" fill={accent} />
          <rect x="7" y="28" width="84" height="2.5" rx="1" fill="#cbd5e1" />
          <rect x="7" y="34" width="72" height="2.5" rx="1" fill="#cbd5e1" />
        </>
      ) : id === "timeline" ? (
        <>
          <rect x="7" y="6" width="34" height="4" rx="1" fill="#0f172a" />
          <line x1="12" y1="16" x2="12" y2="39" stroke="#cbd5e1" strokeWidth="1.2" />
          <circle cx="12" cy="19" r="2.2" fill={accent} />
          <rect x="19" y="17.5" width="66" height="2.5" rx="1" fill="#cbd5e1" />
          <circle cx="12" cy="28" r="2.2" fill={accent} />
          <rect x="19" y="26.5" width="58" height="2.5" rx="1" fill="#cbd5e1" />
          <circle cx="12" cy="36" r="2.2" fill={accent} />
          <rect x="19" y="34.5" width="48" height="2.5" rx="1" fill="#e2e8f0" />
        </>
      ) : id === "compact" || id === "creative" ? (
        <>
          <rect x="6" y="6" width="34" height="4" rx="1" fill={id === "creative" ? accent : "#0f172a"} />
          <line x1="6" y1="13" x2="94" y2="13" stroke={accent} strokeWidth="1.4" />
          <rect x="6" y="18" width="48" height="2.5" rx="1" fill="#cbd5e1" />
          <rect x="6" y="24" width="44" height="2.5" rx="1" fill="#cbd5e1" />
          <rect x="6" y="30" width="48" height="2.5" rx="1" fill="#cbd5e1" />
          <rect x="62" y="18" width="30" height="2.5" rx="1" fill={accent} />
          <rect x="62" y="24" width="30" height="2.5" rx="1" fill="#cbd5e1" />
          <rect x="62" y="30" width="24" height="2.5" rx="1" fill="#cbd5e1" />
        </>
      ) : id === "classic" || id === "academic" ? (
        <>
          <rect x="28" y="6" width="44" height="4.5" rx="1" fill="#0f172a" />
          <rect x="22" y="13" width="56" height="2" rx="1" fill="#94a3b8" />
          <line x1="8" y1="20" x2="92" y2="20" stroke={accent} strokeWidth="1.2" />
          <rect x="8" y="24" width="84" height="2.5" rx="1" fill="#cbd5e1" />
          <rect x="8" y="30" width="74" height="2.5" rx="1" fill="#cbd5e1" />
          <rect x="8" y="36" width="60" height="2.5" rx="1" fill="#e2e8f0" />
        </>
      ) : id === "minimal" ? (
        <>
          <rect x="30" y="5" width="40" height="4" rx="1" fill="#0f172a" />
          <line x1="6" y1="13" x2="94" y2="13" stroke="#0f172a" strokeWidth="0.9" />
          <rect x="6" y="16" width="88" height="2" rx="1" fill="#cbd5e1" />
          <line x1="6" y1="22" x2="94" y2="22" stroke="#0f172a" strokeWidth="0.9" />
          <rect x="6" y="25" width="80" height="2" rx="1" fill="#cbd5e1" />
          <line x1="6" y1="31" x2="94" y2="31" stroke="#0f172a" strokeWidth="0.9" />
          <rect x="6" y="34" width="72" height="2" rx="1" fill="#cbd5e1" />
        </>
      ) : (
        <>
          <rect x="6" y="7" width="38" height="5" rx="1" fill="#0f172a" />
          <rect x="66" y="8" width="28" height="2.5" rx="1" fill="#94a3b8" />
          <line x1="6" y1="16" x2="94" y2="16" stroke="#0f172a" strokeWidth="1.2" />
          <rect x="6" y="21" width="20" height="2.5" rx="1" fill={accent} />
          <rect x="6" y="26" width="84" height="2.5" rx="1" fill="#cbd5e1" />
          <rect x="6" y="32" width="70" height="2.5" rx="1" fill="#cbd5e1" />
        </>
      )}
    </svg>
  );
}

function SortableSectionRow({ id, hidden, onToggleHidden }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: hidden ? 0.52 : 1 };
  return (
    <div ref={setNodeRef} style={style} className={`sortable-item ${isDragging ? "dragging" : ""}`}>
      <span>{SECTION_LABELS[id]}</span>
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <button
          type="button"
          className="drag-handle"
          onClick={() => onToggleHidden(id)}
          aria-label={hidden ? `Show ${SECTION_LABELS[id]}` : `Hide ${SECTION_LABELS[id]}`}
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
  const [paper, setPaper] = useState("white");
  const [fontKey, setFontKey] = useState("sans");
  const [density, setDensity] = useState("standard");
  const [skillsStyle, setSkillsStyle] = useState("categorized");
  const [showLinks, setShowLinks] = useState(true);
  const [showPhoto, setShowPhoto] = useState(false);
  const [photoShape, setPhotoShape] = useState("circle");
  const [photo, setPhoto] = useState(readAvatar);
  const [zoom, setZoom] = useState(1);

  const [order, setOrder] = useState(DEFAULT_ORDER);
  const [hiddenSections, setHiddenSections] = useState([]);
  const [summary, setSummary] = useState("");
  const [overrides, setOverrides] = useState({});
  const [targetOppId, setTargetOppId] = useState("");
  const [versions, setVersions] = useState(readVersions);
  const [mobileTab, setMobileTab] = useState("preview");
  const [editorTab, setEditorTab] = useState("design");
  const [profileTick, setProfileTick] = useState(0);
  const fileRef = useRef(null);

  useEffect(() => {
    const onProfile = () => setProfileTick((t) => t + 1);
    const onAvatar = () => setPhoto(readAvatar());
    window.addEventListener("odna_profile_updated", onProfile);
    window.addEventListener("odna_avatar_updated", onAvatar);
    return () => {
      window.removeEventListener("odna_profile_updated", onProfile);
      window.removeEventListener("odna_avatar_updated", onAvatar);
    };
  }, []);

  const mergedData = useMemo(
    () => mergeProfile(data || mockStudent),
    [data, profileTick] // eslint-disable-line react-hooks/exhaustive-deps
  );

  useEffect(() => {
    if (mergedData && !Object.keys(overrides).length) {
      setOverrides({
        full_name: mergedData.full_name || "",
        goal_profession: mergedData.goal_profession || "",
        email: mergedData.email || "",
        phone: mergedData.phone || "",
        location: mergedData.location || "",
      });
      if (!summary && mergedData.bio) setSummary(mergedData.bio);
    }
  }, [mergedData]); // eslint-disable-line react-hooks/exhaustive-deps

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const resume = useMemo(
    () => ({
      skills: [],
      tools: [],
      soft_skills: [],
      languages: [],
      projects: [],
      experience: [],
      achievements: [],
      leadership: [],
      completed: [],
      certificates: [],
      ...(mergedData || {}),
      ...overrides,
    }),
    [mergedData, overrides]
  );

  const oppList = oppsReq.data || mockOpps;
  const targetOpp = oppList.find((o) => String(o.opportunity_id) === String(targetOppId));

  const atsAnalysis = useMemo(() => {
    if (!targetOpp) return { score: null, matched: [], missing: [] };
    const resumeText = [
      resume.full_name,
      resume.goal_profession,
      summary,
      ...(resume.skills || []),
      ...(resume.tools || []),
      ...(resume.projects || []).map((p) => `${p.title} ${p.stack || ""} ${p.description}`),
      ...(resume.experience || []).map((e) => `${e.role} ${e.organization} ${e.description}`),
      ...(resume.achievements || []).map((a) => `${a.title} ${a.description || ""}`),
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

  const onPickPhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 1.5 * 1024 * 1024) {
      toast.error("Please select an image under 1.5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        writeAvatar(String(reader.result || ""));
        setShowPhoto(true);
        toast.success("Photo added to Resume & Profile");
      } catch (err) {
        toast.error(err.message);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const addKeywordToSkills = (kw) => {
    const curr = resume.skills || [];
    if (curr.some((s) => s.toLowerCase() === kw.toLowerCase())) return;
    writeProfileOverride({ ...mergedData, skills: [...curr, kw] });
    toast.success(`Added "${kw}" to your Skills & 3D Skill-DNA`);
  };

  const copyPlainText = () => {
    const lines = [
      resume.full_name,
      resume.goal_profession,
      [resume.email, resume.phone, resume.location].filter(Boolean).join(" | "),
      "",
      "SUMMARY",
      summary || resume.bio || "",
      "",
      "EDUCATION",
      `${resume.college} — ${resume.branch} (${resume.year}, CGPA ${resume.cgpa})`,
      "",
      "SKILLS",
      [...(resume.skills || []), ...(resume.tools || [])].join(", "),
      "",
      "EXPERIENCE",
      ...(resume.experience || []).map((e) => `${e.role} at ${e.organization} (${e.duration}): ${e.description}`),
      "",
      "PROJECTS",
      ...(resume.projects || []).map((p) => `${p.title} [${p.stack || ""}]: ${p.description}`),
      "",
      "ACHIEVEMENTS",
      ...(resume.achievements || []).map((a) => `${a.title} (${a.issuer}, ${a.date})`),
    ];
    navigator.clipboard?.writeText(lines.join("\n"));
    toast.success("ATS-friendly plain text copied");
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ ...resume, summary, template, accent, paper }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(resume.full_name || "resume").toLowerCase().replace(/\s+/g, "-")}-resume.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Resume data exported as JSON");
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
      paper,
      fontKey,
      density,
      skillsStyle,
      showPhoto,
      photoShape,
      showLinks,
      order,
      hiddenSections,
      summary,
      overrides,
    };
    persistVersions([snap, ...versions].slice(0, 8));
    toast.success("Resume snapshot saved locally");
  };

  const loadVersion = (v) => {
    setTemplate(v.template);
    setAccent(v.accent);
    if (v.paper) setPaper(v.paper);
    setFontKey(v.fontKey);
    if (v.density) setDensity(v.density);
    if (v.skillsStyle) setSkillsStyle(v.skillsStyle);
    if (typeof v.showPhoto === "boolean") setShowPhoto(v.showPhoto);
    if (v.photoShape) setPhotoShape(v.photoShape);
    if (typeof v.showLinks === "boolean") setShowLinks(v.showLinks);
    setOrder(v.order || DEFAULT_ORDER);
    setHiddenSections(v.hiddenSections || []);
    setSummary(v.summary || "");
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
            <h1>Pro Resume Studio</h1>
            <p>12 ATS-ready A4 templates, optional photo, paper themes, live ATS keyword tuning &amp; instant PDF export.</p>
          </div>
          <div className="row-inline" style={{ flexWrap: "wrap", gap: 8 }}>
            <button type="button" className="btn btn-outline btn-sm btn-3d" onClick={copyPlainText}>
              <span className="btn-3d-sheen" aria-hidden="true" />
              <span className="btn-3d-inner"><Copy size={13} /> Copy ATS Text</span>
            </button>
            <button type="button" className="btn btn-outline btn-sm btn-3d" onClick={exportJson}>
              <span className="btn-3d-sheen" aria-hidden="true" />
              <span className="btn-3d-inner"><Download size={13} /> JSON</span>
            </button>
            <button type="button" className="btn btn-outline btn-sm btn-3d" onClick={saveVersion}>
              <span className="btn-3d-sheen" aria-hidden="true" />
              <span className="btn-3d-inner"><Save size={13} /> Snapshot</span>
            </button>
            <button type="button" className="btn btn-primary btn-sm btn-3d" onClick={() => window.print()}>
              <span className="btn-3d-sheen" aria-hidden="true" />
              <span className="btn-3d-inner"><Printer size={14} /> Export PDF</span>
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
            {/* Compact Editor Sub-Tabs */}
            <div className="theme-mode-tabs" style={{ width: "100%", display: "grid", gridTemplateColumns: "repeat(3, 1fr)" }} role="tablist">
              {[
                ["design", "Design"],
                ["content", "Content"],
                ["ats", "ATS & Save"],
              ].map(([id, label]) => {
                const active = editorTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`theme-mode-tab ${active ? "active" : ""}`}
                    onClick={() => setEditorTab(id)}
                  >
                    {active && (
                      <motion.span
                        layoutId="resume-ed-pill"
                        className="theme-mode-pill"
                        transition={{ type: "spring", stiffness: 460, damping: 34 }}
                      />
                    )}
                    {label}
                  </button>
                );
              })}
            </div>

            {editorTab === "design" && (
              <>
                <div className="resume-control-group">
                  <div className="row-between">
                    <span className="resume-control-label">Templates ({TEMPLATES.length} Free)</span>
                    <span className="muted" style={{ fontSize: "0.7rem" }}>ATS-ready A4</span>
                  </div>
                  <div className="template-gallery" role="radiogroup" aria-label="Resume templates">
                    {TEMPLATES.map((t) => {
                      const active = template === t.id;
                      return (
                        <motion.button
                          key={t.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          whileTap={{ scale: 0.96 }}
                          className={`template-card ${active ? "active" : ""}`}
                          onClick={() => setTemplate(t.id)}
                        >
                          <TemplateWireframe id={t.id} accent={accent} />
                          <span className="template-card-name">
                            <span>{t.name}</span>
                            {active ? (
                              <Check size={12} strokeWidth={2.5} aria-hidden="true" />
                            ) : (
                              <span className="template-card-tag">{t.tag}</span>
                            )}
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* Optional Photo in Resume */}
                <div className="resume-control-group">
                  <div className="row-between">
                    <span className="resume-control-label">Resume photo (optional)</span>
                    <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.76rem", cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={showPhoto}
                        onChange={(e) => setShowPhoto(e.target.checked)}
                      />
                      Show
                    </label>
                  </div>
                  <div className="row-inline" style={{ flexWrap: "wrap", gap: 6 }}>
                    <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={onPickPhoto} hidden />
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => fileRef.current?.click()}>
                      <Camera size={13} /> {photo ? "Change photo" : "Upload photo"}
                    </button>
                    {showPhoto && (
                      <select
                        className="input"
                        style={{ minHeight: 30, fontSize: "0.76rem", width: "auto" }}
                        value={photoShape}
                        onChange={(e) => setPhotoShape(e.target.value)}
                        aria-label="Photo shape"
                      >
                        <option value="circle">Circle</option>
                        <option value="rounded">Rounded</option>
                        <option value="square">Square</option>
                      </select>
                    )}
                  </div>
                  {showPhoto && !photo && (
                    <span className="muted" style={{ fontSize: "0.72rem" }}>
                      Upload a photo here or in Profile settings to display it on your resume.
                    </span>
                  )}
                </div>

                <div className="resume-control-group">
                  <span className="resume-control-label">Accent palette ({ACCENTS.length})</span>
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
                  <span className="resume-control-label">Paper surface</span>
                  <div className="row-inline" style={{ gap: 6 }}>
                    {PAPERS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className={`chip ${paper === p.id ? "active" : ""}`}
                        style={{ flex: 1, justifyContent: "center", fontSize: "0.75rem", padding: "5px 8px" }}
                        onClick={() => setPaper(p.id)}
                      >
                        <span style={{ width: 10, height: 10, borderRadius: "50%", background: p.color, border: "1px solid rgba(0,0,0,0.2)" }} />
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-grid" style={{ gap: 10 }}>
                  <div className="resume-control-group">
                    <span className="resume-control-label">Typography</span>
                    <select className="input" style={{ minHeight: 34, fontSize: "0.78rem" }} value={fontKey} onChange={(e) => setFontKey(e.target.value)}>
                      <option value="sans">Geometric Sans</option>
                      <option value="serif">Editorial Serif</option>
                      <option value="editorial">Serif + Sans</option>
                      <option value="mono">Tech Mono</option>
                    </select>
                  </div>
                  <div className="resume-control-group">
                    <span className="resume-control-label">Density</span>
                    <select className="input" style={{ minHeight: 34, fontSize: "0.78rem" }} value={density} onChange={(e) => setDensity(e.target.value)}>
                      <option value="compact">Compact</option>
                      <option value="standard">Standard</option>
                      <option value="spacious">Spacious</option>
                    </select>
                  </div>
                </div>

                <div className="resume-control-group">
                  <span className="resume-control-label">Skills display</span>
                  <select className="input" style={{ minHeight: 34, fontSize: "0.78rem" }} value={skillsStyle} onChange={(e) => setSkillsStyle(e.target.value)}>
                    <option value="categorized">Categorized (Core / Tools / Strengths)</option>
                    <option value="tags">Compact Skill Pills</option>
                    <option value="inline">Inline Dot-Separated</option>
                  </select>
                </div>

                <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.78rem", cursor: "pointer" }}>
                  <input type="checkbox" checked={showLinks} onChange={(e) => setShowLinks(e.target.checked)} />
                  Display GitHub / LinkedIn / Portfolio links
                </label>
              </>
            )}

            {editorTab === "content" && (
              <>
                <div className="resume-control-group">
                  <span className="resume-control-label">Header details (live edit)</span>
                  <input className="input" style={{ minHeight: 34, fontSize: "0.82rem" }} placeholder="Full name" value={overrides.full_name ?? ""} onChange={(e) => setOverrides((o) => ({ ...o, full_name: e.target.value }))} />
                  <input className="input" style={{ minHeight: 34, fontSize: "0.82rem" }} placeholder="Target role / headline" value={overrides.goal_profession ?? ""} onChange={(e) => setOverrides((o) => ({ ...o, goal_profession: e.target.value }))} />
                  <input className="input" style={{ minHeight: 34, fontSize: "0.82rem" }} placeholder="Email" value={overrides.email ?? ""} onChange={(e) => setOverrides((o) => ({ ...o, email: e.target.value }))} />
                  <div className="form-grid" style={{ gap: 8 }}>
                    <input className="input" style={{ minHeight: 34, fontSize: "0.82rem" }} placeholder="Phone" value={overrides.phone ?? ""} onChange={(e) => setOverrides((o) => ({ ...o, phone: e.target.value }))} />
                    <input className="input" style={{ minHeight: 34, fontSize: "0.82rem" }} placeholder="Location" value={overrides.location ?? ""} onChange={(e) => setOverrides((o) => ({ ...o, location: e.target.value }))} />
                  </div>
                </div>

                <div className="resume-control-group">
                  <label className="resume-control-label" htmlFor="res-summary">Profile summary</label>
                  <textarea
                    id="res-summary"
                    className="input"
                    style={{ minHeight: 82, padding: 10, fontSize: "0.82rem" }}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="Write a concise 2-line career summary…"
                  />
                </div>

                <div className="resume-control-group">
                  <div className="row-between">
                    <span className="resume-control-label">Sections (drag or toggle)</span>
                    <button type="button" className="msg-action" onClick={() => { setOrder(DEFAULT_ORDER); setHiddenSections([]); }}>
                      <RotateCcw size={11} /> Reset
                    </button>
                  </div>
                  <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                    <SortableContext items={order} strategy={verticalListSortingStrategy}>
                      <div className="sortable-list">
                        {order.map((id) => (
                          <SortableSectionRow key={id} id={id} hidden={hiddenSections.includes(id)} onToggleHidden={toggleHidden} />
                        ))}
                      </div>
                    </SortableContext>
                  </DndContext>
                </div>
              </>
            )}

            {editorTab === "ats" && (
              <>
                <div className="resume-control-group">
                  <span className="resume-control-label">ATS Keyword Check</span>
                  <select className="input" style={{ minHeight: 36, fontSize: "0.82rem" }} value={targetOppId} onChange={(e) => setTargetOppId(e.target.value)}>
                    <option value="">Select target opportunity…</option>
                    {oppList.map((o) => (
                      <option key={o.opportunity_id} value={o.opportunity_id}>{o.title}</option>
                    ))}
                  </select>
                  {atsAnalysis.score !== null && (
                    <div className="ats-meter">
                      <ProgressBar label="Keyword coverage" value={atsAnalysis.score} />
                      {atsAnalysis.missing.length > 0 && (
                        <div>
                          <p className="muted" style={{ fontSize: "0.74rem", marginBottom: 6 }}>Missing keywords (click to add to skills &amp; DNA)</p>
                          <div className="tags">
                            {atsAnalysis.missing.map((m) => (
                              <button
                                key={m}
                                type="button"
                                className="dna-skill-chip gap"
                                onClick={() => addKeywordToSkills(m)}
                              >
                                <Plus size={11} /> {m}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="resume-control-group">
                  <span className="resume-control-label">Saved snapshots ({versions.length})</span>
                  {versions.length ? (
                    versions.map((v) => (
                      <div className="version-row" key={v.id}>
                        <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{v.name}</span>
                        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                          <button type="button" className="btn btn-ghost btn-sm" onClick={() => loadVersion(v)}>Load</button>
                          <button type="button" className="drag-handle" aria-label={`Delete ${v.name}`} onClick={() => deleteVersion(v.id)}>
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="muted" style={{ fontSize: "0.78rem" }}>Click Snapshot above to save versions for different roles.</p>
                  )}
                </div>
              </>
            )}
          </aside>

          <section className={`resume-preview-stage ${mobileTab !== "preview" ? "resume-panel-hidden" : ""}`}>
            <div className="resume-zoom-bar no-print">
              <span className="muted" style={{ fontSize: "0.74rem" }}>
                Template: <strong style={{ color: "var(--text)" }}>{TEMPLATES.find((t) => t.id === template)?.name}</strong> · Paper: {paper}
              </span>
              <div className="row-inline" style={{ gap: 6 }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setZoom((z) => Math.max(0.7, +(z - 0.15).toFixed(2)))} aria-label="Zoom out">
                  <ZoomOut size={13} />
                </button>
                <span className="tabular-nums muted" style={{ fontSize: "0.75rem", minWidth: 38, textAlign: "center" }}>{Math.round(zoom * 100)}%</span>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setZoom((z) => Math.min(1.15, +(z + 0.15).toFixed(2)))} aria-label="Zoom in">
                  <ZoomIn size={13} />
                </button>
              </div>
            </div>
            <div style={{ transform: `scale(${zoom})`, transformOrigin: "top center", transition: "transform 180ms ease" }}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${template}-${paper}`}
                  initial={{ opacity: 0, y: 10, scale: 0.99 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.99 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                >
                  <ResumePreview
                    data={resume}
                    template={template}
                    accent={accent}
                    fontKey={fontKey}
                    paper={paper}
                    density={density}
                    skillsStyle={skillsStyle}
                    showLinks={showLinks}
                    showPhoto={showPhoto}
                    photo={photo}
                    photoShape={photoShape}
                    order={visibleOrder}
                    summary={summary}
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
