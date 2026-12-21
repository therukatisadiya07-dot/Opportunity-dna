import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Check, Copy, MessageSquare, RotateCcw, Send, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import api from "../services/api";
import { opportunities as mockOpps } from "../mockData/opportunities";
import { student as mockStudent } from "../mockData/student";
import { analytics as mockAnalytics } from "../mockData/analytics";
import { daysLeft, formatDate } from "../utils/date";

const SUGGESTIONS = [
  "Best opportunities for me",
  "Upcoming deadlines",
  "Top skills I am missing",
  "Summarize my profile",
];

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

// Local context-aware responder derived strictly from actual student/opportunity records
function buildLocalAnswer(question, ctx) {
  const q = question.toLowerCase();
  const active = ctx.opps.filter((o) => daysLeft(o.deadline) >= 0 && (o.trust_score ?? 100) >= 40);

  if (q.includes("deadline") || q.includes("soon") || q.includes("when") || q.includes("urgent")) {
    const soon = [...active].sort((a, b) => new Date(a.deadline) - new Date(b.deadline)).slice(0, 3);
    if (!soon.length) return { text: "There are no active upcoming deadlines in your current listings.", links: [] };
    return {
      text: `Your ${soon.length} nearest active deadlines are listed below. Review readiness timelines before applying.`,
      links: soon.map((o) => ({
        id: o.opportunity_id,
        title: o.title,
        meta: `${daysLeft(o.deadline)} days left · ${formatDate(o.deadline)}`,
      })),
    };
  }

  if (q.includes("skill") || q.includes("gap") || q.includes("missing") || q.includes("learn")) {
    const gaps = [...(ctx.analytics.skill_gaps || [])].sort((a, b) => b.count - a.count).slice(0, 3);
    const lines = gaps.map((g, i) => `${i + 1}. ${g.skill} — needed in ${g.count} listing(s)${g.boost ? ` (+${g.boost}% avg match)` : ""}`);
    return {
      text: lines.length
        ? `Based on your current skill gap records, focus on these next:\n${lines.join("\n")}`
        : "No skill gaps recorded for your current profile.",
      links: [],
    };
  }

  if (q.includes("profile") || q.includes("summary") || q.includes("strength") || q.includes("cgpa")) {
    const s = ctx.student;
    return {
      text: `${s.full_name} — ${s.year || ""} ${s.branch || ""} at ${s.college || "your institution"}.\nCGPA: ${s.cgpa ?? "—"} · Goal: ${s.goal_profession || "Not set"}\nCurrent skills: ${(s.skills || []).join(", ") || "None listed"}\nOverall readiness score: ${ctx.analytics.readiness_score}%`,
      links: [],
    };
  }

  if (q.includes("best") || q.includes("match") || q.includes("opportunit") || q.includes("recommend") || q.includes("intern") || q.includes("scholar")) {
    const filtered = q.includes("intern")
      ? active.filter((o) => o.type === "Internships")
      : q.includes("scholar")
      ? active.filter((o) => o.type === "Scholarships")
      : active;
    const top = [...(filtered.length ? filtered : active)].sort((a, b) => b.match_score - a.match_score).slice(0, 3);
    return {
      text: `Here are the highest-matching active listings for your profile (${ctx.student.goal_profession || "current goals"}):`,
      links: top.map((o) => ({
        id: o.opportunity_id,
        title: o.title,
        meta: `${o.match_score}% match · ${o.organization}`,
      })),
    };
  }

  return {
    text: `I can inspect your current profile, active opportunities (${active.length} open), upcoming deadlines, and recorded skill gaps. Try one of the quick questions below.`,
    links: [],
  };
}

