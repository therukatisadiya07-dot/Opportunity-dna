import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import MatchScoreBadge from "./MatchScoreBadge";
import TrustBadge from "./TrustBadge";
import SkillTag from "./SkillTag";
import { SpotlightCard } from "./MotionPrimitives";
import { daysLeft, formatDate } from "../utils/date";

function eligibilitySummary(checks = []) {
  if (!checks.length) return null;
  if (checks.some((c) => c.status === "fail")) return { label: "Ineligible", cls: "bad" };
  if (checks.some((c) => c.status === "warn")) return { label: "Check requirements", cls: "warn" };
  return { label: "Eligible", cls: "good" };
}

export default function OpportunityCard({ opp, layout = "grid" }) {
  const left = daysLeft(opp.deadline);
  const expired = left < 0;
  const soon = !expired && left <= 7;
  const elig = eligibilitySummary(opp.eligibility);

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
        <Link className="btn btn-outline btn-sm" to={`/opportunity/${opp.opportunity_id}`}>
          View
          <ArrowUpRight size={13} aria-hidden="true" />
        </Link>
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
        <MatchScoreBadge score={opp.match_score} />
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
        <span className="muted tabular-nums" style={{ fontSize: "0.78rem", color: expired ? "var(--bad)" : soon ? "var(--bad)" : "var(--muted)" }}>
          {expired ? `Expired ${formatDate(opp.deadline)}` : `Due ${formatDate(opp.deadline)}${soon ? ` (${left}d)` : ""}`}
        </span>
        <Link className="btn btn-outline btn-sm" to={`/opportunity/${opp.opportunity_id}`}>
          Details
          <ArrowUpRight size={13} aria-hidden="true" />
        </Link>
      </div>
    </SpotlightCard>
  );
}
