"use client";

function registerReveal(section) {
  if (!section) return;
  section.dataset.aos = "lifeflow-rise";
  window.dispatchEvent(new Event("lifeflow:reveal"));
}

export default function RevealSection({ children, ...props }) {
  return <section {...props} ref={registerReveal}>{children}</section>;
}
