import { Link } from "react-router-dom";
import { ArrowUpRight, Bookmark } from "lucide-react";
import { toast } from "sonner";
import MatchScoreBadge from "./MatchScoreBadge";
import TrustBadge from "./TrustBadge";
import SkillTag from "./SkillTag";
import { SpotlightCard } from "./MotionPrimitives";
import { daysLeft, formatDate } from "../utils/date";
import { setOpportunityStatus, toggleSavedId } from "../utils/storage";

function eligibilitySummary(checks = []) {
  if (!checks.length) return null;
  if (checks.some((c) => c.status === "fail")) return { label: "Ineligible", cls: "bad" };
  if (checks.some((c) => c.status === "warn")) return { label: "Check requirements", cls: "warn" };
  return { label: "Eligible", cls: "good" };
}

export default function OpportunityCard({ opp, layout = "grid", saved = false, status = "none" }) {
  const left = daysLeft(opp.deadline);
  const expired = left < 0;
  const soon = !expired && left <= 7;
  const elig = eligibilitySummary(opp.eligibility);

  const onSave = (e) => {
    e.preventDefault();
    const nowSaved = toggleSavedId(opp.opportunity_id);
    toast.success(nowSaved ? "Saved to your shortlist" : "Removed from saved");
  };

  const onStatus = (e) => {
    const val = e.target.value;
    setOpportunityStatus(opp.opportunity_id, val);
    toast.success(val === "none" ? "Status cleared" : `Marked as ${val === "applied" ? "Applied" : "Preparing"}`);
  };

  if (layout === "list") {
    return (
      <article className="opp-row" style={{ opacity: expired ? 0.65 : 1 }}>
        <div style={{ minWidth: 0 }}>
          <div className="meta-line" style={{ marginBottom: 3 }}>
            <span>{opp.type}</span>
            <span className="meta-sep" aria-hidden="true">·</span>
            <span>{opp.organization}</span>
            {opp.location && (
              <>
                <span className="meta-sep" aria-hidden="true">·</span>
                <span>{opp.location}</span>
              </>
            )}
            {elig && (
              <>
                <span className="meta-sep" aria-hidden="true">·</span>
                <span className={`badge ${elig.cls}`}>{elig.label}</span>
              </>
            )}
          </div>
          <h3 className="opp-card-title" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            <Link to={`/opportunity/${opp.opportunity_id}`}>{opp.title}</Link>
          </h3>
        </div>
        <div>{opp.trust_score !== undefined && <TrustBadge score={opp.trust_score} label={opp.trust_label} />}</div>
        <div><MatchScoreBadge score={opp.match_score} /></div>
        <div className="muted tabular-nums" style={{ fontSize: "0.78rem", color: expired ? "var(--muted)" : soon ? "var(--bad)" : "var(--muted)" }}>
          {expired ? "Expired" : `${left}d left`}
        </div>
        <div className="row-inline" style={{ gap: 6 }}>
          <button
            type="button"
            className={`save-icon-btn ${saved ? "saved" : ""}`}
            onClick={onSave}
            aria-label={saved ? "Remove bookmark" : "Save opportunity"}
            aria-pressed={saved}
            title={saved ? "Saved" : "Save"}
          >
            <Bookmark size={14} fill={saved ? "currentColor" : "none"} />
          </button>
          <Link className="btn btn-outline btn-sm" to={`/opportunity/${opp.opportunity_id}`}>
            View
            <ArrowUpRight size={13} aria-hidden="true" />
          </Link>
        </div>
      </article>
    );
  }

  return (
    <SpotlightCard
      as="article"
      className="opp-card"
      style={{ opacity: expired ? 0.68 : 1 }}
    >
      <div className="opp-card-top">
        <span className="meta-line">
          <span>{opp.type}</span>
          {opp.location && (
            <>
              <span className="meta-sep" aria-hidden="true">·</span>
              <span>{opp.location}</span>
            </>
          )}
        </span>
        <div className="row-inline" style={{ gap: 8 }}>
          <MatchScoreBadge score={opp.match_score} />
          <button
            type="button"
            className={`save-icon-btn ${saved ? "saved" : ""}`}
            onClick={onSave}
            aria-label={saved ? "Remove bookmark" : "Save opportunity"}
            aria-pressed={saved}
            title={saved ? "Saved" : "Save"}
          >
            <Bookmark size={14} fill={saved ? "currentColor" : "none"} />
          </button>
        </div>
      </div>

      <div>
        <h3 className="opp-card-title">
          <Link to={`/opportunity/${opp.opportunity_id}`}>{opp.title}</Link>
        </h3>
        <div className="meta-line" style={{ marginTop: 6 }}>
          <strong style={{ color: "var(--text-secondary)", fontWeight: 500 }}>{opp.organization}</strong>
          {opp.trust_score !== undefined && (
            <>
              <span className="meta-sep" aria-hidden="true">·</span>
              <TrustBadge score={opp.trust_score} label={opp.trust_label} />
            </>
          )}
          {elig && (
            <>
              <span className="meta-sep" aria-hidden="true">·</span>
              <span className={`badge ${elig.cls}`}>{elig.label}</span>
            </>
          )}
        </div>
      </div>

      <div>
        <div className="muted" style={{ fontSize: "0.74rem", marginBottom: 6 }}>
          {opp.missing_skills.length ? "Top missing skills" : "Skill readiness"}
        </div>
        <div className="tags">
          {opp.missing_skills.length ? (
            opp.missing_skills.slice(0, 3).map((s) => <SkillTag key={s} name={s} variant="miss" />)
          ) : (
            <span style={{ fontSize: "0.8rem", color: "var(--good)" }}>All listed skills matched</span>
          )}
        </div>
      </div>

      <div className="opp-card-foot">
        <div className="row-inline" style={{ gap: 8, flexWrap: "wrap" }}>
          <span className="muted tabular-nums" style={{ fontSize: "0.76rem", color: expired ? "var(--bad)" : soon ? "var(--bad)" : "var(--muted)" }}>
            {expired ? `Expired ${formatDate(opp.deadline)}` : `Due ${formatDate(opp.deadline)}${soon ? ` (${left}d)` : ""}`}
          </span>
          <select
            className={`status-select ${status}`}
            aria-label={`Application status for ${opp.title}`}
            value={status}
            onChange={onStatus}
          >
            <option value="none">Not started</option>
            <option value="preparing">Preparing</option>
            <option value="applied">Applied</option>
          </select>
        </div>
        <Link className="btn btn-outline btn-sm" to={`/opportunity/${opp.opportunity_id}`}>
          Details
          <ArrowUpRight size={13} aria-hidden="true" />
        </Link>
      </div>
    </SpotlightCard>
  );
}
