import { useState } from "react";

// Add/remove tags (skills, interests)
export default function TagInput({ label, values, onChange, placeholder }) {
  const [text, setText] = useState("");
  const add = () => {
    const v = text.trim();
    if (v && !values.some((x) => x.toLowerCase() === v.toLowerCase())) onChange([...values, v]);
    setText("");
  };
  return (
    <div className="field">
      <label>{label}</label>
      <div className="tags">
        {values.map((v) => (
          <span key={v} className="tag have">{v}
            <button type="button" className="tag-x" aria-label={`Remove ${v}`} onClick={() => onChange(values.filter((x) => x !== v))}>×</button>
          </span>
        ))}
      </div>
      <div className="row-inline" style={{ flexWrap: "nowrap" }}>
        <input className="input" style={{ flex: 1, width: "auto" }} value={text} placeholder={placeholder} onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} aria-label={`Add ${label}`} />
        <button type="button" className="btn btn-outline btn-sm" onClick={add}>Add</button>
      </div>
    </div>
  );
}
