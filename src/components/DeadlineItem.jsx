import { Link } from "react-router-dom";
import { daysLeft, formatDate } from "../utils/date";

export default function DeadlineItem({ opp }) {
  const soon = daysLeft(opp.deadline) <= 7;
  return (
    <Link to={`/opportunity/${opp.opportunity_id}`} className={`deadline-item ${soon ? "soon" : ""}`}>
      <div className="row"><span>{opp.title}</span><span className="date">{formatDate(opp.deadline)}</span></div>
      <p className="muted">{opp.organization} · {opp.type}{soon ? " · Due soon" : ""}</p>
    </Link>
  );
}
