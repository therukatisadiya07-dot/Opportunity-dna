// variant: "have" (green) or "miss" (red)
export default function SkillTag({ name, variant = "have" }) {
  return <span className={`tag ${variant}`}>{name}</span>;
}
