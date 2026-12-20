"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";

export default function DashboardMotion({ children }) {
  const element = useRef(null);
  const pathname = usePathname();

  useEffect(() => {
    const scope = gsap.matchMedia();
    scope.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(element.current.querySelectorAll(".dashboard-welcome, .dashboard-welcome h1, .dashboard-welcome .badge"), {
        y: 9, opacity: 0, duration: 0.32, stagger: 0.06, ease: "power2.out", clearProps: "opacity,transform",
      });
    });
    return () => scope.revert();
  }, [pathname]);

  return <div ref={element}>{children}</div>;
}
