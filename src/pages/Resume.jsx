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
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Camera,
  Check,
  ChevronDown,
  Copy,
  Download,
  Eye,
  EyeOff,
  FilePlus2,
  GripVertical,
  Highlighter,
  Italic,
  List,
  ListOrdered,
  Minus,
  Plus,
  Printer,
  Redo2,
  RemoveFormatting,
  RotateCcw,
  Save,
  Search,
  SeparatorHorizontal,
  Strikethrough,
  Trash2,
  Underline,
  Undo2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "../components/Navbar";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import ResumePreview, { MARGIN_PRESETS, PAPER_SIZES } from "../components/ResumePreview";
import ProgressBar from "../components/ProgressBar";
import useFetch from "../hooks/useFetch";
import api from "../services/api";
import { student as mockStudent } from "../mockData/student";
import { opportunities as mockOpps } from "../mockData/opportunities";
import { mergeProfile, readAvatar, writeAvatar, writeProfileOverride } from "../utils/storage";
import { RESUME_FONTS, loadGoogleFont } from "../utils/resumeFonts";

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
  { id: "compact", name: "Compact 2-Col", tag: "2-Col" },
  { id: "creative", name: "Creative", tag: "Grid" },
  { id: "academic", name: "Academic CV", tag: "Serif" },
];

const FONT_CATEGORIES = ["All", "Sans-Serif", "Corporate", "Serif", "Office Classic", "Display", "Monospace"];

const CUSTOM_SECTION_PRESETS = [
  { title: "Publications", body: "Author Name et al. (2025). Title of Research Paper or Technical Article. Journal / Conference Name." },
  { title: "Volunteer Experience", body: "Community Mentor — Led weekly hands-on coding workshops for 40+ undergraduate students." },
  { title: "Relevant Coursework", body: "Data Structures & Algorithms · Database Systems · Operating Systems · Machine Learning · Computer Networks" },
  { title: "References", body: "Available upon request." },
];

