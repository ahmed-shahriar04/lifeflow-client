"use client";

import { useEffect } from "react";

let initialized = false;
let animation;

export default function AnimationProvider() {
  useEffect(() => {
    let active = true;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const refresh = () => animation?.refreshHard();

    function initialize() {
      if (motion.matches || initialized) return;

      import("aos").then(({ default: aos }) => {
        if (!active || motion.matches || initialized) return;
        aos.init({ once: true, duration: 450, easing: "ease-out", offset: 24 });
        animation = aos;
        initialized = true;
      }).catch(() => {
        // The reveal styles leave content visible when AOS is unavailable.
      });
    }

    initialize();
    motion.addEventListener("change", initialize);
    window.addEventListener("lifeflow:reveal", refresh);
    return () => {
      active = false;
      motion.removeEventListener("change", initialize);
      window.removeEventListener("lifeflow:reveal", refresh);
    };
  }, []);

  return null;
}
