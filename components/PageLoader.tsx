"use client";

import { useEffect, useState } from "react";
import { loaderData } from "@/data/loader";

export function PageLoader() {
  const [isExiting, setIsExiting] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const exitTimer = window.setTimeout(() => setIsExiting(true), reducedMotion ? 0 : 1500);
    const closeTimer = window.setTimeout(
      () => setVisible(false),
      reducedMotion ? 200 : 1800,
    );

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(closeTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className={`page-loader${isExiting ? " is-exiting" : ""}`} aria-hidden="true">
      <div className="loader-ripples" aria-hidden="true">
        <span className="loader-ripple" />
        <span className="loader-ripple" />
        <span className="loader-ripple" />
      </div>
      <div className="loader-content">
        <h1 className="loader-name">{loaderData.name}</h1>
      </div>
    </div>
  );
}
