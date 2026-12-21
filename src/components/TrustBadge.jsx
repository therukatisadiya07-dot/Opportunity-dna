import { ShieldCheck, ShieldAlert } from "lucide-react";

// Trust score: >=85 Verified, 70-84 Likely genuine, 40-69 Suspicious
export const trustLevel = (s) => (s >= 85 ? "good" : s >= 70 ? "good" : "warn");

export default function TrustBadge({ score, label }) {
  const text = label || (score >= 85 ? "Verified" : score >= 70 ? "Likely genuine" : "Review closely");
  const lvl = trustLevel(score);
  const Icon = lvl === "good" ? ShieldCheck : ShieldAlert;
  return (
    <span className={`badge ${lvl}`} title={`Trust score ${score}/100`}>
      <Icon size={13} strokeWidth={2} aria-hidden="true" />
      <span>{text}</span>
    </span>
  );
}
