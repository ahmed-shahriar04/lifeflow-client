"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

export default function AuthMotion({ children }) {
  const scope = useRef(null);
  useEffect(() => {
    const root = scope.current;
    const photo = root.querySelector("[data-auth-photo]");
    const image = photo.querySelector("img");
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(root.querySelectorAll("[data-auth-line]"), { y: 12, opacity: .15, stagger: .07, duration: .46, clearProps: "transform,opacity" });
      gsap.from(photo, { scale: .97, y: 10, opacity: .3, duration: .6, clearProps: "transform,opacity" });
      gsap.from(root.querySelector(".auth-card"), { y: 10, opacity: .4, duration: .45, clearProps: "transform,opacity" });
      gsap.from(root.querySelectorAll("[data-auth-field]"), { y: 5, opacity: .65, duration: .28, stagger: .025, clearProps: "transform,opacity" });
    }, root);

    motion.add("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine) and (min-width: 64rem)", () => {
      gsap.set(image, { scale: 1.04 });
      const x = gsap.quickTo(image, "x", { duration: .38, ease: "power2.out" });
      const y = gsap.quickTo(image, "y", { duration: .38, ease: "power2.out" });
      const backing = gsap.quickTo(photo, "--auth-photo-shift", { duration: .4, ease: "power2.out" });
      function move(event) {
        const bounds = photo.getBoundingClientRect();
        const horizontal = (event.clientX - bounds.left) / bounds.width - .5;
        x(horizontal * 10);
        y(((event.clientY - bounds.top) / bounds.height - .5) * 10);
        backing(horizontal * -8);
      }
      function reset() { x(0); y(0); backing(0); }
      photo.addEventListener("pointermove", move, { passive: true });
      photo.addEventListener("pointerleave", reset);
      return () => {
        photo.removeEventListener("pointermove", move);
        photo.removeEventListener("pointerleave", reset);
      };
    }, root);
    return () => motion.revert();
  }, []);

  return <div ref={scope} className="landing-container auth-split">{children}</div>;
}
