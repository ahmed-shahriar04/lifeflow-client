"use client";

import { useEffect } from "react";

let animation;
let refreshFrame;

export function refreshScrollAnimations() {
  if (!animation || refreshFrame !== undefined) return;
  refreshFrame = window.requestAnimationFrame(() => {
    refreshFrame = undefined;
    animation.refreshHard();
  });
}

export default function AnimationProvider() {
  useEffect(() => {
    let active = true;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function initialize() {
      if (motion.matches || animation) return;

      import("aos").then(({ default: aos }) => {
        if (!active || motion.matches || animation) return;
        aos.init({ once: true, duration: 450, easing: "ease-out", offset: 24 });
        animation = aos;
      }).catch(() => {
        // The reveal styles leave content visible when AOS is unavailable.
      });
    }

    initialize();
    motion.addEventListener("change", initialize);
    return () => {
      active = false;
      motion.removeEventListener("change", initialize);
    };
  }, []);

  return null;
}
