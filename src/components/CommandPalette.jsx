import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Clock,
  Compass,
  FileText,
  Home,
  LayoutDashboard,
  Search,
  User,
  X,
} from "lucide-react";
import { opportunities as mockOpps } from "../mockData/opportunities";
import { daysLeft } from "../utils/date";
import api from "../services/api";

const RECENT_KEY = "odna_recent_searches";

const NAV_ITEMS = [
  { id: "nav-dash", label: "Dashboard", sub: "Discover & filter active opportunities", path: "/dashboard", icon: LayoutDashboard, group: "Navigation" },
  { id: "nav-analytics", label: "Analytics", sub: "Readiness score, skill gaps & growth", path: "/analytics", icon: BarChart3, group: "Navigation" },
  { id: "nav-guidance", label: "Guidance", sub: "Career roadmap & role suggestions", path: "/guidance", icon: Compass, group: "Navigation" },
  { id: "nav-resume", label: "Resume Studio", sub: "A4 editor, templates & ATS check", path: "/resume", icon: FileText, group: "Navigation" },
  { id: "nav-profile", label: "Student Profile", sub: "Skills, projects, certificates & CGPA", path: "/profile", icon: User, group: "Navigation" },
  { id: "nav-home", label: "Overview Home", sub: "Return to the OpportunityDNA landing page", path: "/", icon: Home, group: "Navigation" },
];

const CATS = ["All", "Opportunities", "Navigation"];

function Highlight({ text, query }) {
  const q = query.trim();
  if (!q) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="cmd-highlight">{text.slice(idx, idx + q.length)}</mark>
      {text.slice(idx + q.length)}
    </>
  );
}

function readRecents() {
  try {
    const raw = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    return Array.isArray(raw) ? raw.slice(0, 5) : [];
  } catch {
    return [];
  }
}

