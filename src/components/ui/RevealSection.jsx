import ScrollReveal from "@/components/ui/ScrollReveal";
export default function RevealSection({ children, ...props }) {
  return <ScrollReveal as="section" {...props} animation="lifeflow-rise">{children}</ScrollReveal>;
}
