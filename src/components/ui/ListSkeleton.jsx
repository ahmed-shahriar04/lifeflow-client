export default function ListSkeleton({ label, className = "", count = 3, compact = false }) {
  return <>
    <p className="sr-only" role="status">{label}</p>
    <div aria-hidden="true" className={className}>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className={compact ? "result-skeleton result-skeleton-compact" : "result-skeleton"}>
          <span /><span /><span />
        </div>
      ))}
    </div>
  </>;
}
