import { useRef, useState } from "react";

// Validates type and size, then hands the file to onFile
export default function FileUpload({ label, accept = ".pdf,.docx", maxMB = 5, onFile, busy }) {
  const ref = useRef();
  const [err, setErr] = useState("");
  const pick = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const ok = accept.split(",").some((x) => f.name.toLowerCase().endsWith(x.trim()));
    if (!ok) return setErr(`Allowed types: ${accept}`);
    if (f.size > maxMB * 1024 * 1024) return setErr(`File must be under ${maxMB} MB.`);
    setErr(""); onFile(f);
  };
  return (
    <div>
      <input ref={ref} type="file" accept={accept} onChange={pick} hidden aria-label={label} />
      <button type="button" className="btn btn-outline" onClick={() => ref.current.click()} disabled={busy}>{busy ? "Reading resume…" : label}</button>
      {err && <p className="field-error" role="alert">{err}</p>}
    </div>
  );
}
