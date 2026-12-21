export default function EmptyState({ title, text, action }) {
  return (
    <div className="stack" style={{ padding: "12px 0" }}>
      {title && <h3 style={{ fontSize: "0.92rem" }}>{title}</h3>}
      <p className="muted">{text}</p>
      {action && <div>{action}</div>}
    </div>
  );
}
