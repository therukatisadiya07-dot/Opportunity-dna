import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AlertCircle, ArrowLeft, ArrowUpRight, Bookmark, CheckCircle2, XCircle } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import Navbar from "../components/Navbar";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import SkillTag from "../components/SkillTag";
import MatchScoreBadge from "../components/MatchScoreBadge";
import ReportModal from "../components/ReportModal";
import TrustBadge from "../components/TrustBadge";
import useFetch from "../hooks/useFetch";
import api from "../services/api";
import { opportunities } from "../mockData/opportunities";
import { student as mockStudent } from "../mockData/student";
import { daysLeft, formatDate } from "../utils/date";
import {
  enrichOpportunityWithSkills,
  mergeProfile,
  readSavedIds,
  readStatuses,
  setOpportunityStatus,
  toggleSavedId,
} from "../utils/storage";

function StatusIcon({ status }) {
  if (status === "pass") return <CheckCircle2 size={16} className="ok" aria-label="Met" />;
  if (status === "warn") return <AlertCircle size={16} className="warnic" aria-label="Review" />;
  return <XCircle size={16} className="failic" aria-label="Not met" />;
}

function readiness(learnDays, left) {
  if (learnDays === 0) return { cls: "good", text: "You already have the required skills. Ready to apply." };
  if (left < 0) return { cls: "bad", text: "This application deadline has passed." };
  if (left < learnDays) return { cls: "bad", text: `Not enough time: ${learnDays} days of preparation needed, ${left} days left.` };
  if (left <= learnDays + 3) return { cls: "warn", text: `Tight schedule: ${learnDays} days of preparation needed, ${left} days left.` };
  return { cls: "good", text: `Achievable timeline: ${learnDays} days of preparation needed, ${left} days left.` };
}

