"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export function Lantern() {
  const lanternRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const lantern = lanternRef.current;
    if (
      !lantern ||
      window.matchMedia("(prefers-reduced-motion: reduce), (max-width: 900px), (pointer: coarse)").matches
    ) {
      return;
    }

    let previousY = window.scrollY;
    let previousTime = performance.now();
    const setY = gsap.quickTo(lantern, "y", { duration: 0.6, ease: "power2.out" });
    const onScroll = () => {
      const now = performance.now();
      const elapsed = Math.max(16, now - previousTime);
      const velocity = (window.scrollY - previousY) / elapsed;
      setY(Math.max(-5, Math.min(5, velocity * 2.2)));
      previousY = window.scrollY;
      previousTime = now;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      gsap.killTweensOf(lantern);
    };
  }, []);

  return (
    <div className="fixed-lantern" aria-hidden="true">
      <div className="fixed-lantern-swing">
        <svg
          ref={lanternRef}
          className="fixed-lantern-svg"
          viewBox="0 0 42 150"
          focusable="false"
        >
          <path className="fixed-lantern-rope" d="M21 0v65" />
          <path className="fixed-lantern-frame" d="M15 66v7a12 12 0 1 0 12 0v-7" />
          <path className="fixed-lantern-frame" d="M12 74h18l-2 6v26l-3 5h-8l-3-5V80z" />
          <path className="fixed-lantern-glass" d="M16 81h10v23l-2 3h-6l-2-3z" />
          <path className="fixed-lantern-flame" d="M21 101c-3-4 3-6 1-11 6 6 4 12 0 13-2 1-4-1-1-2z" />
          <path className="fixed-lantern-frame" d="M12 106h18m-15 5h12m-15 3h18" />
        </svg>
      </div>
    </div>
  );
}
