// Trust score: >=85 Verified, 70-84 Likely genuine, 40-69 Suspicious
export const trustLevel = (s) => (s >= 85 ? "good" : s >= 70 ? "good" : "warn");
export default function TrustBadge({ score, label }) {
  const text = label || (score >= 85 ? "Verified" : score >= 70 ? "Likely genuine" : "Suspicious");
  return <span className={`badge ${trustLevel(score)}`} title={`Trust score ${score}/100`}>{score >= 85 ? "✓ " : ""}{text}</span>;
}