export default function OpportunityDetail({ onOpenSearch }) {
  const { id } = useParams();
  const { data: opp, loading, error, refetch } = useFetch(
    () => api.get(`/opportunities/${id}`).then((r) => r.data),
    () => opportunities.find((o) => String(o.opportunity_id) === id),
    [id]
  );
  const [modal, setModal] = useState(false);
  const [done, setDone] = useState(false);
  const [report, setReport] = useState(false);
  const [savedIds, setSavedIds] = useState(readSavedIds);
  const [statuses, setStatuses] = useState(readStatuses);

  if (loading) return <><Navbar onOpenSearch={onOpenSearch} /><Loader /></>;
  if (error || !opp) {
    return (
      <>
        <Navbar onOpenSearch={onOpenSearch} />
        <main className="container">
          <ErrorMessage message="We could not find this opportunity." onRetry={error ? refetch : undefined} />
          <Link to="/dashboard" className="btn btn-outline btn-sm" style={{ marginTop: 14 }}>
            <ArrowLeft size={14} /> Back to Dashboard
          </Link>
        </main>
      </>
    );
  }

  const profileSkills = mergeProfile(mockStudent).skills || [];
  const viewOpp = enrichOpportunityWithSkills(opp, profileSkills);
  const left = daysLeft(viewOpp.deadline);
  const learnDays = (viewOpp.readiness_plan || []).reduce((n, s) => n + s.days, 0);
  const status = readiness(learnDays, left);
  const isSaved = savedIds.includes(String(viewOpp.opportunity_id));
  const appStatus = statuses[String(viewOpp.opportunity_id)] || "none";

  return (
    <>
      <Navbar onOpenSearch={onOpenSearch} />
      <main className="container">
        <Link to="/dashboard" className="btn btn-ghost btn-sm" style={{ marginLeft: -10 }}>
          <ArrowLeft size={14} aria-hidden="true" />
          Back to Dashboard
        </Link>

        <motion.section
          className="detail-hero"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="row-between">
            <div className="meta-line">
              <span>{opp.type}</span>
              {opp.trust_score !== undefined && (
                <>
                  <span className="meta-sep" aria-hidden="true">·</span>
                  <TrustBadge score={opp.trust_score} label={opp.trust_label} />
                </>
              )}
            </div>
            <MatchScoreBadge score={viewOpp.match_score} />
          </div>

          <h1>{opp.title}</h1>
          <div className="meta-line" style={{ marginTop: 10, fontSize: "0.9rem" }}>
            <strong style={{ color: "var(--text)", fontWeight: 500 }}>{opp.organization}</strong>
            {opp.location && (
              <>
                <span className="meta-sep" aria-hidden="true">·</span>
                <span>{opp.location}</span>
              </>
            )}
            {opp.stipend && (
              <>
                <span className="meta-sep" aria-hidden="true">·</span>
                <span>{opp.stipend}</span>
              </>
            )}
          </div>
          <p className="text-secondary" style={{ marginTop: 16, maxWidth: "70ch", lineHeight: 1.65 }}>
            {opp.description}
          </p>

          <div className="detail-actions">
            <div>
              <div style={{ fontSize: "0.875rem", fontWeight: 600 }}>
                Deadline: <span className="tabular-nums">{formatDate(opp.deadline)}</span>
              </div>
              <p className="muted" style={{ color: left >= 0 && left <= 7 ? "var(--bad)" : "var(--muted)" }}>
                {left >= 0 ? `${left} days remaining` : "Closed"}
              </p>
            </div>
            <div className="row-inline" style={{ flexWrap: "wrap" }}>
              <button
                type="button"
                className={`save-icon-btn ${isSaved ? "saved" : ""}`}
                style={{ width: 38, height: 38 }}
                aria-label={isSaved ? "Remove bookmark" : "Save opportunity"}
                aria-pressed={isSaved}
                onClick={() => {
                  const nowSaved = toggleSavedId(opp.opportunity_id);
                  setSavedIds(readSavedIds());
                  toast.success(nowSaved ? "Saved to your shortlist" : "Removed from saved");
                }}
              >
                <Bookmark size={16} fill={isSaved ? "currentColor" : "none"} />
              </button>
              <select
                className={`status-select ${appStatus}`}
                style={{ height: 38, fontSize: "0.82rem", padding: "0 12px" }}
                value={appStatus}
                aria-label="Application status"
                onChange={(e) => {
                  setStatuses(setOpportunityStatus(opp.opportunity_id, e.target.value));
                  toast.success(
                    e.target.value === "none"
                      ? "Status cleared"
                      : `Marked as ${e.target.value === "applied" ? "Applied" : "Preparing"}`
                  );
                }}
              >
                <option value="none">Not started</option>
                <option value="preparing">Preparing</option>
                <option value="applied">Applied</option>
              </select>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setModal(true)}
                disabled={done}
              >
                {done ? "Completed" : "Mark as completed"}
              </button>
              <a
                className="btn btn-primary"
                href={opp.apply_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Apply now
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>

          {done && (
            <div className="success" style={{ marginTop: 16 }}>
              Saved. Your achievement is ready to add to your resume.{" "}
              <Link to="/resume" style={{ textDecoration: "underline", color: "inherit", fontWeight: 600 }}>
                Open Resume Studio
              </Link>
            </div>
          )}
        </motion.section>

        <div className="detail-grid">
          <div className="stack-lg">
            <section className="surface-card stack">
              <h2>Readiness timeline</h2>
              <div className={`status-banner ${status.cls}`}>{status.text}</div>
              <div>
                {(opp.readiness_plan || []).map((s, i) => (
                  <div className="step-row" key={i}>
                    <div className="step-row-head">
                      <strong style={{ fontSize: "0.92rem" }}>{i + 1}. {s.title}</strong>
                      <span className="tabular-nums muted" style={{ fontSize: "0.78rem" }}>{s.days} days</span>
                    </div>
                    <p className="muted">{s.detail}</p>
                  </div>
                ))}
                {!opp.readiness_plan?.length && <p className="muted">No additional preparation steps listed.</p>}
              </div>
            </section>

            {opp.resources?.length > 0 && (
              <section className="surface-card stack">
                <h2>Learning resources</h2>
                <div>
                  {opp.resources.map((r, i) => (
                    <div className="resource-row" key={i}>
                      <div>
                        <strong style={{ display: "block", fontSize: "0.9rem" }}>{r.title}</strong>
                        <span className="muted" style={{ fontSize: "0.78rem" }}>
                          {r.skill} · {r.platform} · {r.duration}
                        </span>
                      </div>
                      <a
                        className="btn btn-outline btn-sm"
                        href={r.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Open
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </a>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          <div className="stack-lg">
            <section className="surface-card stack">
              <h2>Skill comparison</h2>
              <div>
                <p className="muted" style={{ fontSize: "0.78rem", marginBottom: 8 }}>Matched skills ({viewOpp.matched_skills.length})</p>
                <div className="tags">
                  {viewOpp.matched_skills.map((s) => <SkillTag key={s} name={s} />)}
                </div>
              </div>
              <hr className="divider" />
              <div>
                <p className="muted" style={{ fontSize: "0.78rem", marginBottom: 8 }}>Missing skills ({viewOpp.missing_skills.length})</p>
                <div className="tags">
                  {viewOpp.missing_skills.length ? (
                    viewOpp.missing_skills.map((s) => <SkillTag key={s} name={s} variant="miss" />)
                  ) : (
                    <span className="muted">None recorded</span>
                  )}
                </div>
              </div>
            </section>

            <section className="surface-card stack">
              <h2>Eligibility checks</h2>
              <ul className="checks">
                {(opp.eligibility || []).map((c, i) => (
                  <li key={i}>
                    <StatusIcon status={c.status} />
                    <span>{c.label}</span>
                  </li>
                ))}
              </ul>
            </section>

            {opp.trust_score !== undefined && (
              <section className="surface-card stack">
                <div className="row-between">
                  <h2>Trust assessment</h2>
                  <TrustBadge score={opp.trust_score} label={opp.trust_label} />
                </div>
                <ul className="checks">
                  {(opp.trust_reasons || []).map((r, i) => (
                    <li key={i}>
                      <CheckCircle2 size={15} className="ok" aria-hidden="true" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
                <p className="muted" style={{ fontSize: "0.78rem" }}>
                  Automated signal. Always verify independently before sharing personal documents or paying fees.
                </p>
                <div>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setReport(true)}>
                    Report this listing
                  </button>
                </div>
              </section>
            )}
          </div>
        </div>
      </main>

      <AnimatePresence>
        {report && <ReportModal id={opp.opportunity_id} onClose={() => setReport(false)} />}
        {modal && (
          <CompleteModal
            id={opp.opportunity_id}
            onClose={() => setModal(false)}
            onDone={() => {
              setModal(false);
              setDone(true);
              toast.success("Opportunity marked as completed");
            }}
          />
        )}
      </AnimatePresence>
    </>
  );
}

function CompleteModal({ id, onClose, onDone }) {
  const [file, setFile] = useState(null);
  const [notes, setNotes] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (file && file.size > 5 * 1024 * 1024) return setErr("Certificate must be under 5 MB.");
    setSaving(true);
    const body = new FormData();
    if (file) body.append("certificate", file);
    body.append("notes", notes);
    try {
      await api.post(`/opportunities/${id}/complete`, body);
    } catch (error) {
      if (error.response) {
        setErr("Could not save. Please try again.");
        setSaving(false);
        return;
      }
    }
    onDone();
  };

  return (
    <motion.div
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Mark as completed"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.form
        className="modal"
        onSubmit={submit}
        initial={{ opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 6 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      >
        <h2>Mark as completed</h2>
        {err && <div className="alert" role="alert">{err}</div>}
        <div className="field">
          <label htmlFor="cert">Certificate (PDF or image, max 5 MB)</label>
          <input id="cert" type="file" accept=".pdf,image/*" onChange={(e) => setFile(e.target.files[0])} style={{ paddingTop: 7 }} />
        </div>
        <div className="field">
          <label htmlFor="notes">Notes</label>
          <textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="What did you build or learn?" />
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={saving}>{saving ? "Saving…" : "Save"}</button>
        </div>
      </motion.form>
    </motion.div>
  );
}
