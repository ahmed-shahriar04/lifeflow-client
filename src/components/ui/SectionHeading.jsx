export default function SectionHeading({ children, id, className = "text-lg font-bold tracking-tight" }) {
  return <h2 id={id} className={className}>{children}</h2>;
}
