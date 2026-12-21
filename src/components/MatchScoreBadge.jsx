export const scoreLevel = (s) => (s >= 80 ? "good" : s >= 60 ? "warn" : "bad");

export default function MatchScoreBadge({ score }) {
  const lvl = scoreLevel(score);
  return (
    <span className={`badge ${lvl} opp-score-num`} aria-label={`${score} percent match`}>
      {score}% match
    </span>
  );
}
