"use client";

import { useCallback } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { refreshScrollAnimations } from "@/providers/AnimationProvider";

export default function ScrollReveal({
  as: Element = "div", animation = "landing-rise", revealDelay, ...props
}) {
  const register = useCallback((element) => {
    if (!element || !animation) return;

    // AOS must not discover this element until React has hydrated it.
    element.dataset.aos = animation;
    refreshScrollAnimations();
  }, [animation]);

  return <Element {...props} data-aos-delay={revealDelay} ref={register} />;
}

export function ScrollRevealIcon(props) {
  return <ScrollReveal {...props} as={FontAwesomeIcon} />;
}
