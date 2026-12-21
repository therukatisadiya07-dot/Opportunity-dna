// Content-matching loading skeleton placeholders (zero layout shift)
export function Skeleton({ width = "100%", height = 16, radius = 6, className = "" }) {
  return (
    <span
      className={`skeleton ${className}`}
      style={{ width, height, borderRadius: radius, display: "block" }}
      aria-hidden="true"
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="dash-layout-grid" aria-busy="true" aria-label="Loading opportunities">
      <div className="opp-grid">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="surface-card skel-card">
            <Skeleton width="35%" height={12} />
            <Skeleton width="82%" height={20} />
            <Skeleton width="52%" height={14} />
            <Skeleton width="100%" height={1} />
            <Skeleton width="64%" height={13} />
          </div>
        ))}
      </div>
      <div className="surface-card skel-card">
        <Skeleton width="60%" height={16} />
        {[1, 2, 3, 4].map((i) => (
          <div key={i} style={{ display: "grid", gap: 6 }}>
            <Skeleton width="90%" height={14} />
            <Skeleton width="55%" height={12} />
          </div>
        ))}
      </div>
    </div>
  );
}
