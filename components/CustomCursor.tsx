"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { theme } from "@/config/theme";
import { cursorData } from "@/data/cursor";

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (
      !window.matchMedia("(pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) return;

    const cursor = cursorRef.current;
    const dot = cursor?.querySelector<HTMLElement>(".cursor-dot");
    const ring = cursor?.querySelector<HTMLElement>(".cursor-ring");
    const label = cursor?.querySelector<HTMLElement>(".cursor-ring span");
    if (!cursor || !dot || !ring || !label) return;

    const moveDotX = gsap.quickTo(dot, "x", { duration: 0.08, ease: "power2.out" });
    const moveDotY = gsap.quickTo(dot, "y", { duration: 0.08, ease: "power2.out" });
    const moveRingX = gsap.quickTo(ring, "x", { duration: theme.motion.cursorFollowSpeed, ease: "power2.out" });
    const moveRingY = gsap.quickTo(ring, "y", { duration: theme.motion.cursorFollowSpeed, ease: "power2.out" });
    gsap.set([dot, ring], { xPercent: -50, yPercent: -50 });
    let pointerX = window.innerWidth / 2;
    let pointerY = window.innerHeight / 2;
    let frame = 0;
    let removeMotionTimer = 0;
    let magneticElement: HTMLElement | null = null;
    let moveMagnetX: (value: number) => void = () => undefined;
    let moveMagnetY: (value: number) => void = () => undefined;
    let resetMagnetX: (value: number) => void = () => undefined;
    let resetMagnetY: (value: number) => void = () => undefined;
    let hoveredElement: Element | null = null;

    const onPointerMove = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        const target = event.target instanceof Element ? event.target : null;
        if (target?.closest(".site-nav, .mobile-menu")) {
          cursor.classList.add("is-disabled");
          cursor.classList.remove("is-moving");
          ring.classList.remove("is-active");
          label.textContent = "";
          if (magneticElement) {
            resetMagnetX(0);
            resetMagnetY(0);
            magneticElement = null;
          }
          hoveredElement = null;
          frame = 0;
          return;
        }

        cursor.classList.remove("is-disabled");
        moveDotX(pointerX);
        moveDotY(pointerY);
        moveRingX(pointerX);
        moveRingY(pointerY);

        const nextMagnet = target?.closest<HTMLElement>("[data-magnetic]") ?? null;
        if (magneticElement !== nextMagnet) {
          if (magneticElement) {
            resetMagnetX(0);
            resetMagnetY(0);
          }
          magneticElement = nextMagnet;
          if (magneticElement) {
            moveMagnetX = gsap.quickTo(magneticElement, "x", { duration: 0.2, ease: "power2.out" });
            moveMagnetY = gsap.quickTo(magneticElement, "y", { duration: 0.2, ease: "power2.out" });
            resetMagnetX = moveMagnetX;
            resetMagnetY = moveMagnetY;
          }
        }
        if (magneticElement) {
          const bounds = magneticElement.getBoundingClientRect();
          moveMagnetX((pointerX - bounds.left - bounds.width / 2) * theme.motion.magneticStrength);
          moveMagnetY((pointerY - bounds.top - bounds.height / 2) * theme.motion.magneticStrength);
        }

        const interactive = target?.closest("[data-cursor-text], a, button, [role='button'], img") ?? null;
        if (interactive !== hoveredElement) {
          hoveredElement = interactive;
          ring.classList.toggle("is-active", Boolean(interactive));
          gsap.to(ring, { scale: interactive ? 1.6 : 1, duration: 0.18, overwrite: true });
          label.textContent =
            interactive?.getAttribute("data-cursor-text") ||
            (interactive ? cursorData.hoverLabel : "");
        }
        cursor.classList.add("is-moving");
        window.clearTimeout(removeMotionTimer);
        removeMotionTimer = window.setTimeout(() => cursor.classList.remove("is-moving"), 160);
        frame = 0;
      });
    };

    const onPointerLeave = () => {
      if (magneticElement) {
        resetMagnetX(0);
        resetMagnetY(0);
      }
      magneticElement = null;
      hoveredElement = null;
      ring.classList.remove("is-active");
      gsap.to(ring, { scale: 1, duration: 0.18, overwrite: true });
      cursor.classList.remove("is-moving");
      cursor.classList.remove("is-disabled");
      label.textContent = "";
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.clearTimeout(removeMotionTimer);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      if (magneticElement) gsap.killTweensOf(magneticElement);
      gsap.killTweensOf([dot, ring]);
    };
  }, []);

  return (
    <div className="custom-cursor" ref={cursorRef} aria-hidden="true">
      <span className="cursor-dot" />
      <span className="cursor-ring">
        <span />
      </span>
    </div>
  );
}
