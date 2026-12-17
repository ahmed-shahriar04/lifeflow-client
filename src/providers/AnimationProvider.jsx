"use client";

import { useEffect } from "react";

let initialized = false;

export default function AnimationProvider() {
  useEffect(() => {
    let active = true;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function initialize() {
      if (motion.matches || initialized) return;

      import("aos").then(({ default: aos }) => {
        if (!active || motion.matches || initialized) return;
        aos.init({ once: true, duration: 450, easing: "ease-out", offset: 24 });
        initialized = true;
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
