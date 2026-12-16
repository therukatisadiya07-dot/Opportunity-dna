// green >= 80, amber 60-79, red < 60 (matches the Stitch design)
export const scoreLevel = (s) => (s >= 80 ? "good" : s >= 60 ? "warn" : "bad");
export default function MatchScoreBadge({ score }) {
  return <span className={`badge ${scoreLevel(score)}`}>{score}% Match</span>;
}
