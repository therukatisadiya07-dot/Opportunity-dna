import SkillTag from "./SkillTag";

export default function RoadmapTimeline({ milestones }) {
  return (
    <ol className="timeline">
      {milestones.map((m, i) => (
        <li key={i}>
          <div className="dot">{i + 1}</div>
          <div className="card stack">
            <div className="row-between"><h3>{m.title}</h3><span className="badge type">{m.weeks}</span></div>
            <div><p className="muted">Skills to acquire</p><div className="tags" style={{ marginTop: 6 }}>{m.skills.map((s) => <SkillTag key={s} name={s} />)}</div></div>
            <p className="muted">Recommended: {m.opportunity_types.join(", ")}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
