"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

export default function useEntrance() {
  const element = useRef(null);

  useEffect(() => {
    const target = element.current;
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(target, { y: 8, duration: 0.45, ease: "power2.out", clearProps: "transform" });
    });
    return () => motion.revert();
  }, []);

  return element;
}
