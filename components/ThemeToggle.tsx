"use client";

import { useEffect, useState } from "react";
import { navigationData } from "@/data/navigation";

/** Stores the user's light/dark preference and keeps the premium palette in both modes. */
export function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const saved = window.localStorage.getItem("portfolio-theme");
    const preferred = saved === "light" ? "light" : "dark";
    setTheme(preferred);
    document.documentElement.dataset.theme = preferred;
  }, []);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem("portfolio-theme", next);
  };

  return (
    <button
      className="theme-toggle"
      type="button"
      aria-label={theme === "dark" ? navigationData.lightModeLabel : navigationData.darkModeLabel}
      aria-pressed={theme === "light"}
      onClick={toggle}
      data-magnetic
    >
      <span className="theme-toggle-track" aria-hidden="true">
        <span />
      </span>
      <span>{theme === "dark" ? "DARK" : "LIGHT"}</span>
    </button>
  );
}
