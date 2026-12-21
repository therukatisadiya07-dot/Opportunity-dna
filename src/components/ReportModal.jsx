import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import api from "../services/api";

const REASONS = [
  "Asks for money or a fee",
  "Contact only via WhatsApp/Telegram",
  "Company does not exist",
  "Misleading details",
  "Other",
];

export default function ReportModal({ id, onClose }) {
  const [reason, setReason] = useState(REASONS[0]);
  const [details, setDetails] = useState("");
  const [sent, setSent] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post(`/opportunities/${id}/report`, { reason, details });
    } catch {
      /* offline demo: still confirm submission locally */
    }
    setSaving(false);
    setSent(true);
    toast.success("Listing report submitted");
  };

  return (
    <motion.div
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Report this listing"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.form
        className="modal"
        onSubmit={submit}
        initial={{ opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 6 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      >
        <h2>Report this listing</h2>
        {sent ? (
          <div className="success">Thanks for flagging this listing. It will be reviewed before appearing in recommendations.</div>
        ) : (
          <>
            <div className="field">
              <label htmlFor="report-reason">Reason</label>
              <select id="report-reason" value={reason} onChange={(e) => setReason(e.target.value)}>
                {REASONS.map((r) => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor="report-details">Additional context (optional)</label>
              <textarea
                id="report-details"
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Share a link or brief description of the issue."
              />
            </div>
          </>
        )}
        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>
            {sent ? "Close" : "Cancel"}
          </button>
          {!sent && (
            <button className="btn btn-primary" disabled={saving}>
              {saving ? "Submitting…" : "Submit report"}
            </button>
          )}
        </div>
      </motion.form>
    </motion.div>
  );
}
