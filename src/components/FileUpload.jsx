import { useRef, useState } from "react";
import { Upload } from "lucide-react";

export default function FileUpload({ label, accept = ".pdf,.docx", maxMB = 5, onFile, busy }) {
  const ref = useRef();
  const [err, setErr] = useState("");
  const [fileName, setFileName] = useState("");

  const pick = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const ok = accept.split(",").some((x) => f.name.toLowerCase().endsWith(x.trim()));
    if (!ok) return setErr(`Allowed types: ${accept}`);
    if (f.size > maxMB * 1024 * 1024) return setErr(`File must be under ${maxMB} MB.`);
    setErr("");
    setFileName(f.name);
    onFile(f);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
      <input ref={ref} type="file" accept={accept} onChange={pick} hidden aria-label={label} />
      <button type="button" className="btn btn-outline btn-sm" onClick={() => ref.current.click()} disabled={busy}>
        <Upload size={14} aria-hidden="true" />
        <span>{busy ? "Reading resume…" : label}</span>
      </button>
      {fileName && !err && <span className="muted" style={{ fontSize: "0.74rem" }}>{fileName}</span>}
      {err && <p className="field-error" role="alert">{err}</p>}
    </div>
  );
}