export default function CareerAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [usingDemo, setUsingDemo] = useState(true);
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "bot",
      text: "Ask about your best-matching opportunities, upcoming deadlines, skill gaps, or profile summary.",
      links: [],
      ts: Date.now(),
    },
  ]);

  const ctxRef = useRef({ opps: mockOpps, student: mockStudent, analytics: mockAnalytics });
  const listRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    Promise.allSettled([
      api.get("/match/me"),
      api.get("/students/me"),
      api.get("/analytics/me"),
    ]).then(([o, s, a]) => {
      if (!alive) return;
      const anyLive = o.status === "fulfilled" || s.status === "fulfilled" || a.status === "fulfilled";
      setUsingDemo(!anyLive);
      ctxRef.current = {
        opps: o.status === "fulfilled" && Array.isArray(o.value.data) ? o.value.data : mockOpps,
        student: s.status === "fulfilled" && s.value.data ? s.value.data : mockStudent,
        analytics: a.status === "fulfilled" && a.value.data ? a.value.data : mockAnalytics,
      };
    });
    return () => {
      alive = false;
    };
  }, [open]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, typing, open]);

  const send = async (textToSend) => {
    const clean = (textToSend ?? input).trim();
    if (!clean || typing) return;
    setInput("");
    const userMsg = { id: `u-${Date.now()}`, role: "user", text: clean, ts: Date.now() };
    setMessages((m) => [...m, userMsg]);
    setTyping(true);

    try {
      const { data } = await api.post("/assistant/chat", { message: clean });
      setUsingDemo(false);
      setMessages((m) => [
        ...m,
        {
          id: `b-${Date.now()}`,
          role: "bot",
          text: data.reply || data.message || "Received response.",
          links: data.opportunities || [],
          query: clean,
          ts: Date.now(),
        },
      ]);
    } catch {
      setUsingDemo(true);
      await new Promise((r) => setTimeout(r, 320));
      const answer = buildLocalAnswer(clean, ctxRef.current);
      setMessages((m) => [
        ...m,
        {
          id: `b-${Date.now()}`,
          role: "bot",
          text: answer.text,
          links: answer.links,
          query: clean,
          ts: Date.now(),
        },
      ]);
    } finally {
      setTyping(false);
    }
  };

  const copyText = (id, text) => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedId(id);
      toast.success("Response copied");
      setTimeout(() => setCopiedId(null), 1500);
    });
  };

  const clearChat = () => {
    setMessages([
      {
        id: `w-${Date.now()}`,
        role: "bot",
        text: "Conversation cleared. Ask about your opportunities, deadlines, or skill gaps.",
        links: [],
        ts: Date.now(),
      },
    ]);
  };

  return (
    <div className="no-print">
      <AnimatePresence>
        {!open && (
          <motion.button
            type="button"
            className="assistant-fab"
            onClick={() => setOpen(true)}
            aria-label="Open Career Assistant"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <MessageSquare size={16} strokeWidth={1.8} />
            <span>Assistant</span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.aside
            className="assistant-panel"
            role="dialog"
            aria-label="Career Assistant"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="assistant-head">
              <div>
                <h2 style={{ fontSize: "0.95rem" }}>Career Assistant</h2>
                <p className="muted" style={{ fontSize: "0.74rem" }}>Context-aware workspace guide</p>
              </div>
              <div style={{ display: "flex", gap: 4 }}>
                <button type="button" className="icon-btn compact" onClick={clearChat} title="Clear conversation" aria-label="Clear conversation">
                  <Trash2 size={14} />
                </button>
                <button type="button" className="icon-btn compact" onClick={() => setOpen(false)} title="Close assistant" aria-label="Close assistant">
                  <X size={15} />
                </button>
              </div>
            </div>

            {usingDemo && (
              <div className="assistant-demo-bar">
                Demo mode · answers are derived strictly from your local profile and active listings.
              </div>
            )}

            <div className="assistant-messages" ref={listRef}>
              {messages.map((m) => (
                <div key={m.id} className={`msg-row ${m.role}`}>
                  <div className="msg-bubble">{m.text}</div>
                  {m.links?.length > 0 && (
                    <div className="msg-links">
                      {m.links.map((lk) => (
                        <Link
                          key={lk.id}
                          to={`/opportunity/${lk.id}`}
                          className="msg-link-card"
                          onClick={() => setOpen(false)}
                        >
                          <span style={{ minWidth: 0 }}>
                            <strong style={{ display: "block", fontSize: "0.8rem", fontWeight: 600 }}>{lk.title}</strong>
                            <span className="muted" style={{ fontSize: "0.72rem" }}>{lk.meta}</span>
                          </span>
                          <ArrowUpRight size={14} style={{ color: "var(--primary)", flexShrink: 0 }} />
                        </Link>
                      ))}
                    </div>
                  )}
                  <div className="msg-meta">
                    <span className="tabular-nums">{formatTime(m.ts)}</span>
                    {m.role === "bot" && (
                      <>
                        <button type="button" className="msg-action" onClick={() => copyText(m.id, m.text)}>
                          {copiedId === m.id ? <Check size={11} /> : <Copy size={11} />}
                          {copiedId === m.id ? "Copied" : "Copy"}
                        </button>
                        {m.query && (
                          <button type="button" className="msg-action" onClick={() => send(m.query)}>
                            <RotateCcw size={11} />
                            Retry
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              ))}

              {typing && (
                <div className="msg-row bot">
                  <div className="msg-bubble muted">Checking your profile and listings…</div>
                </div>
              )}
            </div>

            <div className="assistant-suggestions">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" onClick={() => send(s)}>
                  {s}
                </button>
              ))}
            </div>

            <form
              className="assistant-input-row"
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
            >
              <input
                className="input"
                style={{ minHeight: 38, fontSize: "0.85rem" }}
                placeholder="Ask about deadlines, matches, or skills…"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                aria-label="Message career assistant"
              />
              <button type="submit" className="btn btn-primary btn-sm" style={{ minHeight: 38 }} disabled={!input.trim() || typing} aria-label="Send message">
                <Send size={14} />
              </button>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
