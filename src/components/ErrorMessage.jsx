import { AlertCircle, RotateCcw } from "lucide-react";

export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="alert row-between" role="alert" style={{ alignItems: "center" }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
        <AlertCircle size={16} aria-hidden="true" style={{ flexShrink: 0 }} />
        <span>{message || "Could not load this content. Check your connection and try again."}</span>
      </span>
      {onRetry && (
        <button type="button" className="btn btn-outline btn-sm" onClick={onRetry}>
          <RotateCcw size={13} aria-hidden="true" />
          Retry
        </button>
      )}
    </div>
  );
}
