"use client";

import { useEffect, useState } from "react";
import { loaderData } from "@/data/loader";

/** Edit the intro animation here; its identity and label are in data/loader.ts. */
export function PageLoader() {
  const [progress, setProgress] = useState(0);
  const [opening, setOpening] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(false);
      return;
    }

    const openingTimer = window.setTimeout(() => {
      setProgress(100);
      setOpening(true);
    }, 240);
    const closeTimer = window.setTimeout(() => setVisible(false), 760);

    return () => {
      window.clearTimeout(openingTimer);
      window.clearTimeout(closeTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className={`page-loader${opening ? " is-opening" : ""}`} aria-hidden="true">
      <div className="loader-curtain loader-curtain-left" />
      <div className="loader-curtain loader-curtain-right" />
      <div className="loader-content">
        <p className="loader-label">{loaderData.label}</p>
        <h1 className="loader-name">
          {loaderData.name.split("").map((letter, index) => (
            <span
              key={`${letter}-${index}`}
              className={letter === " " ? "loader-space" : undefined}
              style={{ animationDelay: `${index * 35}ms` }}
            >
              {letter === " " ? "\u00a0" : letter}
            </span>
          ))}
        </h1>
        <p className="loader-counter">{String(progress).padStart(3, "0")}%</p>
      </div>
    </div>
  );
}
