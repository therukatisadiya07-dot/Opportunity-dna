import { motion } from "framer-motion";

export const CATEGORIES = ["All", "Internships", "Scholarships", "Hackathons", "Competitions", "Research", "Training"];

export default function CategoryChips({ active, onChange }) {
  return (
    <div className="chips chips-motion" role="tablist" aria-label="Opportunity categories">
      {CATEGORIES.map((c) => {
        const isActive = active === c;
        return (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`chip ${isActive ? "active" : ""}`}
            onClick={() => onChange(c)}
          >
            {isActive && (
              <motion.span
                layoutId="cat-active-bg"
                className="chip-active-bg"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
              />
            )}
            {c}
          </button>
        );
      })}
    </div>
  );
}
