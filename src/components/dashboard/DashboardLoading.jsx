export default function DashboardLoading({ label }) {
  return (
    <div role="status" aria-label={label}>
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((card) => <div key={card} className="skeleton dashboard-card h-24 motion-reduce:animate-none" />)}
      </div>
    </div>
  );
}
