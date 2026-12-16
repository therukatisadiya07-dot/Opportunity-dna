export default function ProgressBar({ value, label }) {
  return (
    <div>
      {label && <div className="pb-label"><span>{label}</span><span>{value}%</span></div>}
      <div className="pb" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
        <div className="pb-fill" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}
