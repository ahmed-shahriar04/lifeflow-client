export default function RevealSection({ children, ...props }) {
  return <section {...props} data-aos="lifeflow-rise">{children}</section>;
}
