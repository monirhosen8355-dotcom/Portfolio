"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { theme } from "@/config/theme";

let activeLenis: Lenis | null = null;

export function scrollToSection(target: HTMLElement, onComplete?: () => void) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (activeLenis) {
    activeLenis.scrollTo(target, {
      ...(reducedMotion ? { immediate: true } : {}),
      onComplete,
    });
    return;
  }

  target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  if (onComplete) window.setTimeout(onComplete, reducedMotion ? 0 : 800);
}

/** Tune smooth scrolling in config/theme.ts; this provider keeps Lenis and ScrollTrigger in sync. */
export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = new Lenis({ lerp: theme.motion.smoothScrollLerp, smoothWheel: !reducedMotion });
    activeLenis = lenis;
    let disposed = false;
    const refreshLayout = () => {
      if (!disposed) ScrollTrigger.refresh();
    };
    const updateScrollTrigger = () => ScrollTrigger.update();
    const animateScroll = (time: number) => lenis.raf(time * 1000);
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("is-visible", entry.isIntersecting);
        });
      },
      { rootMargin: "100px 0px", threshold: 0 },
    );
    const observedSections = new WeakSet<HTMLElement>();
    const observeSections = (node: Node) => {
      if (!(node instanceof HTMLElement)) return;
      if (node.matches("main section") && !observedSections.has(node)) {
        observedSections.add(node);
        sectionObserver.observe(node);
      }
      node.querySelectorAll<HTMLElement>("section").forEach((section) => {
        if (observedSections.has(section)) return;
        observedSections.add(section);
        sectionObserver.observe(section);
      });
    };
    const main = document.querySelector("main");
    if (main) {
      main.querySelectorAll<HTMLElement>("section").forEach((section) => observeSections(section));
    }
    const sectionMutations = new MutationObserver((records) => {
      records.forEach((record) => record.addedNodes.forEach(observeSections));
    });
    if (main) sectionMutations.observe(main, { childList: true, subtree: true });

    document.fonts.ready.then(refreshLayout);
    window.addEventListener("load", refreshLayout, { once: true });
    document.addEventListener("load", refreshLayout, true);
    const refreshFrame = window.requestAnimationFrame(refreshLayout);
    lenis.on("scroll", updateScrollTrigger);
    gsap.ticker.add(animateScroll);
    gsap.ticker.lagSmoothing(0);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(refreshFrame);
      window.removeEventListener("load", refreshLayout);
      document.removeEventListener("load", refreshLayout, true);
      sectionObserver.disconnect();
      sectionMutations.disconnect();
      gsap.ticker.remove(animateScroll);
      lenis.off("scroll", updateScrollTrigger);
      lenis.destroy();
      if (activeLenis === lenis) activeLenis = null;
    };
  }, []);

  return <>{children}</>;
}
