import { Link } from "react-router-dom";
import { daysLeft, formatDate } from "../utils/date";

export default function DeadlineItem({ opp }) {
  const left = daysLeft(opp.deadline);
  const soon = left >= 0 && left <= 7;

  return (
    <Link to={`/opportunity/${opp.opportunity_id}`} className={`deadline-item ${soon ? "soon" : ""}`}>
      <div className="deadline-row">
        <span className="deadline-title">{opp.title}</span>
        <span className="deadline-date">{left === 0 ? "Today" : `${left}d`}</span>
      </div>
      <span className="muted" style={{ fontSize: "0.76rem" }}>
        {opp.organization} · {formatDate(opp.deadline)}
      </span>
    </Link>
  );
}
