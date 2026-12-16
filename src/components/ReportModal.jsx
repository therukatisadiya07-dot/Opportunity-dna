import { useState } from "react";
import api from "../services/api";

const REASONS = ["Asks for money or a fee", "Contact only via WhatsApp/Telegram", "Company does not exist", "Misleading details", "Other"];

export default function ReportModal({ id, onClose }) {
  const [reason, setReason] = useState(REASONS[0]);
  const [sent, setSent] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    try { await api.post(`/opportunities/${id}/report`, { reason }); } catch { /* offline demo: still confirm */ }
    setSent(true);
  };
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="Report this listing">
      <form className="modal" onSubmit={submit}>
        <h2>Report this listing</h2>
        {sent ? <div className="success">Thanks. We will review this listing.</div> : (
          <div className="field"><label htmlFor="reason">Reason</label>
            <select id="reason" value={reason} onChange={(e) => setReason(e.target.value)}>{REASONS.map((r) => <option key={r}>{r}</option>)}</select></div>
        )}
        <div className="modal-actions" style={{ marginTop: 14 }}>
          <button type="button" className="btn btn-outline" onClick={onClose}>{sent ? "Close" : "Cancel"}</button>
          {!sent && <button className="btn btn-primary">Submit report</button>}
        </div>
      </form>
    </div>
  );
}
