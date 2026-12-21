import { ArrowUpRight } from "lucide-react";
import { formatDate } from "../utils/date";

export default function CertificateCard({ cert }) {
  return (
    <div className="cert-item">
      <div>
        <strong style={{ display: "block", fontSize: "0.9rem" }}>{cert.title}</strong>
        <span className="muted" style={{ fontSize: "0.78rem" }}>
          {cert.issuer} · <span className="tabular-nums">{formatDate(cert.date)}</span>
        </span>
      </div>
      {cert.url && cert.url !== "#" && (
        <a href={cert.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
          View <ArrowUpRight size={13} />
        </a>
      )}
    </div>
  );
}
