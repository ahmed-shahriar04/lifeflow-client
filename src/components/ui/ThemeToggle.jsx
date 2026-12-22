"use client";

import { flushSync } from "react-dom";
import { useTheme } from "next-themes";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMoon, faSun } from "@fortawesome/free-solid-svg-icons";

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button type="button" className="btn btn-square btn-outline theme-toggle"
      aria-label="Switch color theme"
      onClick={() => {
        const next = resolvedTheme === "dark" ? "light" : "dark";
        if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
          document.startViewTransition(() => flushSync(() => setTheme(next)));
        } else {
          setTheme(next);
        }
      }}>
      <span className="theme-moon"><FontAwesomeIcon icon={faMoon} /></span>
      <span className="theme-sun"><FontAwesomeIcon icon={faSun} /></span>
    </button>
  );
}
