import { formatDate } from "../utils/date";

export default function CertificateCard({ cert }) {
  return (
    <div className="cert">
      <div><strong>{cert.title}</strong><p className="muted">{cert.issuer} · {formatDate(cert.date)}</p></div>
      {cert.url && cert.url !== "#" && <a href={cert.url} target="_blank" rel="noopener noreferrer">View</a>}
    </div>
  );
}