export default function CommandPalette({ open, onClose }) {
  const navigate = useNavigate();
  const inputRef = useRef(null);

  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("All");
  const [selected, setSelected] = useState(0);
  const [opps, setOpps] = useState(mockOpps);
  const [loading, setLoading] = useState(false);
  const [recents, setRecents] = useState(readRecents);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setSelected(0);
    setRecents(readRecents());
    const timer = setTimeout(() => inputRef.current?.focus(), 20);

    let alive = true;
    setLoading(true);
    api
      .get("/match/me")
      .then((r) => alive && Array.isArray(r.data) && setOpps(r.data))
      .catch(() => alive && setOpps(mockOpps))
      .finally(() => alive && setLoading(false));

    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [open]);

  const saveRecent = (label) => {
    const next = [label, ...recents.filter((r) => r !== label)].slice(0, 5);
    setRecents(next);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = [];

    if (cat === "All" || cat === "Opportunities") {
      const oppMatches = opps
        .filter((o) => daysLeft(o.deadline) >= 0)
        .filter((o) => !q || `${o.title} ${o.organization} ${o.type} ${(o.missing_skills || []).join(" ")}`.toLowerCase().includes(q))
        .slice(0, 8)
        .map((o) => ({
          id: `opp-${o.opportunity_id}`,
          group: "Opportunities",
          label: o.title,
          sub: `${o.organization} · ${o.type} · ${o.match_score}% match`,
          icon: Briefcase,
          action: () => {
            saveRecent(o.title);
            navigate(`/opportunity/${o.opportunity_id}`);
            onClose();
          },
        }));
      list.push(...oppMatches);
    }

    if (cat === "All" || cat === "Navigation") {
      const navMatches = NAV_ITEMS.filter((n) => !q || `${n.label} ${n.sub}`.toLowerCase().includes(q)).map((n) => ({
        ...n,
        action: () => {
          navigate(n.path);
          onClose();
        },
      }));
      list.push(...navMatches);
    }

    return list;
  }, [opps, query, cat]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setSelected(0);
  }, [query, cat]);

  const onKeyDown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelected((s) => (results.length ? (s + 1) % results.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelected((s) => (results.length ? (s - 1 + results.length) % results.length : 0));
    } else if (e.key === "Enter" && results[selected]) {
      e.preventDefault();
      results[selected].action();
    }
  };

  // Group items preserving order
  const grouped = useMemo(() => {
    const map = new Map();
    results.forEach((item, idx) => {
      if (!map.has(item.group)) map.set(item.group, []);
      map.get(item.group).push({ ...item, _idx: idx });
    });
    return Array.from(map.entries());
  }, [results]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="cmd-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            className="cmd-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onKeyDown={onKeyDown}
          >
            <div className="cmd-input-row">
              <Search size={17} style={{ color: "var(--muted)", flexShrink: 0 }} aria-hidden="true" />
              <input
                ref={inputRef}
                className="cmd-input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search opportunities, pages, or skills…"
                aria-label="Search command palette"
              />
              {query && (
                <button type="button" className="btn-ghost btn-sm" onClick={() => setQuery("")} aria-label="Clear search">
                  <X size={14} />
                </button>
              )}
              <span className="kbd">Esc</span>
            </div>

            <div className="cmd-cats" role="tablist" aria-label="Filter results">
              {CATS.map((c) => (
                <button
                  key={c}
                  type="button"
                  role="tab"
                  aria-selected={cat === c}
                  className={`chip ${cat === c ? "active" : ""}`}
                  onClick={() => setCat(c)}
                >
                  {c}
                </button>
              ))}
            </div>

            <div className="cmd-list" role="listbox">
              {!query && recents.length > 0 && cat === "All" && (
                <div style={{ marginBottom: 6 }}>
                  <div className="cmd-group-label">Recent</div>
                  {recents.map((r) => (
                    <button
                      key={r}
                      type="button"
                      className="cmd-item"
                      onClick={() => setQuery(r)}
                    >
                      <span className="cmd-item-main">
                        <Clock size={14} style={{ color: "var(--muted)", flexShrink: 0 }} />
                        <span className="cmd-item-title">{r}</span>
                      </span>
                      <span className="cmd-item-sub">Search again</span>
                    </button>
                  ))}
                </div>
              )}

              {loading && (
                <div className="muted" style={{ padding: "8px 12px", fontSize: "0.78rem" }}>
                  Refreshing listings…
                </div>
              )}

              {grouped.map(([group, items]) => (
                <div key={group}>
                  <div className="cmd-group-label">{group}</div>
                  {items.map((item) => {
                    const Icon = item.icon;
                    const isSel = item._idx === selected;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="option"
                        aria-selected={isSel}
                        className={`cmd-item ${isSel ? "selected" : ""}`}
                        onMouseEnter={() => setSelected(item._idx)}
                        onClick={item.action}
                      >
                        <span className="cmd-item-main">
                          <Icon size={15} style={{ color: isSel ? "var(--primary)" : "var(--muted)", flexShrink: 0 }} />
                          <span style={{ minWidth: 0 }}>
                            <div className="cmd-item-title">
                              <Highlight text={item.label} query={query} />
                            </div>
                            <div className="cmd-item-sub">
                              <Highlight text={item.sub} query={query} />
                            </div>
                          </span>
                        </span>
                        <ArrowRight size={13} style={{ color: "var(--muted)", flexShrink: 0 }} />
                      </button>
                    );
                  })}
                </div>
              ))}

              {!results.length && (
                <div style={{ padding: "32px 16px", textAlign: "center" }}>
                  <p style={{ fontWeight: 500, marginBottom: 4 }}>No matches for &ldquo;{query}&rdquo;</p>
                  <p className="muted">Try searching for an opportunity title, page, or skill name.</p>
                </div>
              )}
            </div>

            <div className="cmd-footer">
              <span><span className="kbd">↑</span> <span className="kbd">↓</span> navigate · <span className="kbd">Enter</span> open</span>
              <span>{results.length} results</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
