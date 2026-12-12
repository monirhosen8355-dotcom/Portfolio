"use client";

import { GraduationCap, Rocket } from "lucide-react";
import { useEffect, useRef } from "react";
import { educationData } from "@/data/education";

export function Education() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const cards = Array.from(section.querySelectorAll<HTMLElement>(".education-glass-card"));
    if (!("IntersectionObserver" in window)) {
      cards.forEach((card) => card.setAttribute("data-visible", "true"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.setAttribute("data-visible", "true");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.15 },
    );
    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id={educationData.id}
      ref={sectionRef}
      className="education-section"
      lang="en"
      aria-labelledby="education-title"
    >
      <div className="education-shell">
        <header className="education-header">
          <h2 id="education-title">{educationData.title}</h2>
        </header>

        <div className="education-timeline-layout">
          <span className="education-timeline-line" aria-hidden="true" />
          <article className="education-glass-card education-main-card" data-visible="false">
            <div className="education-card-heading">
              <span className="education-icon" aria-hidden="true">
                <GraduationCap size={21} strokeWidth={1.7} />
              </span>
              <h3>{educationData.school}</h3>
            </div>
            <div className="education-pills">
              <span className="education-pill education-pill-level">{educationData.qualification}</span>
              <span className="education-pill">{educationData.year}</span>
            </div>
            <p className="education-status">
              <span className="education-status-dot" aria-hidden="true" />
              {educationData.status}
            </p>
            <p className="education-card-description">{educationData.description}</p>
          </article>

          <article className="education-glass-card education-project-card" data-visible="false">
            <div className="education-card-heading">
              <span className="education-icon" aria-hidden="true">
                <Rocket size={19} strokeWidth={1.7} />
              </span>
              <h3>{educationData.currentTitle}</h3>
            </div>
            <p className="education-card-description">{educationData.currentDescription}</p>
          </article>
        </div>
      </div>
    </section>
  );
}
