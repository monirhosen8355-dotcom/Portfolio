"use client";

import { Fragment, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { aboutData } from "@/data/about";

/** Edit About copy in data/about.ts. */
export function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const paragraphRef = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const paragraph = paragraphRef.current;
    if (!section || !paragraph) return;

    gsap.registerPlugin(ScrollTrigger);
    const paragraphWords = Array.from(
      paragraph.querySelectorAll<HTMLElement>(".about-word"),
    );
    const context = gsap.context(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(paragraphWords, { opacity: 1, y: 0 });
        return;
      }

      gsap.fromTo(
        paragraphWords,
        { opacity: 0, y: 8 },
        {
          opacity: 1,
          y: 0,
          duration: 0.32,
          stagger: 0.025,
          ease: "power2.out",
          scrollTrigger: {
            trigger: paragraph,
            start: "top 82%",
            once: true,
          },
        },
      );
    }, section);

    return () => context.revert();
  }, []);

  return (
    <section
      id={aboutData.id}
      ref={sectionRef}
      className="about-section"
      aria-labelledby="about-title"
    >
      <div className="about-shell">
        <header className="about-heading">
          <p className="about-eyebrow">{aboutData.eyebrow}</p>
          <h2 id="about-title">{aboutData.heading}</h2>
        </header>

        <p className="about-paragraph" ref={paragraphRef}>
          {aboutData.paragraph.split(/\s+/).map((word, index) => (
            <Fragment key={`${word}-${index}`}>
              <span className="about-word">{word}</span>{" "}
            </Fragment>
          ))}
        </p>
      </div>
    </section>
  );
}
