export const CATEGORIES = ["All", "Internships", "Scholarships", "Hackathons", "Competitions", "Research", "Training"];

export default function CategoryChips({ active, onChange }) {
  return (
    <div className="chips" role="tablist" aria-label="Opportunity categories">
      {CATEGORIES.map((c) => (
        <button key={c} role="tab" aria-selected={active === c}
          className={`chip ${active === c ? "active" : ""}`} onClick={() => onChange(c)}>{c}</button>
      ))}
    </div>
  );
}
