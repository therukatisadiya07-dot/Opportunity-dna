import { Link } from "react-router-dom";
import MatchScoreBadge from "./MatchScoreBadge";
import TrustBadge from "./TrustBadge";
import SkillTag from "./SkillTag";
import { formatDate } from "../utils/date";

export default function OpportunityCard({ opp }) {
  return (
    <article className="card opp-card">
      <header>
        <span className="badge type">{opp.type}</span>
        <MatchScoreBadge score={opp.match_score} />
      </header>
      <div>
        <h3>{opp.title}</h3>
        <p className="muted">{opp.organization}</p>
      </div>
      {opp.trust_score !== undefined && <div><TrustBadge score={opp.trust_score} label={opp.trust_label} /></div>}
      <div>
        <p className="label">TOP MISSING SKILLS</p>
        <div className="tags" style={{ marginTop: 6 }}>
          {opp.missing_skills.length
            ? opp.missing_skills.slice(0, 3).map((s) => <SkillTag key={s} name={s} variant="miss" />)
            : <span className="muted">None. You are ready.</span>}
        </div>
      </div>
      <footer>
        <span className="muted">Deadline: {formatDate(opp.deadline)}</span>
        <Link className="btn btn-primary" to={`/opportunity/${opp.opportunity_id}`}>View details</Link>
      </footer>
    </article>
  );
}