function TemplateWireframe({ id, accent }) {
  return (
    <svg className="tpl-mini" viewBox="0 0 100 44" aria-hidden="true">
      {id === "executive" || id === "slate" ? (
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

function SortableSectionRow({ id, hidden, hasBreakAfter, onToggleHidden, onToggleBreak }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: hidden ? 0.52 : 1 };
  return (
    <div ref={setNodeRef} style={style} className={`sortable-item ${isDragging ? "dragging" : ""}`}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, minWidth: 0 }}>
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {SECTION_LABELS[id]}
        </span>
        {hasBreakAfter && (
          <span className="res-break-chip" title="Page break inserted after this section">
            PB
          </span>
        )}
      </span>
      <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
        <button
          type="button"
          className={`drag-handle ${hasBreakAfter ? "active-break" : ""}`}
          onClick={() => onToggleBreak(id)}
          title={hasBreakAfter ? "Remove page break after section" : "Insert page break after section"}
          aria-label={hasBreakAfter ? `Remove page break after ${SECTION_LABELS[id]}` : `Insert page break after ${SECTION_LABELS[id]}`}
        >
          <SeparatorHorizontal size={13} />
        </button>
        <button
          type="button"
          className="drag-handle"
          onClick={() => onToggleHidden(id)}
          aria-label={hidden ? `Show ${SECTION_LABELS[id]}` : `Hide ${SECTION_LABELS[id]}`}
        >
          {hidden ? <EyeOff size={13} /> : <Eye size={13} />}
        </button>
        <button
          type="button"
          className="drag-handle"
          aria-label={`Reorder ${SECTION_LABELS[id]}`}
          {...attributes}
          {...listeners}
        >
          <GripVertical size={14} />
        </button>
      </div>
    </div>
  );
}

function FontPicker({ value, onChange, label = "Font" }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("All");
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RESUME_FONTS.filter((f) => {
      const matchCat = cat === "All" || f.cat === cat;
      const matchQ = !q || f.name.toLowerCase().includes(q) || f.cat.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [query, cat]);

  const handleSelect = (fontName) => {
    loadGoogleFont(fontName);
    onChange(fontName);
    setOpen(false);
  };

  return (
    <div className="font-picker-wrap" ref={wrapRef}>
      <button
        type="button"
        className="ribbon-font-trigger"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setOpen((o) => !o)}
        title={`Select ${label} (${RESUME_FONTS.length} fonts available)`}
      >
        <span className="ribbon-font-current" style={{ fontFamily: RESUME_FONTS.find((f) => f.name === value)?.family }}>
          {value}
        </span>
        <ChevronDown size={13} />
      </button>

      {open && (
        <div className="font-picker-popover no-print">
          <div className="font-picker-search">
            <Search size={13} className="muted" />
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${RESUME_FONTS.length} fonts…`}
            />
          </div>
          <div className="font-picker-cats">
            {FONT_CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                className={`font-cat-pill ${cat === c ? "active" : ""}`}
                onClick={() => setCat(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="font-picker-list">
            {filtered.map((f) => (
              <button
                key={f.name}
                type="button"
                className={`font-picker-option ${f.name === value ? "active" : ""}`}
                onMouseEnter={() => loadGoogleFont(f.name)}
                onClick={() => handleSelect(f.name)}
              >
                <span style={{ fontFamily: f.family }}>{f.name}</span>
                <span className="font-picker-cat">{f.cat}</span>
              </button>
            ))}
            {filtered.length === 0 && (
              <p className="muted" style={{ fontSize: "0.75rem", padding: "12px 10px", textAlign: "center" }}>
                No fonts match "{query}"
              </p>
            )}
          </div>
        </div>
      )}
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
  const [fontFamilyName, setFontFamilyName] = useState("DM Sans");
  const [headingFontName, setHeadingFontName] = useState("Plus Jakarta Sans");
  const [fontSize, setFontSize] = useState(12);
  const [lineHeight, setLineHeight] = useState(1.48);
  const [letterSpacing, setLetterSpacing] = useState(0);
  const [margins, setMargins] = useState("normal");
  const [paperSize, setPaperSize] = useState("a4");
  const [headingStyle, setHeadingStyle] = useState("line");
  const [headingCase, setHeadingCase] = useState("upper");
  const [textColor, setTextColor] = useState("#111827");
  const [highlightColor, setHighlightColor] = useState("#fef08a");
  const [skillsStyle, setSkillsStyle] = useState("categorized");
  const [showLinks, setShowLinks] = useState(true);
  const [showPhoto, setShowPhoto] = useState(false);
  const [photoShape, setPhotoShape] = useState("circle");
  const [photo, setPhoto] = useState(readAvatar);
  const [zoom, setZoom] = useState(1);
  const [fitMode, setFitMode] = useState(true);
  const [canvasWidth, setCanvasWidth] = useState(760);
  const canvasRef = useRef(null);
  const savedRangeRef = useRef(null);
  const [selInfo, setSelInfo] = useState({ active: false, size: null, font: null });

  const [order, setOrder] = useState(DEFAULT_ORDER);
  const [hiddenSections, setHiddenSections] = useState([]);
  const [manualBreaks, setManualBreaks] = useState([]);
  const [customSections, setCustomSections] = useState([]);
  const [summary, setSummary] = useState("");
  const [overrides, setOverrides] = useState({});
  const [targetOppId, setTargetOppId] = useState("");
  const [versions, setVersions] = useState(readVersions);
  const [mobileTab, setMobileTab] = useState("preview");
  const [editorTab, setEditorTab] = useState("design");
  const [profileTick, setProfileTick] = useState(0);
  const [docStats, setDocStats] = useState({ pages: 1, words: 0, chars: 0 });
  const [breakMenuOpen, setBreakMenuOpen] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    const onSelectionChange = () => {
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0) return;
      const range = sel.getRangeAt(0);
      const container = range.commonAncestorContainer;
      const el = container.nodeType === 1 ? container : container.parentElement;
      const stack = canvasRef.current?.querySelector(".resume-pages-stack");
      if (!el || !stack || !stack.contains(el)) {
        // Don't erase saved range while user interacts with the formatting ribbon / font popover
        const activeEl = document.activeElement;
        if (activeEl && activeEl.closest?.(".word-ribbon")) return;
        savedRangeRef.current = null;
        setSelInfo({ active: false, size: null, font: null });
        return;
      }

      if (!sel.isCollapsed && sel.toString().length > 0) {
        savedRangeRef.current = range.cloneRange();
        const cs = window.getComputedStyle(el);
        const px = Math.round(parseFloat(cs.fontSize || "12.5") * 2) / 2;
        const rawFont = (cs.fontFamily || "").toLowerCase();
        const matched = RESUME_FONTS.find((f) => rawFont.includes(f.name.toLowerCase()));
        setSelInfo({ active: true, size: px, font: matched?.name || null });
      } else {
        savedRangeRef.current = null;
        setSelInfo({ active: false, size: null, font: null });
      }
    };
    document.addEventListener("selectionchange", onSelectionChange);
    return () => document.removeEventListener("selectionchange", onSelectionChange);
  }, []);

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const update = () => setCanvasWidth(Math.max(280, el.clientWidth - 12));
    update();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [mobileTab, loading]);

  useEffect(() => {
    loadGoogleFont(fontFamilyName);
    loadGoogleFont(headingFontName);
  }, [fontFamilyName, headingFontName]);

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
      ...customSections.map((cs) => `${cs.title} ${cs.body}`),
    ]
      .join(" ")
      .toLowerCase();

    const keywords = [...new Set([...(targetOpp.matched_skills || []), ...(targetOpp.missing_skills || [])])];
    const matched = keywords.filter((k) => resumeText.includes(k.toLowerCase()));
    const missing = keywords.filter((k) => !resumeText.includes(k.toLowerCase()));
    const score = keywords.length ? Math.round((matched.length / keywords.length) * 100) : 100;
    return { score, matched, missing };
  }, [resume, targetOpp, summary, customSections]);

  if (loading) return <><Navbar onOpenSearch={onOpenSearch} /><Loader /></>;
  if (error) return <><Navbar onOpenSearch={onOpenSearch} /><main className="container"><ErrorMessage message={error} onRetry={refetch} /></main></>;

  const visibleOrder = order.filter((k) => !hiddenSections.includes(k));

  const restoreSavedRange = () => {
    const stack = canvasRef.current?.querySelector(".resume-pages-stack");
    const sel = window.getSelection();
    if (savedRangeRef.current && stack && stack.contains(savedRangeRef.current.commonAncestorContainer)) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
      return sel;
    }
    if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
      const node = sel.getRangeAt(0).commonAncestorContainer;
      const el = node.nodeType === 1 ? node : node.parentElement;
      if (el && stack && stack.contains(el)) return sel;
    }
    return null;
  };

  // Execute MS Word rich formatting command on current text selection inside any contentEditable block
  const execFormat = (cmd, value = null) => {
    try {
      const sel = restoreSavedRange();
      if (!sel || sel.isCollapsed) {
        toast.info("Select any word or line on the resume page first to format it.");
        return;
      }
      document.execCommand(cmd, false, value);
      if (sel.rangeCount > 0) savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    } catch {
      /* ignore unsupported command */
    }
  };

  // Apply exact pixel font-size ONLY to the selected text (MS Word style!)
  const applySelectionFontSize = (px) => {
    const sel = restoreSavedRange();
    if (!sel || sel.isCollapsed) return false;
    const stack = canvasRef.current?.querySelector(".resume-pages-stack");
    if (!stack) return false;

    const clamped = Math.max(8, Math.min(54, px));
    try {
      document.execCommand("styleWithCSS", false, false);
    } catch {
      /* ignore */
    }
    document.execCommand("fontSize", false, "7");
    const fonts = stack.querySelectorAll('font[size="7"]');
    const created = [];
    fonts.forEach((f) => {
      const span = document.createElement("span");
      span.style.fontSize = `${clamped}px`;
      span.style.lineHeight = "1.28";
      // Remove conflicting inner inline fontSize so nested resizes work cleanly
      f.querySelectorAll("span[style*='font-size']").forEach((inner) => {
        inner.style.fontSize = "";
      });
      while (f.firstChild) span.appendChild(f.firstChild);
      f.parentNode.replaceChild(span, f);
      created.push(span);
    });

    if (created.length) {
      const next = document.createRange();
      next.setStartBefore(created[0]);
      next.setEndAfter(created[created.length - 1]);
      sel.removeAllRanges();
      sel.addRange(next);
      savedRangeRef.current = next.cloneRange();
      setSelInfo((prev) => ({ ...prev, active: true, size: clamped }));
      return true;
    }
    return false;
  };

  // Apply font-family ONLY to selected text if highlighted; otherwise update global document font
  const handleBodyFontChange = (fontName) => {
    loadGoogleFont(fontName);
    const sel = restoreSavedRange();
    const stack = canvasRef.current?.querySelector(".resume-pages-stack");
    if (sel && !sel.isCollapsed && stack) {
      const family = RESUME_FONTS.find((f) => f.name === fontName)?.family || `"${fontName}", sans-serif`;
      try {
        document.execCommand("styleWithCSS", false, false);
      } catch {
        /* ignore */
      }
      document.execCommand("fontName", false, "__ODNA_FONT__");
      const fonts = stack.querySelectorAll('font[face="__ODNA_FONT__"]');
      const created = [];
      fonts.forEach((f) => {
        const span = document.createElement("span");
        span.style.fontFamily = family;
        while (f.firstChild) span.appendChild(f.firstChild);
        f.parentNode.replaceChild(span, f);
        created.push(span);
      });
      if (created.length) {
        const next = document.createRange();
        next.setStartBefore(created[0]);
        next.setEndAfter(created[created.length - 1]);
        sel.removeAllRanges();
        sel.addRange(next);
        savedRangeRef.current = next.cloneRange();
        setSelInfo((prev) => ({ ...prev, active: true, font: fontName }));
        toast.success(`Applied ${fontName} to selected text`);
        return;
      }
    }
    setFontFamilyName(fontName);
  };

  const handleFontSizeStep = (delta) => {
    if (selInfo.active && savedRangeRef.current) {
      const base = selInfo.size || fontSize;
      const next = Math.max(8, Math.min(54, +(base + delta).toFixed(1)));
      if (applySelectionFontSize(next)) return;
    }
    setFontSize((s) => Math.max(9, Math.min(20, +(s + (delta > 0 ? 0.5 : -0.5)).toFixed(1))));
  };

  const handleFontSizeSelect = (val) => {
    const px = parseFloat(val);
    if (Number.isNaN(px)) return;
    if (selInfo.active && savedRangeRef.current) {
      if (applySelectionFontSize(px)) return;
    }
    setFontSize(Math.max(9, Math.min(20, px)));
  };

  const toggleHidden = (id) => {
    setHiddenSections((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleBreakAfter = (id) => {
    setManualBreaks((prev) => {
      if (prev.includes(id)) {
        toast.success("Page break removed");
        return prev.filter((x) => x !== id);
      }
      toast.success(`Page break added after ${SECTION_LABELS[id] || "section"}`);
      return [...prev, id];
    });
    setBreakMenuOpen(false);
  };

  const addCustomSection = (preset = null) => {
    const id = String(Date.now());
    setCustomSections((prev) => [
      ...prev,
      preset
        ? { ...preset, id }
        : {
            id,
            title: "Additional Information",
            body: "Click directly on this text to type, or highlight any word to make it Bold, Italic, Colored, or Highlighted.",
          },
    ]);
    toast.success(`Added "${preset ? preset.title : "Additional Information"}" section`);
  };

  const updateCustomSection = (id, patch) => {
    setCustomSections((prev) => prev.map((cs) => (cs.id === id ? { ...cs, ...patch } : cs)));
  };

  const removeCustomSection = (id) => {
    setCustomSections((prev) => prev.filter((cs) => cs.id !== id));
    setManualBreaks((prev) => prev.filter((b) => b !== `custom-${id}`));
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
      ...customSections.flatMap((cs) => ["", cs.title.toUpperCase(), cs.body]),
    ];
    navigator.clipboard?.writeText(lines.join("\n"));
    toast.success("ATS-friendly plain text copied");
  };

  const exportJson = () => {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            ...resume,
            summary,
            customSections,
            template,
            accent,
            paper,
            paperSize,
            margins,
            fontFamilyName,
            headingFontName,
            fontSize,
            lineHeight,
            letterSpacing,
          },
          null,
          2
        ),
      ],
      { type: "application/json" }
    );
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
      name: `${template.charAt(0).toUpperCase() + template.slice(1)} · ${docStats.pages}p · ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`,
      template,
      accent,
      paper,
      paperSize,
      margins,
      fontFamilyName,
      headingFontName,
      fontSize,
      lineHeight,
      letterSpacing,
      headingStyle,
      headingCase,
      skillsStyle,
      showPhoto,
      photoShape,
      showLinks,
      order,
      hiddenSections,
      manualBreaks,
      customSections,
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
    if (v.paperSize) setPaperSize(v.paperSize);
    if (v.margins) setMargins(v.margins);
    if (v.fontFamilyName) {
      loadGoogleFont(v.fontFamilyName);
      setFontFamilyName(v.fontFamilyName);
    }
    if (v.headingFontName) {
      loadGoogleFont(v.headingFontName);
      setHeadingFontName(v.headingFontName);
    }
    if (v.fontSize) setFontSize(v.fontSize);
    if (v.lineHeight) setLineHeight(v.lineHeight);
    if (typeof v.letterSpacing === "number") setLetterSpacing(v.letterSpacing);
    if (v.headingStyle) setHeadingStyle(v.headingStyle);
    if (v.headingCase) setHeadingCase(v.headingCase);
    if (v.skillsStyle) setSkillsStyle(v.skillsStyle);
    if (typeof v.showPhoto === "boolean") setShowPhoto(v.showPhoto);
    if (v.photoShape) setPhotoShape(v.photoShape);
    if (typeof v.showLinks === "boolean") setShowLinks(v.showLinks);
    setOrder(v.order || DEFAULT_ORDER);
    setHiddenSections(v.hiddenSections || []);
    setManualBreaks(v.manualBreaks || []);
    setCustomSections(v.customSections || []);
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
            <p>
              True multi-page {PAPER_SIZES[paperSize]?.label} editor with {RESUME_FONTS.length} fonts, inline Word-style formatting, 12 templates &amp; instant PDF export.
            </p>
          </div>
          <div className="row-inline" style={{ flexWrap: "wrap", gap: 8 }}>
            <button type="button" className="btn btn-outline btn-sm btn-3d" onClick={copyPlainText}>
              <span className="btn-3d-sheen" aria-hidden="true" />
              <span className="btn-3d-inner"><Copy size={13} /> ATS Text</span>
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
              Pages ({docStats.pages})
            </button>
          </div>
        </div>

        <div className="resume-studio-grid">
          <aside className={`resume-editor-panel no-print ${mobileTab !== "edit" ? "resume-panel-hidden" : ""}`}>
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
                    <span className="muted" style={{ fontSize: "0.7rem" }}>Multi-page</span>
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

                {/* Heading Font + Heading Style */}
                <div className="resume-control-group">
                  <span className="resume-control-label">Heading font ({RESUME_FONTS.length} styles)</span>
                  <FontPicker value={headingFontName} onChange={setHeadingFontName} label="Heading Font" />
                  <div className="form-grid" style={{ gap: 8, marginTop: 4 }}>
                    <select className="input" style={{ minHeight: 32, fontSize: "0.75rem" }} value={headingStyle} onChange={(e) => setHeadingStyle(e.target.value)} aria-label="Heading style">
                      <option value="line">Underline Rule</option>
                      <option value="bar">Left Accent Bar</option>
                      <option value="pill">Tinted Pill</option>
                      <option value="plain">Minimal Plain</option>
                    </select>
                    <select className="input" style={{ minHeight: 32, fontSize: "0.75rem" }} value={headingCase} onChange={(e) => setHeadingCase(e.target.value)} aria-label="Heading case">
                      <option value="upper">UPPERCASE</option>
                      <option value="title">Title Case</option>
                      <option value="normal">Sentence case</option>
                    </select>
                  </div>
                </div>

                {/* Optional Photo in Resume */}
                <div className="resume-control-group">
                  <div className="row-between">
                    <span className="resume-control-label">Resume photo (optional)</span>
                    <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.76rem", cursor: "pointer" }}>
                      <input type="checkbox" checked={showPhoto} onChange={(e) => setShowPhoto(e.target.checked)} />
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
                    <span className="resume-control-label">Sections (PB = page break)</span>
                    <button type="button" className="msg-action" onClick={() => { setOrder(DEFAULT_ORDER); setHiddenSections([]); setManualBreaks([]); }}>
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
                            hasBreakAfter={manualBreaks.includes(id)}
                            onToggleHidden={toggleHidden}
                            onToggleBreak={toggleBreakAfter}
                          />
                        ))}
                      </div>
                    </SortableContext>
                  </DndContext>
                </div>

                {/* Custom editable MS Word sections */}
                <div className="resume-control-group">
                  <div className="row-between">
                    <span className="resume-control-label">Custom sections ({customSections.length})</span>
                    <button type="button" className="msg-action" onClick={() => addCustomSection()}>
                      <FilePlus2 size={12} /> Add
                    </button>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                    {CUSTOM_SECTION_PRESETS.map((p) => (
                      <button key={p.title} type="button" className="res-preset-chip" onClick={() => addCustomSection(p)}>
                        + {p.title}
                      </button>
                    ))}
                  </div>
                  {customSections.map((cs) => (
                    <div key={cs.id} className="res-custom-editor">
                      <div className="row-between" style={{ gap: 6 }}>
                        <input
                          className="input"
                          style={{ minHeight: 30, fontSize: "0.78rem", fontWeight: 600 }}
                          value={cs.title}
                          onChange={(e) => updateCustomSection(cs.id, { title: e.target.value })}
                          placeholder="Section heading"
                        />
                        <button type="button" className="drag-handle" onClick={() => removeCustomSection(cs.id)} aria-label="Remove section">
                          <Trash2 size={13} />
                        </button>
                      </div>
                      <textarea
                        className="input"
                        style={{ minHeight: 62, fontSize: "0.76rem", padding: 8 }}
                        value={cs.body}
                        onChange={(e) => updateCustomSection(cs.id, { body: e.target.value })}
                        placeholder="Leave a blank line between paragraphs to flow across pages…"
                      />
                    </div>
                  ))}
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
                              <button key={m} type="button" className="dna-skill-chip gap" onClick={() => addKeywordToSkills(m)}>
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
            {/* Compact MS Word–style Formatting Ribbon Toolbar */}
            <div className="word-ribbon no-print" role="toolbar" aria-label="Document formatting toolbar">
              {/* Row 1: Undo/Redo, Font, Size, Style, Color, Align, Lists */}
              <div className="ribbon-row">
                <div className="ribbon-group">
                  <button type="button" className="ribbon-btn" title="Undo (Ctrl+Z)" onMouseDown={(e) => e.preventDefault()} onClick={() => execFormat("undo")}>
                    <Undo2 size={12} />
                  </button>
                  <button type="button" className="ribbon-btn" title="Redo (Ctrl+Y)" onMouseDown={(e) => e.preventDefault()} onClick={() => execFormat("redo")}>
                    <Redo2 size={12} />
                  </button>
                </div>

                <span className="ribbon-sep" />

                <FontPicker
                  value={selInfo.active && selInfo.font ? selInfo.font : fontFamilyName}
                  onChange={handleBodyFontChange}
                  label={selInfo.active ? "Selection Font" : "Body Font"}
                />

                <div
                  className={`ribbon-group ribbon-stepper ${selInfo.active ? "is-sel" : ""}`}
                  title={selInfo.active ? "Font size for SELECTED text (px)" : "Global body font size (px)"}
                >
                  <button
                    type="button"
                    className="ribbon-btn sm"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleFontSizeStep(-1)}
                    aria-label="Decrease font size"
                  >
                    <Minus size={11} />
                  </button>
                  <select
                    className="ribbon-size-select tabular-nums"
                    value={String(Math.round(selInfo.active && selInfo.size ? selInfo.size : fontSize))}
                    onMouseDown={(e) => e.stopPropagation()}
                    onChange={(e) => handleFontSizeSelect(e.target.value)}
                    aria-label="Font size in pixels"
                  >
                    {[8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20, 22, 24, 28, 32, 36, 42].map((sz) => (
                      <option key={sz} value={String(sz)}>{sz}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="ribbon-btn sm"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleFontSizeStep(1)}
                    aria-label="Increase font size"
                  >
                    <Plus size={11} />
                  </button>
                </div>

                {selInfo.active && (
                  <span className="ribbon-sel-badge" title="Changes apply only to your highlighted text">
                    Selected
                  </span>
                )}

                <span className="ribbon-sep" />

                <div className="ribbon-group">
                  <button type="button" className="ribbon-btn" title="Bold selected text (Ctrl+B)" onMouseDown={(e) => e.preventDefault()} onClick={() => execFormat("bold")}>
                    <Bold size={12} />
                  </button>
                  <button type="button" className="ribbon-btn" title="Italic selected text (Ctrl+I)" onMouseDown={(e) => e.preventDefault()} onClick={() => execFormat("italic")}>
                    <Italic size={12} />
                  </button>
                  <button type="button" className="ribbon-btn" title="Underline selected text (Ctrl+U)" onMouseDown={(e) => e.preventDefault()} onClick={() => execFormat("underline")}>
                    <Underline size={12} />
                  </button>
                  <button type="button" className="ribbon-btn" title="Strikethrough selected text" onMouseDown={(e) => e.preventDefault()} onClick={() => execFormat("strikeThrough")}>
                    <Strikethrough size={12} />
                  </button>
                </div>

                <span className="ribbon-sep" />

                <div className="ribbon-group">
                  <label className="ribbon-color-btn" title="Text color for selected text">
                    <span className="ribbon-a-glyph" style={{ borderBottomColor: textColor }}>A</span>
                    <input
                      type="color"
                      value={textColor}
                      onChange={(e) => {
                        setTextColor(e.target.value);
                        execFormat("foreColor", e.target.value);
                      }}
                    />
                  </label>
                  <label className="ribbon-color-btn" title="Highlight color for selected text">
                    <Highlighter size={12} style={{ color: highlightColor === "#ffffff" ? "inherit" : "#ca8a04" }} />
                    <input
                      type="color"
                      value={highlightColor}
                      onChange={(e) => {
                        setHighlightColor(e.target.value);
                        execFormat("hiliteColor", e.target.value);
                      }}
                    />
                  </label>
                </div>

                <span className="ribbon-sep" />

                <div className="ribbon-group">
                  <button type="button" className="ribbon-btn" title="Align Left" onMouseDown={(e) => e.preventDefault()} onClick={() => execFormat("justifyLeft")}>
                    <AlignLeft size={12} />
                  </button>
                  <button type="button" className="ribbon-btn" title="Align Center" onMouseDown={(e) => e.preventDefault()} onClick={() => execFormat("justifyCenter")}>
                    <AlignCenter size={12} />
                  </button>
                  <button type="button" className="ribbon-btn" title="Align Right" onMouseDown={(e) => e.preventDefault()} onClick={() => execFormat("justifyRight")}>
                    <AlignRight size={12} />
                  </button>
                  <button type="button" className="ribbon-btn" title="Justify" onMouseDown={(e) => e.preventDefault()} onClick={() => execFormat("justifyFull")}>
                    <AlignJustify size={12} />
                  </button>
                </div>

                <span className="ribbon-sep" />

                <div className="ribbon-group">
                  <button type="button" className="ribbon-btn" title="Bullet List" onMouseDown={(e) => e.preventDefault()} onClick={() => execFormat("insertUnorderedList")}>
                    <List size={12} />
                  </button>
                  <button type="button" className="ribbon-btn" title="Numbered List" onMouseDown={(e) => e.preventDefault()} onClick={() => execFormat("insertOrderedList")}>
                    <ListOrdered size={12} />
                  </button>
                  <button type="button" className="ribbon-btn" title="Clear formatting on selection" onMouseDown={(e) => e.preventDefault()} onClick={() => execFormat("removeFormat")}>
                    <RemoveFormatting size={12} />
                  </button>
                </div>
              </div>

              {/* Row 2: Page Size, Margins, Spacing, Page Break, Add Section, Auto-Fit Zoom */}
              <div className="ribbon-row secondary">
                <label className="ribbon-mini-field">
                  <span>Paper</span>
                  <select value={paperSize} onChange={(e) => setPaperSize(e.target.value)} aria-label="Paper size">
                    {Object.values(PAPER_SIZES).map((p) => (
                      <option key={p.id} value={p.id}>{p.label}</option>
                    ))}
                  </select>
                </label>

                <label className="ribbon-mini-field">
                  <span>Margin</span>
                  <select value={margins} onChange={(e) => setMargins(e.target.value)} aria-label="Margins">
                    {Object.values(MARGIN_PRESETS).map((m) => (
                      <option key={m.id} value={m.id}>{m.label}</option>
                    ))}
                  </select>
                </label>

                <label className="ribbon-mini-field">
                  <span>Line</span>
                  <select value={String(lineHeight)} onChange={(e) => setLineHeight(parseFloat(e.target.value))} aria-label="Line spacing">
                    <option value="1.15">1.15</option>
                    <option value="1.3">1.30</option>
                    <option value="1.48">1.48</option>
                    <option value="1.65">1.65</option>
                    <option value="1.85">1.85</option>
                  </select>
                </label>

                <label className="ribbon-mini-field">
                  <span>Track</span>
                  <select value={String(letterSpacing)} onChange={(e) => setLetterSpacing(parseFloat(e.target.value))} aria-label="Letter spacing">
                    <option value="-0.02">Tight</option>
                    <option value="0">Normal</option>
                    <option value="0.02">Wide</option>
                    <option value="0.05">Airy</option>
                  </select>
                </label>

                <div style={{ position: "relative" }}>
                  <button
                    type="button"
                    className="ribbon-action-pill"
                    onClick={() => setBreakMenuOpen((o) => !o)}
                  >
                    <SeparatorHorizontal size={12} /> Page Break
                  </button>
                  {breakMenuOpen && (
                    <div className="break-popover">
                      <span className="muted" style={{ fontSize: "0.7rem", fontWeight: 600, padding: "2px 6px" }}>
                        Start new page after:
                      </span>
                      {visibleOrder.map((k) => {
                        const active = manualBreaks.includes(k);
                        return (
                          <button
                            key={k}
                            type="button"
                            className={`break-popover-item ${active ? "active" : ""}`}
                            onClick={() => toggleBreakAfter(k)}
                          >
                            <span>{SECTION_LABELS[k]}</span>
                            {active ? <Check size={12} /> : <Plus size={12} />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <button type="button" className="ribbon-action-pill" onClick={() => addCustomSection()}>
                  <FilePlus2 size={12} /> Section
                </button>

                {(() => {
                  const pW = PAPER_SIZES[paperSize]?.w || 794;
                  const fitScale = Math.min(1, Math.max(0.42, canvasWidth / pW));
                  const effZoom = fitMode ? fitScale : zoom;
                  return (
                    <div className="ribbon-group" style={{ marginLeft: "auto" }}>
                      <button
                        type="button"
                        className="ribbon-btn sm"
                        onClick={() => {
                          setFitMode(false);
                          setZoom((z) => Math.max(0.45, +((fitMode ? effZoom : z) - 0.1).toFixed(2)));
                        }}
                        aria-label="Zoom out"
                      >
                        <ZoomOut size={12} />
                      </button>
                      <button
                        type="button"
                        className="ribbon-zoom-btn tabular-nums"
                        title="Click to auto-fit page width"
                        onClick={() => setFitMode(true)}
                      >
                        {fitMode ? `Fit ${Math.round(effZoom * 100)}%` : `${Math.round(effZoom * 100)}%`}
                      </button>
                      <button
                        type="button"
                        className="ribbon-btn sm"
                        onClick={() => {
                          setFitMode(false);
                          setZoom((z) => Math.min(1.25, +((fitMode ? effZoom : z) + 0.1).toFixed(2)));
                        }}
                        aria-label="Zoom in"
                      >
                        <ZoomIn size={12} />
                      </button>
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Physical Multi-Page Paper Canvas (auto-fit inside stage!) */}
            {(() => {
              const pW = PAPER_SIZES[paperSize]?.w || 794;
              const pH = PAPER_SIZES[paperSize]?.h || 1123;
              const fitScale = Math.min(1, Math.max(0.42, canvasWidth / pW));
              const effZoom = fitMode ? fitScale : zoom;
              const estTotalH = docStats.pages * (pH + 54) - 20;

              return (
                <>
                  <div className="resume-canvas-scroll" ref={canvasRef}>
                    <div
                      className="resume-scale-box"
                      style={{
                        width: `${Math.round(pW * effZoom)}px`,
                        minHeight: `${Math.round(estTotalH * effZoom)}px`,
                      }}
                    >
                      <div
                        className="resume-zoom-frame"
                        style={{
                          transform: `scale(${effZoom})`,
                          width: `${pW}px`,
                        }}
                      >
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={`${template}-${paper}-${paperSize}`}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                          >
                            <ResumePreview
                              data={resume}
                              template={template}
                              accent={accent}
                              fontFamilyName={fontFamilyName}
                              headingFontName={headingFontName}
                              fontSize={fontSize}
                              lineHeight={lineHeight}
                              letterSpacing={letterSpacing}
                              margins={margins}
                              paperSize={paperSize}
                              headingStyle={headingStyle}
                              headingCase={headingCase}
                              paper={paper}
                              skillsStyle={skillsStyle}
                              showLinks={showLinks}
                              showPhoto={showPhoto}
                              photo={photo}
                              photoShape={photoShape}
                              order={visibleOrder}
                              summary={summary}
                              customSections={customSections}
                              manualBreaks={manualBreaks}
                              onSummaryChange={setSummary}
                              onCustomSectionChange={updateCustomSection}
                              onRemoveManualBreak={(k) => toggleBreakAfter(k)}
                              onStatsChange={setDocStats}
                            />
                          </motion.div>
                        </AnimatePresence>
                      </div>
                    </div>
                  </div>

                  {/* MS Word–style Live Status Bar */}
                  <footer className="word-status-bar no-print">
                    <div className="row-inline" style={{ gap: 12, flexWrap: "wrap" }}>
                      <span><strong>{docStats.pages}</strong> {docStats.pages === 1 ? "page" : "pages"}</span>
                      <span><strong>{docStats.words}</strong> words</span>
                      <span><strong>{docStats.chars}</strong> chars</span>
                      <span className="status-hide-sm">{fontFamilyName} · {fontSize}px</span>
                    </div>
                    <div className="row-inline" style={{ gap: 10 }}>
                      <span className="status-hide-sm">{PAPER_SIZES[paperSize]?.label} · {MARGIN_PRESETS[margins]?.label}</span>
                      <span className="tabular-nums">{Math.round(effZoom * 100)}%</span>
                    </div>
                  </footer>
                </>
              );
            })()}
          </section>
        </div>
      </main>
    </>
  );
}
