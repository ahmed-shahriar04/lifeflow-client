"use client";

import { useTheme } from "next-themes";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMoon, faSun } from "@fortawesome/free-solid-svg-icons";

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button type="button" className="btn btn-square btn-outline theme-toggle"
      aria-label="Switch color theme"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
      <span className="theme-moon"><FontAwesomeIcon icon={faMoon} /></span>
      <span className="theme-sun"><FontAwesomeIcon icon={faSun} /></span>
    </button>
  );
}
